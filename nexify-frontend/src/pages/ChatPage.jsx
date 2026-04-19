import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Common/Sidebar';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { FiSend, FiMessageSquare, FiSearch, FiArrowLeft } from 'react-icons/fi';

export default function ChatPage() {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    loadConversations();
    if (userId) openConversation(parseInt(userId));
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [userId]);

  useEffect(() => {
    if (activeUser) {
      pollRef.current = setInterval(() => loadMessages(activeUser.other_user_id, false), 5000);
      return () => clearInterval(pollRef.current);
    }
  }, [activeUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const { data } = await API.get('/messages/conversations');
      setConversations(data.conversations || []);
    } catch {}
  };

  const openConversation = async (uid) => {
    if (pollRef.current) clearInterval(pollRef.current);
    try {
      const { data } = await API.get(`/users/${uid}`);
      const convData = {
        other_user_id: uid,
        other_username: data.user.username,
        other_avatar: data.user.avatar_url
      };
      setActiveUser(convData);
      await loadMessages(uid, true);
      loadConversations();
    } catch {}
  };

  const loadMessages = async (uid, showLoader = false) => {
    if (showLoader) setLoadingMsgs(true);
    try {
      const { data } = await API.get(`/messages/${uid}`);
      setMessages(data.messages || []);
    } catch {} finally {
      if (showLoader) setLoadingMsgs(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeUser) return;
    const content = input.trim();
    setInput('');
    setSending(true);
    // Optimistic update
    const optimistic = {
      message_id: Date.now(),
      sender_id: user.user_id,
      receiver_id: activeUser.other_user_id,
      content,
      created_at: new Date().toISOString(),
      sender_name: user.username
    };
    setMessages(prev => [...prev, optimistic]);
    try {
      await API.post('/messages', { receiver_id: activeUser.other_user_id, content });
      loadConversations();
    } catch {
      toast.error('Failed to send message');
      setMessages(prev => prev.filter(m => m.message_id !== optimistic.message_id));
    } finally {
      setSending(false);
    }
  };

  const filtered = conversations.filter(c =>
    c.other_username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (ts) => {
    const d = new Date(ts);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    return isToday ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex">
      <Sidebar />
      <main className="flex-1 flex overflow-hidden" style={{ height: '100vh' }}>
        {/* Conversations List */}
        <div className="w-72 border-r border-[#30363d] flex flex-col bg-[#0d1117]">
          <div className="p-4 border-b border-[#30363d]">
            <h2 className="font-semibold text-white mb-3">Messages</h2>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-3.5 h-3.5" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="input text-sm pl-9 py-2"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="text-center py-12 px-4">
                <FiMessageSquare className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">No conversations yet</p>
                <p className="text-gray-600 text-xs mt-1">Start by visiting a project or profile</p>
              </div>
            ) : filtered.map(conv => (
              <button
                key={conv.other_user_id}
                onClick={() => openConversation(conv.other_user_id)}
                className={`w-full p-4 text-left hover:bg-white/5 transition-colors border-b border-[#21262d] ${activeUser?.other_user_id === conv.other_user_id ? 'bg-blue-500/10 border-l-2 border-l-blue-500' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {conv.other_username?.[0]?.toUpperCase()}
                    </div>
                    {conv.unread_count > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full text-white text-xs flex items-center justify-center">{conv.unread_count}</span>
                    )}
                  </div>
                  <div className="overflow-hidden flex-1">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-white truncate">{conv.other_username}</span>
                      {conv.last_message_time && (
                        <span className="text-xs text-gray-600 flex-shrink-0 ml-1">{formatTime(conv.last_message_time)}</span>
                      )}
                    </div>
                    {conv.last_message && (
                      <p className="text-xs text-gray-500 truncate mt-0.5">{conv.last_message}</p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Window */}
        <div className="flex-1 flex flex-col">
          {activeUser ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-[#30363d] flex items-center gap-3 glass">
                <button onClick={() => { setActiveUser(null); navigate('/chat'); }} className="md:hidden text-gray-400 hover:text-white mr-1">
                  <FiArrowLeft className="w-5 h-5" />
                </button>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm">
                  {activeUser.other_username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <Link to={`/profile/${activeUser.other_user_id}`} className="font-semibold text-white text-sm hover:text-blue-400 transition-colors">
                    {activeUser.other_username}
                  </Link>
                  <p className="text-xs text-green-400">Online</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loadingMsgs ? (
                  <div className="flex justify-center py-10">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-16">
                    <FiMessageSquare className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">No messages yet</p>
                    <p className="text-gray-600 text-xs mt-1">Say hello! 👋</p>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, i) => {
                      const isMe = msg.sender_id === user.user_id;
                      const showDate = i === 0 || new Date(messages[i-1].created_at).toDateString() !== new Date(msg.created_at).toDateString();
                      return (
                        <div key={msg.message_id}>
                          {showDate && (
                            <div className="text-center my-3">
                              <span className="text-xs text-gray-600 bg-[#161b22] px-3 py-1 rounded-full">
                                {new Date(msg.created_at).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                          )}
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                          >
                            {!isMe && (
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mr-2 mt-1">
                                {activeUser.other_username?.[0]?.toUpperCase()}
                              </div>
                            )}
                            <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                              <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                                isMe
                                  ? 'bg-blue-600 text-white rounded-br-sm'
                                  : 'bg-[#161b22] border border-[#30363d] text-gray-200 rounded-bl-sm'
                              }`}>
                                {msg.content}
                              </div>
                              <span className="text-xs text-gray-600 px-1">{formatTime(msg.created_at)}</span>
                            </div>
                          </motion.div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input */}
              <div className="p-4 border-t border-[#30363d] glass">
                <form onSubmit={sendMessage} className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    className="input flex-1 text-sm py-2.5"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || sending}
                    className="w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl flex items-center justify-center text-white transition-colors flex-shrink-0"
                  >
                    {sending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiSend className="w-4 h-4" />}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-5">
                <FiMessageSquare className="w-10 h-10" />
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-2">Your Messages</h3>
              <p className="text-gray-500 text-sm max-w-xs">
                Select a conversation from the left, or start a new one by visiting a freelancer's profile or project page.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
