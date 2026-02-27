import { useState } from 'react';
import { MessageCircle, Send, Eye, AlertCircle, CheckCircle } from 'lucide-react';

const Messages = () => {
  const [activeTab, setActiveTab] = useState('job_chats'); // 'job_chats' or 'support'
  const [selectedChat, setSelectedChat] = useState(null);
  const [replyText, setReplyText] = useState('');

  // Mock data for job chats (view-only)
  const jobChats = [
    {
      id: 1,
      jobId: 123,
      customer: 'Rajesh Kumar',
      technician: 'Ram Shrestha',
      service: 'Plumbing',
      lastMessage: 'Can you come at 3 PM instead?',
      time: '10 mins ago',
      unread: 2,
      messages: [
        { sender: 'customer', text: 'Hello, I need help with my sink', time: '2:30 PM' },
        { sender: 'technician', text: 'Sure! I can help. When works for you?', time: '2:32 PM' },
        { sender: 'customer', text: 'Can you come at 3 PM instead?', time: '2:35 PM' }
      ]
    },
    {
      id: 2,
      jobId: 124,
      customer: 'Sita Thapa',
      technician: 'Gopal KC',
      service: 'Electrician',
      lastMessage: 'Thank you! All fixed now',
      time: '1 hour ago',
      unread: 0,
      messages: [
        { sender: 'customer', text: 'The light is not working', time: '1:00 PM' },
        { sender: 'technician', text: 'On my way!', time: '1:05 PM' },
        { sender: 'customer', text: 'Thank you! All fixed now', time: '2:00 PM' }
      ]
    }
  ];

  // Mock data for support tickets (can reply)
  const supportTickets = [
    {
      id: 1,
      technicianId: 5,
      technician: 'Ram Shrestha',
      subject: 'Payment not received for Job #123',
      status: 'open',
      time: '30 mins ago',
      unread: 1,
      messages: [
        { sender: 'technician', text: 'I completed job #123 yesterday but haven\'t received payment yet', time: '10:30 AM' },
        { sender: 'admin', text: 'Let me check the payment records...', time: '10:45 AM' }
      ]
    },
    {
      id: 2,
      technicianId: 7,
      technician: 'Bikash Tamang',
      subject: 'How to update my availability?',
      status: 'closed',
      time: '2 days ago',
      unread: 0,
      messages: [
        { sender: 'technician', text: 'I need to take a week off. How do I update my availability?', time: 'Feb 20, 9:00 AM' },
        { sender: 'admin', text: 'Go to Settings → Availability and mark the dates as unavailable', time: 'Feb 20, 9:15 AM' },
        { sender: 'technician', text: 'Thanks! Got it working', time: 'Feb 20, 9:30 AM' }
      ]
    }
  ];

  const currentData = activeTab === 'job_chats' ? jobChats : supportTickets;
  const selectedData = currentData.find(item => item.id === selectedChat);

  const handleSendReply = () => {
    if (!replyText.trim() || activeTab === 'job_chats') return;
    
    // In production, send to API
    console.log('Sending reply:', replyText);
    setReplyText('');
  };

  const closeTicket = (ticketId) => {
    console.log('Closing ticket:', ticketId);
    // In production, update via API
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Messages</h1>
        <p className="text-white/70">View job conversations and respond to support tickets</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10">
        <button
          onClick={() => {
            setActiveTab('job_chats');
            setSelectedChat(null);
          }}
          className={`px-6 py-3 rounded-t-lg text-sm font-medium transition-all ${
            activeTab === 'job_chats'
              ? 'bg-orange-500 text-white'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="flex items-center gap-2">
            <MessageCircle size={16} />
            Job Chats
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
              {jobChats.reduce((acc, chat) => acc + chat.unread, 0)}
            </span>
          </div>
        </button>

        <button
          onClick={() => {
            setActiveTab('support');
            setSelectedChat(null);
          }}
          className={`px-6 py-3 rounded-t-lg text-sm font-medium transition-all ${
            activeTab === 'support'
              ? 'bg-orange-500 text-white'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            Support Tickets
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">
              {supportTickets.filter(t => t.status === 'open').length}
            </span>
          </div>
        </button>
      </div>

      {/* Content Area */}
      <div className="glass-card flex-1 flex overflow-hidden">
        {/* List Panel */}
        <div className="w-96 border-r border-white/10 flex flex-col">
          <div className="p-4 border-b border-white/10">
            <h3 className="text-white font-semibold">
              {activeTab === 'job_chats' ? 'Job Conversations' : 'Support Requests'}
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto">
            {currentData.length === 0 ? (
              <div className="p-8 text-center">
                <MessageCircle size={48} className="mx-auto text-white/20 mb-3" />
                <p className="text-white/50 text-sm">No messages yet</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {currentData.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedChat(item.id)}
                    className={`p-4 hover:bg-white/5 cursor-pointer transition-colors ${
                      selectedChat === item.id ? 'bg-white/10' : ''
                    } ${item.unread > 0 ? 'bg-white/5' : ''}`}
                  >
                    {activeTab === 'job_chats' ? (
                      <>
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-white font-medium text-sm">Job #{item.jobId}</p>
                            <p className="text-white/70 text-xs">{item.service}</p>
                          </div>
                          {item.unread > 0 && (
                            <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                              {item.unread}
                            </span>
                          )}
                        </div>
                        <p className="text-white/80 text-sm mb-1">{item.customer} ↔ {item.technician}</p>
                        <p className="text-white/50 text-xs truncate">{item.lastMessage}</p>
                        <p className="text-white/30 text-xs mt-2">{item.time}</p>
                      </>
                    ) : (
                      <>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <p className="text-white font-medium text-sm">{item.technician}</p>
                            <p className="text-white/70 text-xs mt-1">{item.subject}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            item.status === 'open' 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-gray-500/20 text-gray-400'
                          }`}>
                            {item.status === 'open' ? 'Open' : 'Closed'}
                          </span>
                        </div>
                        <p className="text-white/30 text-xs mt-2">{item.time}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Panel */}
        <div className="flex-1 flex flex-col">
          {!selectedData ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle size={64} className="mx-auto text-white/20 mb-4" />
                <p className="text-white/50 text-lg">Select a conversation</p>
                <p className="text-white/30 text-sm mt-2">
                  {activeTab === 'job_chats' 
                    ? 'View customer-technician chats' 
                    : 'Respond to technician support requests'}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div>
                  {activeTab === 'job_chats' ? (
                    <>
                      <p className="text-white font-semibold">Job #{selectedData.jobId} - {selectedData.service}</p>
                      <p className="text-white/70 text-sm">{selectedData.customer} ↔ {selectedData.technician}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-white font-semibold">{selectedData.technician}</p>
                      <p className="text-white/70 text-sm">{selectedData.subject}</p>
                    </>
                  )}
                </div>

                {activeTab === 'job_chats' ? (
                  <span className="flex items-center gap-2 text-blue-400 text-sm">
                    <Eye size={16} />
                    View Only
                  </span>
                ) : selectedData.status === 'open' && (
                  <button
                    onClick={() => closeTicket(selectedData.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors text-sm"
                  >
                    <CheckCircle size={16} />
                    Close Ticket
                  </button>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {selectedData.messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-md ${
                      msg.sender === 'admin' 
                        ? 'bg-orange-500/20 text-white' 
                        : msg.sender === 'technician'
                        ? 'bg-purple-500/20 text-white'
                        : 'bg-blue-500/20 text-white'
                    } rounded-lg p-3`}>
                      <p className="text-xs text-white/50 mb-1">
                        {msg.sender === 'admin' ? 'You (Admin)' : msg.sender === 'technician' ? 'Technician' : 'Customer'}
                      </p>
                      <p className="text-sm">{msg.text}</p>
                      <p className="text-xs text-white/40 mt-2">{msg.time}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Box (Only for Support Tickets) */}
              {activeTab === 'support' && selectedData.status === 'open' && (
                <div className="p-4 border-t border-white/10">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendReply()}
                      placeholder="Type your reply..."
                      className="flex-1 bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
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
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;