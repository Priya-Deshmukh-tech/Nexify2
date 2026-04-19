import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageCircle, FiX, FiSend, FiMinimize2 } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const PREDEFINED_RESPONSES = {
  greeting: [
    "Hi! I'm Nexify Assistant. How can I help you today?",
    "Hello! Need help navigating Nexify? I'm here to assist!",
    "Hey there! What can I help you with?"
  ],
  'how to post project': "To post a project: 1) Click 'Post Project' in your dashboard 2) Fill in project details (title, description, budget, deadline) 3) Add required skills 4) Submit! Your project will be visible to all freelancers.",
  'how to bid': "To bid on a project: 1) Browse projects at /projects 2) Click on a project that matches your skills 3) Click 'Submit a Bid' 4) Enter your bid amount, delivery days, and cover letter 5) Submit!",
  'accept bid': "To accept a bid: 1) Go to your Dashboard 2) Find the project 3) Click 'View Bids' 4) Review all bids 5) Click 'Accept' on the best bid. Once accepted, the project status changes to 'In Progress'.",
  'payment': "Payments are processed securely through our platform. When you accept a bid, funds are held in escrow and released to the freelancer upon project completion and your approval.",
  'deadline': "You can set flexible deadlines when posting projects. Freelancers will see deadline warnings if work is pending. You'll receive notifications about upcoming deadlines.",
  'review': "After project completion, you can review the freelancer by rating them (1-5 stars) and leaving a comment. This helps build trust in our community!",
  'chat': "To chat with a client or freelancer, click the 'Message' button next to their profile or bid. You can negotiate terms, discuss project details, and share updates.",
  help: "I can help you with:\n• Posting projects\n• Submitting bids\n• Accepting/rejecting bids\n• Managing deadlines\n• Reviews and ratings\n• Payments and escrow\n• Chat and messaging\n\nJust ask me anything!",
  default: [
    "I'm not sure about that, but I can help you with posting projects, bidding, payments, and more. Type 'help' to see what I can do!",
    "Hmm, I didn't quite understand that. Try asking about 'how to post project', 'how to bid', 'payments', or type 'help'.",
    "I'm still learning! For now, I can assist with project posting, bidding, and platform navigation. Type 'help' for more info."
  ]
};

export default function Chatbot() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hi! I'm Nexify Assistant. How can I help you today?", sender: 'bot', time: new Date() }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getBotResponse = (userMessage) => {
    const msg = userMessage.toLowerCase().trim();
    
    // Greetings
    if (msg.match(/^(hi|hello|hey|sup|yo)/)) {
      const responses = PREDEFINED_RESPONSES.greeting;
      return responses[Math.floor(Math.random() * responses.length)];
    }
    
    // Help
    if (msg.includes('help') || msg === '?') {
      return PREDEFINED_RESPONSES.help;
    }
    
    // Match keywords
    for (const [key, response] of Object.entries(PREDEFINED_RESPONSES)) {
      if (key !== 'greeting' && key !== 'default' && msg.includes(key)) {
        return response;
      }
    }
    
    // Default response
    const defaults = PREDEFINED_RESPONSES.default;
    return defaults[Math.floor(Math.random() * defaults.length)];
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = {
      id: Date.now(),
      text: input,
      sender: 'user',
      time: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Simulate bot typing delay
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        text: getBotResponse(input),
        sender: 'bot',
        time: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
    }, 800);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    { label: 'How to post project?', action: 'how to post project' },
    { label: 'How to bid?', action: 'how to bid' },
    { label: 'How to accept bid?', action: 'accept bid' },
    { label: 'Help', action: 'help' }
  ];

  return (
    <>
      {/* Chatbot Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-blue-500 to-violet-600 rounded-full shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform z-50 group"
          >
            <FiMessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-xs font-bold animate-pulse">
              ?
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chatbot Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-6 right-6 w-96 ${isMinimized ? 'h-14' : 'h-[600px]'} bg-[#161b22] border border-[#30363d] rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden transition-all duration-300`}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-violet-600 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                  <FiMessageCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm">Nexify Assistant</h3>
                  <p className="text-blue-100 text-xs">Always here to help</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="text-white/80 hover:text-white transition-colors p-1"
                >
                  <FiMinimize2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/80 hover:text-white transition-colors p-1"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map(msg => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] ${msg.sender === 'user' ? 'bg-blue-600' : 'bg-[#0d1117]'} rounded-2xl px-4 py-2.5`}>
                        <p className="text-white text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {msg.time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Actions */}
                {messages.length <= 2 && (
                  <div className="px-4 pb-3 flex flex-wrap gap-2">
                    {quickActions.map((qa, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setInput(qa.action);
                          setTimeout(() => handleSend(), 100);
                        }}
                        className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-full hover:bg-blue-500/20 transition-colors"
                      >
                        {qa.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Input */}
                <div className="p-4 border-t border-[#30363d]">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask me anything..."
                      className="flex-1 bg-[#0d1117] border border-[#30363d] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    />
                    <button
                      onClick={handleSend}
                      disabled={!input.trim()}
                      className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <FiSend className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
