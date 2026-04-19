import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Common/Sidebar';
import API from '../utils/api';
import toast from 'react-hot-toast';
import {
  FiBriefcase, FiUsers, FiTrendingUp, FiCheckCircle,
  FiClock, FiDollarSign, FiEye, FiCheck, FiX, FiAlertCircle,
  FiMessageSquare, FiStar, FiActivity
} from 'react-icons/fi';

const StatusBadge = ({ status }) => {
  const map = {
    open: 'badge-open', in_progress: 'badge-progress',
    completed: 'badge-completed', cancelled: 'badge-cancelled',
    pending: 'bg-gray-500/10 text-gray-400 border border-gray-500/20 px-3 py-1 rounded-full text-xs font-medium',
    accepted: 'badge-completed', rejected: 'badge-cancelled', withdrawn: 'badge-cancelled'
  };
  const labels = {
    open: 'Open', in_progress: 'In Progress', completed: 'Completed',
    cancelled: 'Cancelled', pending: 'Pending', accepted: 'Accepted',
    rejected: 'Rejected', withdrawn: 'Withdrawn'
  };
  return <span className={map[status] || map.pending}>{labels[status] || status}</span>;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [bidsByProject, setBidsByProject] = useState({});
  const [loadingBids, setLoadingBids] = useState({});

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // FIX: correct endpoint /projects/my/projects (route was shadowed by /:id before fix)
      const { data } = await API.get('/projects/my/projects');
      const list = data.projects || [];
      setProjects(list);

      if (user?.role === 'client') {
        setStats({
          open: list.filter(p => p.status === 'open').length,
          inProgress: list.filter(p => p.status === 'in_progress').length,
          completed: list.filter(p => p.status === 'completed').length,
          totalBids: list.reduce((a, p) => a + (parseInt(p.bid_count) || 0), 0)
        });
      } else {
        setStats({
          total: list.length,
          accepted: list.filter(p => p.bid_status === 'accepted').length,
          pending: list.filter(p => p.bid_status === 'pending').length,
          rejected: list.filter(p => p.bid_status === 'rejected').length
        });
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
      toast.error('Failed to load dashboard. Check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const loadBids = async (projectId) => {
    if (bidsByProject[projectId] !== undefined) {
      // Toggle off
      setBidsByProject(b => { const n = {...b}; delete n[projectId]; return n; });
      return;
    }
    setLoadingBids(l => ({ ...l, [projectId]: true }));
    try {
      const { data } = await API.get(`/projects/${projectId}/bids`);
      setBidsByProject(b => ({ ...b, [projectId]: data.bids || [] }));
    } catch {
      toast.error('Failed to load bids');
    } finally {
      setLoadingBids(l => ({ ...l, [projectId]: false }));
    }
  };

  const acceptBid = async (bidId, projectId) => {
    try {
      await API.put(`/bids/${bidId}/accept`);
      toast.success('Bid accepted! Project is now in progress.');
      loadData();
      setBidsByProject(b => { const n = {...b}; delete n[projectId]; return n; });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept bid');
    }
  };

  const rejectBid = async (bidId, projectId) => {
    try {
      await API.put(`/bids/${bidId}/reject`);
      toast.success('Bid rejected');
      setBidsByProject(b => {
        if (!b[projectId]) return b;
        return {
          ...b,
          [projectId]: b[projectId].map(bid => bid.bid_id === bidId ? { ...bid, status: 'rejected' } : bid)
        };
      });
    } catch {
      toast.error('Failed to reject bid');
    }
  };

  const clientStats = [
    { label: 'Open Projects', value: stats.open || 0, icon: <FiBriefcase />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'In Progress', value: stats.inProgress || 0, icon: <FiTrendingUp />, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Completed', value: stats.completed || 0, icon: <FiCheckCircle />, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'Total Bids', value: stats.totalBids || 0, icon: <FiUsers />, color: 'text-violet-400', bg: 'bg-violet-500/10' },
  ];

  const freelancerStats = [
    { label: 'Bids Submitted', value: stats.total || 0, icon: <FiBriefcase />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Accepted', value: stats.accepted || 0, icon: <FiCheckCircle />, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'Pending', value: stats.pending || 0, icon: <FiClock />, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Rejected', value: stats.rejected || 0, icon: <FiX />, color: 'text-red-400', bg: 'bg-red-500/10' },
  ];

  const statCards = user?.role === 'client' ? clientStats : freelancerStats;

  return (
    <div className="min-h-screen bg-[#0d1117] flex">
      <Sidebar />
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display font-bold text-2xl text-white mb-1">
            Welcome back, <span className="text-blue-400">{user?.username}</span> 👋
          </h1>
          <p className="text-gray-500 text-sm capitalize">{user?.role} Dashboard</p>
        </motion.div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="card hover:border-blue-500/30 transition-all"
            >
              <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center ${s.color} mb-3 text-lg`}>
                {s.icon}
              </div>
              <div className="text-2xl font-bold text-white mb-1">{s.value}</div>
              <div className="text-gray-500 text-xs">{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Quick actions for freelancer */}
        {user?.role === 'freelancer' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mb-8">
            <Link to="/projects" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors">
              <FiBriefcase /> Browse & Bid on Projects
            </Link>
          </motion.div>
        )}

        {/* Projects / Bids Header */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-semibold text-white text-lg">
            {user?.role === 'client' ? 'My Posted Projects' : 'My Bids'}
          </h2>
          {user?.role === 'client' && (
            <Link to="/post-project" className="btn-primary text-sm py-2 px-4">
              + Post Project
            </Link>
          )}
        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="card skeleton h-28 rounded-xl" />)}
          </div>
        ) : projects.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card text-center py-16">
            <FiBriefcase className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 mb-4 font-medium">
              {user?.role === 'client' ? "You haven't posted any projects yet." : "You haven't placed any bids yet."}
            </p>
            <Link
              to={user?.role === 'client' ? '/post-project' : '/projects'}
              className="btn-primary text-sm"
            >
              {user?.role === 'client' ? 'Post Your First Project' : 'Browse Projects'}
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {projects.map((project, i) => {
              const bidsRemaining = project.bids_remaining !== undefined
                ? project.bids_remaining
                : (project.max_bids - (parseInt(project.bid_count) || 0));

              return (
                <motion.div
                  key={project.project_id || i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="card hover:border-blue-500/20 transition-all"
                >
                  <div className="flex flex-wrap justify-between items-start gap-4 mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                        <StatusBadge status={user?.role === 'client' ? project.status : project.bid_status} />
                        {project.category && (
                          <span className="text-xs text-gray-500 bg-[#0d1117] px-2 py-0.5 rounded">{project.category}</span>
                        )}
                      </div>
                      <Link
                        to={`/projects/${project.project_id}`}
                        className="font-semibold text-white hover:text-blue-400 transition-colors text-base block truncate"
                      >
                        {project.title}
                      </Link>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-green-400 font-semibold text-sm">
                        {project.bid_amount
                          ? `$${Number(project.bid_amount).toLocaleString()}`
                          : `$${Number(project.budget_min).toLocaleString()} – $${Number(project.budget_max).toLocaleString()}`
                        }
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    {user?.role === 'client' && (
                      <>
                        <span className="flex items-center gap-1">
                          <FiUsers className="w-3.5 h-3.5" />
                          {project.bid_count || 0} bids
                        </span>
                        <span className={`flex items-center gap-1 ${bidsRemaining <= 2 ? 'text-orange-400' : ''} ${bidsRemaining === 0 ? 'text-red-400' : ''}`}>
                          <FiClock className="w-3.5 h-3.5" />
                          {bidsRemaining > 0 ? `${bidsRemaining} slot${bidsRemaining !== 1 ? 's' : ''} left` : 'Bids full'}
                        </span>
                      </>
                    )}
                    {user?.role === 'freelancer' && project.client_name && (
                      <span className="flex items-center gap-1">Client: <span className="text-gray-300">{project.client_name}</span></span>
                    )}
                    {project.deadline && (
                      <span className="flex items-center gap-1">
                        <FiClock className="w-3.5 h-3.5" />
                        Due {new Date(project.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    )}
                  </div>

                  {/* Client: View Bids button */}
                  {user?.role === 'client' && (
                    <div className="mt-4 pt-3 border-t border-[#30363d] flex items-center gap-4">
                      <button
                        onClick={() => loadBids(project.project_id)}
                        disabled={loadingBids[project.project_id]}
                        className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors disabled:opacity-50"
                      >
                        {loadingBids[project.project_id] ? (
                          <div className="w-4 h-4 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                        ) : (
                          <FiEye className="w-4 h-4" />
                        )}
                        {bidsByProject[project.project_id] !== undefined ? 'Hide Bids' : `View Bids (${project.bid_count || 0})`}
                      </button>
                      <Link to={`/projects/${project.project_id}`} className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                        View Project →
                      </Link>
                    </div>
                  )}

                  {/* Bids Expansion Panel */}
                  {bidsByProject[project.project_id] !== undefined && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 space-y-3 pt-3 border-t border-[#30363d]"
                    >
                      {bidsByProject[project.project_id].length === 0 ? (
                        <p className="text-gray-500 text-sm text-center py-4">No bids yet on this project</p>
                      ) : bidsByProject[project.project_id].map(bid => (
                        <div key={bid.bid_id} className="bg-[#0d1117] rounded-xl p-4 border border-[#30363d] hover:border-blue-500/20 transition-all">
                          <div className="flex justify-between items-start gap-3 mb-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                {bid.username?.[0]?.toUpperCase()}
                              </div>
                              <div>
                                <Link
                                  to={`/profile/${bid.freelancer_id}`}
                                  className="text-sm font-semibold text-white hover:text-blue-400 transition-colors"
                                >
                                  {bid.username}
                                </Link>
                                {bid.rating && (
                                  <div className="flex items-center gap-1 text-xs text-yellow-400">
                                    <FiStar className="w-3 h-3 fill-yellow-400" />
                                    {Number(bid.rating).toFixed(1)}
                                    {bid.total_reviews && <span className="text-gray-500">({bid.total_reviews})</span>}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-green-400 font-bold text-sm">${Number(bid.amount).toLocaleString()}</div>
                              <div className="text-gray-500 text-xs">{bid.delivery_days} days delivery</div>
                            </div>
                          </div>
                          <p className="text-gray-400 text-xs leading-relaxed mb-3 line-clamp-2">{bid.cover_letter}</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            {bid.status === 'pending' && project.status === 'open' ? (
                              <>
                                <button
                                  onClick={() => acceptBid(bid.bid_id, project.project_id)}
                                  className="flex items-center gap-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                                >
                                  <FiCheck className="w-3.5 h-3.5" /> Accept Bid
                                </button>
                                <button
                                  onClick={() => rejectBid(bid.bid_id, project.project_id)}
                                  className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                                >
                                  <FiX className="w-3.5 h-3.5" /> Reject
                                </button>
                                <Link
                                  to={`/chat/${bid.freelancer_id}`}
                                  className="flex items-center gap-1.5 text-gray-400 hover:text-blue-400 text-xs transition-colors ml-1"
                                >
                                  <FiMessageSquare className="w-3.5 h-3.5" /> Message
                                </Link>
                              </>
                            ) : (
                              <StatusBadge status={bid.status} />
                            )}
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
