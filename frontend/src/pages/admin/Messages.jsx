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
    <div className="h-full flex flex-col admin-page">
      {/* Header */}
      <div>
        <h1 className="admin-page-title mb-2">Messages</h1>
        <p className="admin-page-subtitle">View job conversations and respond to support tickets</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => {
            setActiveTab('job_chats');
            setSelectedChat(null);
          }}
          className={`px-6 py-3 rounded-t-lg text-sm font-medium transition-all ${
            activeTab === 'job_chats'
              ? 'bg-blue-600 text-white'
              : 'text-gray-700 hover:text-gray-900 hover:bg-blue-50'
          }`}
        >
          <div className="flex items-center gap-2">
            <MessageCircle size={16} />
            Job Chats
            <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs">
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
              ? 'bg-blue-600 text-white'
              : 'text-gray-700 hover:text-gray-900 hover:bg-blue-50'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            Support Tickets
            <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs">
              {supportTickets.filter(t => t.status === 'open').length}
            </span>
          </div>
        </button>
      </div>

      {/* Content Area */}
      <div className="admin-card flex-1 flex overflow-hidden">
        {/* List Panel */}
        <div className="w-96 border-r border-gray-200 flex flex-col bg-white">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-gray-800 font-semibold">
              {activeTab === 'job_chats' ? 'Job Conversations' : 'Support Requests'}
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto">
            {currentData.length === 0 ? (
              <div className="p-8 text-center">
                <MessageCircle size={48} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-700 text-sm font-medium">No messages yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {currentData.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedChat(item.id)}
                    className={`p-4 hover:bg-blue-50 cursor-pointer transition-colors ${
                      selectedChat === item.id ? 'bg-blue-50' : ''
                    } ${item.unread > 0 ? 'bg-yellow-50/60' : ''}`}
                  >
                    {activeTab === 'job_chats' ? (
                      <>
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-gray-800 font-medium text-sm">Job #{item.jobId}</p>
                            <p className="text-gray-800 text-sm">{item.service}</p>
                          </div>
                          {item.unread > 0 && (
                            <span className="bg-amber-500 text-slate-900 text-xs px-2 py-0.5 rounded-full font-semibold">
                              {item.unread}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-800 text-sm mb-1">{item.customer} ↔ {item.technician}</p>
                        <p className="text-gray-700 text-sm truncate">{item.lastMessage}</p>
                        <p className="text-gray-600 text-sm mt-2">{item.time}</p>
                      </>
                    ) : (
                      <>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <p className="text-gray-800 font-medium text-sm">{item.technician}</p>
                            <p className="text-gray-800 text-sm mt-1">{item.subject}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            item.status === 'open' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {item.status === 'open' ? 'Open' : 'Closed'}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mt-2">{item.time}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Panel */}
        <div className="flex-1 flex flex-col bg-white">
          {!selectedData ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle size={64} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-800 text-lg font-medium">Select a conversation</p>
                <p className="text-gray-700 text-sm mt-2">
                  {activeTab === 'job_chats' 
                    ? 'Select a job to view customer-technician messages.' 
                    : 'Select a request to reply to the technician.'}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  {activeTab === 'job_chats' ? (
                    <>
                      <p className="text-gray-800 font-semibold">Job #{selectedData.jobId} - {selectedData.service}</p>
                      <p className="text-gray-800 text-sm">{selectedData.customer} ↔ {selectedData.technician}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-gray-800 font-semibold">{selectedData.technician}</p>
                      <p className="text-gray-800 text-sm">{selectedData.subject}</p>
                    </>
                  )}
                </div>

                {activeTab === 'job_chats' ? (
                  <span className="flex items-center gap-2 text-blue-700 text-sm">
                    <Eye size={16} />
                    Read-only
                  </span>
                ) : selectedData.status === 'open' && (
                  <button
                    onClick={() => closeTicket(selectedData.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
                  >
                    <CheckCircle size={16} />
                    Mark as Resolved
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
                    <div className={`max-w-md border ${
                      msg.sender === 'admin' 
                        ? 'bg-blue-600 text-white border-blue-600' 
                        : msg.sender === 'technician'
                        ? 'bg-gray-100 text-gray-800 border-gray-200'
                        : 'bg-blue-100 text-gray-800 border-blue-200'
                    } rounded-lg p-3`}>
                      <p className={`text-xs mb-1 ${msg.sender === 'admin' ? 'text-blue-100' : 'text-gray-700'}`}>
                        {msg.sender === 'admin' ? 'You (Admin)' : msg.sender === 'technician' ? 'Technician' : 'Customer'}
                      </p>
                      <p className="text-sm">{msg.text}</p>
                      <p className={`text-xs mt-2 ${msg.sender === 'admin' ? 'text-blue-100' : 'text-gray-600'}`}>{msg.time}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Box (Only for Support Tickets) */}
              {activeTab === 'support' && selectedData.status === 'open' && (
                <div className="p-4 border-t border-gray-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendReply()}
                      placeholder="Type your reply..."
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
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
