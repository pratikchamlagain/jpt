import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { messagesAPI } from '../../services/api';
import { getSocket, joinConversation } from '../../services/socket';

const toDateLabel = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
};

const Messages = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [replyText, setReplyText] = useState('');

  const selectedConversation = useMemo(
    () => conversations.find((item) => item.id === selectedConversationId) || null,
    [conversations, selectedConversationId]
  );

  const loadConversations = async () => {
    try {
      setLoadingList(true);
      const response = await messagesAPI.getConversations();
      const list = response.data?.data || [];
      setConversations(list);
      if (!selectedConversationId && list.length > 0) {
        setSelectedConversationId(list[0].id);
      }
    } catch (error) {
      console.error('Load conversations error:', error);
      toast.error(error.response?.data?.message || 'Failed to load conversations');
    } finally {
      setLoadingList(false);
    }
  };

  const loadMessages = async (conversationId) => {
    if (!conversationId) return;
    try {
      setLoadingMessages(true);
      const response = await messagesAPI.getConversationMessages(conversationId);
      setMessages(response.data?.data?.messages || []);
      setConversations((prev) =>
        prev.map((item) => (item.id === conversationId ? { ...item, unread_count: 0 } : item))
      );
    } catch (error) {
      console.error('Load messages error:', error);
      toast.error(error.response?.data?.message || 'Failed to load messages');
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    loadMessages(selectedConversationId);
  }, [selectedConversationId]);

  useEffect(() => {
    if (!selectedConversationId) return;
    joinConversation(selectedConversationId);
    const socket = getSocket();
    if (!socket) return;

    const onMessage = (payload) => {
      if (payload.conversation_id !== selectedConversationId) return;
      setMessages((prev) => [...prev, payload]);
      setConversations((prev) => prev.map((item) => (
        item.id === selectedConversationId
          ? { ...item, last_message: payload }
          : item
      )));
    };

    socket.on('chat:message', onMessage);
    return () => socket.off('chat:message', onMessage);
  }, [selectedConversationId]);

  const handleSendReply = async () => {
    if (!selectedConversationId || !replyText.trim()) return;
    try {
      await messagesAPI.sendMessage(selectedConversationId, replyText.trim());
      setReplyText('');
      await loadMessages(selectedConversationId);
      await loadConversations();
    } catch (error) {
      console.error('Send message error:', error);
      toast.error(error.response?.data?.message || 'Failed to send message');
    }
  };

  return (
    <div className="h-full flex flex-col admin-page">
      {/* Header */}
      <div>
        <h1 className="admin-page-title mb-2">Messages</h1>
        <p className="admin-page-subtitle">View job conversations and respond to support tickets</p>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        <div className="px-6 py-3 rounded-t-lg text-sm font-medium bg-blue-600 text-white">
          <div className="flex items-center gap-2">
            <MessageCircle size={16} />
            Conversations
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="admin-card flex-1 flex overflow-hidden">
        {/* List Panel */}
        <div className="w-96 border-r border-gray-200 flex flex-col bg-white">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-gray-800 font-semibold">Conversation List</h3>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loadingList ? (
              <div className="p-8 text-center">
                <p className="text-gray-700 text-sm font-medium">Loading conversations...</p>
              </div>
            ) : null}
            {!loadingList && conversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageCircle size={48} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-700 text-sm font-medium">No messages yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {conversations.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedConversationId(item.id)}
                    className={`p-4 hover:bg-blue-50 cursor-pointer transition-colors ${
                      selectedConversationId === item.id ? 'bg-blue-50' : ''
                    } ${item.unread_count > 0 ? 'bg-yellow-50/60' : ''}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-gray-800 font-medium text-sm">Booking #{item.booking?.id || '-'}</p>
                        <p className="text-gray-800 text-sm">{item.customer?.name || 'Customer'} ↔ {item.technician?.name || 'Technician'}</p>
                      </div>
                      {item.unread_count > 0 ? (
                        <span className="bg-amber-500 text-slate-900 text-xs px-2 py-0.5 rounded-full font-semibold">
                          {item.unread_count}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-gray-700 text-sm truncate">{item.last_message?.message || 'No messages yet'}</p>
                    <p className="text-gray-600 text-sm mt-2">{toDateLabel(item.last_message?.created_at || item.updated_at)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Panel */}
        <div className="flex-1 flex flex-col bg-white">
          {!selectedConversation ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle size={64} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-800 text-lg font-medium">Select a conversation</p>
                <p className="text-gray-700 text-sm mt-2">Select a conversation to view and reply.</p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <p className="text-gray-800 font-semibold">
                    Booking #{selectedConversation.booking?.id || '-'}
                  </p>
                  <p className="text-gray-800 text-sm">
                    {selectedConversation.customer?.name || 'Customer'} ↔ {selectedConversation.technician?.name || 'Technician'}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingMessages ? <p className="text-gray-600">Loading messages...</p> : null}
                {!loadingMessages && messages.length === 0 ? (
                  <p className="text-gray-600">No messages yet for this conversation.</p>
                ) : null}
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender_id === Number(localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : 0) ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-md border ${
                      msg.sender_id === Number(localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : 0)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-gray-100 text-gray-800 border-gray-200'
                    } rounded-lg p-3`}>
                      <p className="text-sm">{msg.message}</p>
                      <p className={`text-xs mt-2 ${msg.sender_id === Number(localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : 0) ? 'text-blue-100' : 'text-gray-600'}`}>
                        {toDateLabel(msg.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-gray-200">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendReply();
                    }}
                    placeholder="Type your message..."
                    className="flex-1 bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleSendReply}
                    disabled={!replyText.trim()}
                    className="btn-primary px-6 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
