const { Op } = require('sequelize');
const { Conversation, Message, Booking, User } = require('../models');

const serializeMessage = (msg) => ({
  id: msg.id,
  conversation_id: msg.conversation_id,
  sender_id: msg.sender_id,
  message: msg.message,
  is_read: msg.is_read,
  created_at: msg.created_at,
});

const getConversationScope = (user) => {
  if (user.role === 'admin') return {};
  if (user.role === 'customer') return { customer_id: user.id };
  if (user.role === 'technician') return { technician_id: user.id };
  return { id: -1 };
};

exports.listConversations = async (req, res) => {
  try {
    const where = {
      ...getConversationScope(req.user),
      is_active: true,
    };

    const conversations = await Conversation.findAll({
      where,
      include: [
        { model: Booking, as: 'booking', attributes: ['id', 'status', 'service_id', 'booking_date', 'booking_time', 'location'] },
        { model: User, as: 'customer', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'technician', attributes: ['id', 'name', 'email'] },
      ],
      order: [['last_message_at', 'DESC'], ['updated_at', 'DESC']],
    });

    const withMeta = await Promise.all(
      conversations.map(async (conv) => {
        const [lastMessage, unreadCount] = await Promise.all([
          Message.findOne({
            where: { conversation_id: conv.id },
            order: [['created_at', 'DESC']],
          }),
          Message.count({
            where: {
              conversation_id: conv.id,
              sender_id: { [Op.ne]: req.user.id },
              is_read: false,
            },
          }),
        ]);

        return {
          ...conv.toJSON(),
          last_message: lastMessage ? serializeMessage(lastMessage) : null,
          unread_count: unreadCount,
        };
      })
    );

    return res.json({ success: true, data: withMeta });
  } catch (error) {
    console.error('List conversations error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.getConversationMessages = async (req, res) => {
  try {
    const conversationId = Number(req.params.id);
    const conversation = await Conversation.findByPk(conversationId);

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    if (
      req.user.role !== 'admin' &&
      conversation.customer_id !== req.user.id &&
      conversation.technician_id !== req.user.id
    ) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const messages = await Message.findAll({
      where: { conversation_id: conversationId },
      order: [['created_at', 'ASC']],
    });

    await Message.update(
      { is_read: true, read_at: new Date() },
      {
        where: {
          conversation_id: conversationId,
          sender_id: { [Op.ne]: req.user.id },
          is_read: false,
        },
      }
    );

    return res.json({
      success: true,
      data: {
        conversation_id: conversationId,
        messages: messages.map(serializeMessage),
      },
    });
  } catch (error) {
    console.error('Get conversation messages error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.sendConversationMessage = async (req, res) => {
  try {
    const conversationId = Number(req.params.id);
    const text = String(req.body.message || '').trim();

    if (!text) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const conversation = await Conversation.findByPk(conversationId);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    if (
      req.user.role !== 'admin' &&
      conversation.customer_id !== req.user.id &&
      conversation.technician_id !== req.user.id
    ) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const created = await Message.create({
      conversation_id: conversationId,
      sender_id: req.user.id,
      message: text,
      is_read: false,
      read_at: null,
    });

    conversation.last_message_at = new Date();
    await conversation.save();

    const io = req.app.get('io');
    if (io) {
      const payload = serializeMessage(created);
      io.to(`conversation_${conversationId}`).emit('chat:message', payload);

      const recipientIds = [conversation.customer_id, conversation.technician_id]
        .filter((id) => id && id !== req.user.id);
      recipientIds.forEach((id) => {
        io.to(`user_${id}`).emit('notification:new', {
          type: 'message',
          title: 'New Message',
          message: 'You have received a new message.',
          conversation_id: conversationId,
        });
      });
    }

    return res.status(201).json({ success: true, data: serializeMessage(created) });
  } catch (error) {
    console.error('Send conversation message error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
