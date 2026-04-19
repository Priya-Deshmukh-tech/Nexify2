import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../Common/NotificationBell';
import {
  FiBriefcase, FiUser, FiLogOut, FiMenu, FiX,
  FiChevronDown, FiMessageSquare, FiLayout, FiCode,
  FiPenTool, FiTrendingUp, FiGlobe, FiStar, FiPlusCircle
} from 'react-icons/fi';

const hireMenuItems = [
  { label: 'Web Development', icon: <FiCode />, desc: 'React, Node, PHP & more' },
  { label: 'Design & Creative', icon: <FiPenTool />, desc: 'UI/UX, Graphic, Branding' },
  { label: 'Digital Marketing', icon: <FiTrendingUp />, desc: 'SEO, Social Media, Ads' },
  { label: 'Mobile Apps', icon: <FiLayout />, desc: 'iOS, Android, React Native' },
  { label: 'Writing & Content', icon: <FiGlobe />, desc: 'Blogs, Copywriting, Translation' },
];

const workMenuItems = [
  { label: 'Browse Projects', icon: <FiBriefcase />, desc: 'Find your next gig', to: '/projects' },
  { label: 'Top Rated Work', icon: <FiStar />, desc: 'High paying projects', to: '/projects?sort=budget' },
  { label: 'My Dashboard', icon: <FiLayout />, desc: 'Manage bids & projects', to: '/dashboard' },
];

const DropdownMenu = ({ items, isOpen }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.97 }}
        transition={{ duration: 0.18 }}
        className="absolute top-full left-0 mt-2 w-64 glass border border-[#30363d] rounded-xl shadow-2xl overflow-hidden z-50"
      >
        {items.map((item, i) => (
          <Link key={i} to={item.to || '#'} className="flex items-start gap-3 px-4 py-3 hover:bg-blue-500/10 transition-colors group">
            <span className="text-blue-400 mt-0.5 group-hover:scale-110 transition-transform">{item.icon}</span>
            <div>
              <div className="text-sm font-semibold text-white">{item.label}</div>
              <div className="text-xs text-gray-400">{item.desc}</div>
            </div>
          </Link>
        ))}
      </motion.div>
    )}
  </AnimatePresence>
);

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setActiveDropdown(null);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); setActiveDropdown(null); }, [location]);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled || mobileOpen ? 'glass border-b border-[#30363d] shadow-xl' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16" ref={dropdownRef}>
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-display font-bold text-white text-sm group-hover:scale-110 transition-transform">N</div>
            <span className="font-display font-bold text-xl text-white tracking-tight">Nexify</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {/* Hire Dropdown */}
            <div className="relative">
              <button
                onClick={() => setActiveDropdown(activeDropdown === 'hire' ? null : 'hire')}
                className="flex items-center gap-1 text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-all text-sm font-medium"
              >
                Hire Freelancers <FiChevronDown className={`transition-transform ${activeDropdown === 'hire' ? 'rotate-180' : ''}`} />
              </button>
              <DropdownMenu items={hireMenuItems} isOpen={activeDropdown === 'hire'} />
            </div>

            {/* Find Work Dropdown */}
            <div className="relative">
              <button
                onClick={() => setActiveDropdown(activeDropdown === 'work' ? null : 'work')}
                className="flex items-center gap-1 text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-all text-sm font-medium"
              >
                Find Work <FiChevronDown className={`transition-transform ${activeDropdown === 'work' ? 'rotate-180' : ''}`} />
              </button>
              <DropdownMenu items={workMenuItems} isOpen={activeDropdown === 'work'} />
            </div>

            <Link to="/projects" className="text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-all text-sm font-medium">Browse</Link>
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {user.role === 'client' && (
                  <Link to="/post-project" className="btn-primary text-sm py-2">
                    <FiPlusCircle /> Post Project
                  </Link>
                )}
                <Link to="/chat" className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">
                  <FiMessageSquare className="w-5 h-5" />
                </Link>
                <NotificationBell />
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/5 transition-all"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold">
                      {user.username?.[0]?.toUpperCase()}
                    </div>
                    <FiChevronDown className={`text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 top-full mt-2 w-52 glass border border-[#30363d] rounded-xl shadow-2xl overflow-hidden z-50"
                      >
                        <div className="px-4 py-3 border-b border-[#30363d]">
                          <div className="text-sm font-semibold text-white">{user.username}</div>
                          <div className="text-xs text-gray-400">{user.role}</div>
                        </div>
                        <Link to={`/profile/${user.user_id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 text-gray-300 hover:text-white text-sm transition-colors">
                          <FiUser /> My Profile
                        </Link>
                        <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 text-gray-300 hover:text-white text-sm transition-colors">
                          <FiLayout /> Dashboard
                        </Link>
                        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 text-gray-400 hover:text-red-400 text-sm transition-colors w-full text-left">
                          <FiLogOut /> Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-300 hover:text-white px-4 py-2 text-sm font-medium transition-colors">Log In</Link>
                <Link to="/signup" className="btn-primary text-sm py-2">Sign Up Free</Link>
              </>
            )}
          </div>

          {/* Mobile Toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-gray-400 hover:text-white transition-colors">
            {mobileOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-[#30363d] bg-[#0d1117]"
          >
            <div className="px-4 py-4 space-y-2">
              <Link to="/projects" className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg text-sm">Browse Projects</Link>
              <Link to="/dashboard" className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg text-sm">Dashboard</Link>
              {user ? (
                <>
                  <Link to={`/profile/${user.user_id}`} className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg text-sm">Profile</Link>
                  <Link to="/chat" className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg text-sm">Messages</Link>
                  {user.role === 'client' && <Link to="/post-project" className="block px-3 py-2 text-blue-400 font-medium text-sm">+ Post Project</Link>}
                  <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-lg text-sm">Sign Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg text-sm">Log In</Link>
                  <Link to="/signup" className="block px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium text-center">Sign Up Free</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
