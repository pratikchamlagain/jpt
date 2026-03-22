const { messages, jobs } = require("./mockData");

// GET /api/chat/:jobId/messages
exports.getMessages = async (req, res, next) => {
  try {
    const conversationId = `job_${req.params.jobId}`;
    const myMessages = messages
      .filter(m => m.conversationId === conversationId)
      // Sort in memory if needed, but array is usually sorted by insertion
      .sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
      
    // Mark as read in memory (optional mock behavior)
    myMessages.forEach(m => {
        if (!m.readBy.includes(req.user._id)) {
            m.readBy.push(req.user._id);
        }
    });

    res.json({ success: true, data: myMessages });
  } catch (err) { next(err); }
};

// POST /api/chat/:jobId/messages
exports.sendMessage = async (req, res, next) => {
  try {
    const { text, imageUrl } = req.body;
    const conversationId = `job_${req.params.jobId}`;

    const newMessage = {
      _id: `msg_${Date.now()}`,
      conversationId,
      sender: {
        _id: req.user._id,
        name: req.user.name,
        avatar: req.user.avatar || "https://i.pravatar.cc/150?u=fake"
      },
      text: text || "",
      imageUrl: imageUrl || null,
      createdAt: new Date().toISOString(),
      readBy: [req.user._id]
    };

    messages.push(newMessage);

    // Mock responding message from customer after 2 seconds? (Maybe too complex for now)
    
    // Simulate socket emission if we had the socket instance here
    // but for now, just return
    
    res.json({ success: true, data: newMessage });
  } catch (err) { next(err); }
};

// GET /api/chat/unread
exports.getUnreadCount = async (req, res, next) => {
    // Count messages where current user is NOT in readBy
    const count = messages.filter(m => !m.readBy.includes(req.user._id)).length;
    res.json({ success: true, data: { count } });
};
