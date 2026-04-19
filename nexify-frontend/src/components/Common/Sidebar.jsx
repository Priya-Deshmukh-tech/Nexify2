import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiLayout, FiBriefcase, FiMessageSquare, FiUser,
  FiPlusCircle, FiStar, FiSettings, FiSearch
} from 'react-icons/fi';

const clientLinks = [
  { to: '/dashboard', icon: <FiLayout />, label: 'Overview' },
  { to: '/post-project', icon: <FiPlusCircle />, label: 'Post Project' },
  { to: '/projects', icon: <FiBriefcase />, label: 'Browse Projects' },
  { to: '/chat', icon: <FiMessageSquare />, label: 'Messages' },
];

const freelancerLinks = [
  { to: '/dashboard', icon: <FiLayout />, label: 'Overview' },
  { to: '/projects', icon: <FiSearch />, label: 'Find Work' },
  { to: '/chat', icon: <FiMessageSquare />, label: 'Messages' },
  { to: '/dashboard?tab=bids', icon: <FiBriefcase />, label: 'My Bids' },
];

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const links = user?.role === 'client' ? clientLinks : freelancerLinks;

  return (
    <aside className="w-64 min-h-screen bg-[#0d1117] border-r border-[#30363d] flex flex-col">
      <div className="p-4 border-b border-[#30363d]">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-white text-sm">N</div>
          <span className="font-display font-bold text-lg text-white">Nexify</span>
        </Link>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-[#30363d]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold">
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <div className="text-sm font-semibold text-white truncate">{user?.username}</div>
            <div className="text-xs text-gray-500 capitalize">{user?.role}</div>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-3 space-y-1">
        {links.map((link) => {
          const active = location.pathname === link.to || (link.to !== '/dashboard' && location.pathname.startsWith(link.to));
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="w-4 h-4">{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Profile link at bottom */}
      <div className="p-3 border-t border-[#30363d] space-y-1">
        <Link to={`/profile/${user?.user_id}`} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all">
          <FiUser className="w-4 h-4" /> My Profile
        </Link>
        <Link to="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all">
          <FiSettings className="w-4 h-4" /> Settings
        </Link>
      </div>
    </aside>
  );
}
