import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import {
  FiDollarSign, FiClock, FiUsers, FiTag, FiStar,
  FiMessageSquare, FiArrowLeft, FiAlertCircle,
  FiSend, FiLock, FiCheckCircle, FiX, FiCheck
} from 'react-icons/fi';

const StatusBadge = ({ status }) => {
  const map = {
    open: 'badge-open', in_progress: 'badge-progress',
    completed: 'badge-completed', cancelled: 'badge-cancelled'
  };
  const labels = { open: 'Open', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };
  return <span className={map[status] || 'badge-open'}>{labels[status] || status}</span>;
};

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidForm, setBidForm] = useState({ amount: '', delivery_days: '', cover_letter: '' });
  const [submitting, setSubmitting] = useState(false);
  const [showBidForm, setShowBidForm] = useState(false);
  const [myBid, setMyBid] = useState(null);

  useEffect(() => { loadProject(); }, [id]);
  useEffect(() => { if (isAuthenticated) loadBids(); }, [id, isAuthenticated]);

  const loadProject = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/projects/${id}`);
      setProject(data.project);
    } catch (err) {
      toast.error('Project not found');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  const loadBids = async () => {
    try {
      const { data } = await API.get(`/projects/${id}/bids`);
      setBids(data.bids || []);
      if (user?.role === 'freelancer') {
        setMyBid((data.bids || []).find(b => b.freelancer_id === user.user_id) || null);
      }
    } catch {}
  };

  const submitBid = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/login');
    if (!bidForm.amount || !bidForm.delivery_days || !bidForm.cover_letter.trim()) {
      return toast.error('Please fill in all fields');
    }
    if (bidForm.cover_letter.trim().length < 20) {
      return toast.error('Cover letter must be at least 20 characters');
    }
    setSubmitting(true);
    try {
      const { data } = await API.post('/bids', {
        project_id: parseInt(id),
        amount: parseFloat(bidForm.amount),
        delivery_days: parseInt(bidForm.delivery_days),
        cover_letter: bidForm.cover_letter.trim()
      });
      toast.success('Bid submitted successfully!');
      setShowBidForm(false);
      setBidForm({ amount: '', delivery_days: '', cover_letter: '' });
      loadProject();
      loadBids();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit bid');
    } finally {
      setSubmitting(false);
    }
  };

  const acceptBid = async (bidId) => {
    try {
      await API.put(`/bids/${bidId}/accept`);
      toast.success('Bid accepted! Project is now in progress.');
      loadProject();
      loadBids();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const rejectBid = async (bidId) => {
    try {
      await API.put(`/bids/${bidId}/reject`);
      toast.success('Bid rejected');
      loadBids();
    } catch { toast.error('Failed'); }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#0d1117]">
      <Navbar />
      <div className="pt-24 max-w-5xl mx-auto px-4 space-y-4">
        <div className="card skeleton h-12 w-48 rounded-lg" />
        <div className="card skeleton h-64 rounded-xl" />
      </div>
    </div>
  );

  if (!project) return null;

  const bidsRemaining = project.bids_remaining ?? (project.max_bids - (project.bid_count || 0));
  const canBid = user?.role === 'freelancer' && project.status === 'open' && bidsRemaining > 0 && !myBid;
  const isOwner = user?.user_id === project.client_id;
  const deadline = project.deadline
    ? new Date(project.deadline).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : 'Flexible';
  const bidPercent = Math.min(100, Math.round(((project.bid_count || 0) / project.max_bids) * 100));

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Navbar />
      <div className="pt-20">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <Link to="/projects" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 transition-colors group">
            <FiArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Projects
          </Link>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main */}
            <div className="lg:col-span-2 space-y-5">
              {/* Project Card */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
                <div className="flex flex-wrap gap-3 items-center mb-4">
                  <StatusBadge status={project.status} />
                  {project.category && (
                    <span className="flex items-center gap-1 text-xs text-gray-500 bg-[#0d1117] px-2 py-0.5 rounded">
                      <FiTag className="w-3 h-3" /> {project.category}
                    </span>
                  )}
                  <span className="text-xs text-gray-600 ml-auto">
                    Posted {new Date(project.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h1 className="font-display font-bold text-2xl text-white mb-4">{project.title}</h1>
                <p className="text-gray-400 leading-relaxed whitespace-pre-wrap text-sm">{project.description}</p>

                {project.skills?.length > 0 && (
                  <div className="mt-5 pt-5 border-t border-[#30363d]">
                    <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Required Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {project.skills.map((s, i) => (
                        <span key={i} className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-full text-xs font-medium">
                          {s.skill_name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Bid Competition Bar */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-semibold text-white text-sm">Bid Competition</h3>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    bidsRemaining === 0 ? 'bg-red-500/10 text-red-400' :
                    bidsRemaining <= 2 ? 'bg-orange-500/10 text-orange-400' :
                    'bg-gray-500/10 text-gray-400'
                  }`}>
                    {bidsRemaining > 0 ? `${bidsRemaining} slot${bidsRemaining !== 1 ? 's' : ''} remaining` : 'All slots filled'}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#0d1117] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${bidPercent}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${bidsRemaining <= 2 ? 'bg-orange-500' : 'bg-blue-500'}`}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-600 mt-1.5">
                  <span>{project.bid_count || 0} bids received</span>
                  <span>Max {project.max_bids}</span>
                </div>
              </motion.div>

              {/* Bids list (owner only) */}
              {isOwner && bids.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card">
                  <h3 className="font-semibold text-white mb-4">Bids Received ({bids.length})</h3>
                  <div className="space-y-3">
                    {bids.map(bid => (
                      <div key={bid.bid_id} className="bg-[#0d1117] rounded-xl p-4 border border-[#30363d] hover:border-blue-500/20 transition-all">
                        <div className="flex justify-between items-start gap-3 mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                              {bid.username?.[0]?.toUpperCase()}
                            </div>
                            <div>
                              <Link to={`/profile/${bid.freelancer_id}`} className="text-sm font-semibold text-white hover:text-blue-400 transition-colors">
                                {bid.username}
                              </Link>
                              {bid.rating > 0 && (
                                <div className="flex items-center gap-1 text-xs text-yellow-400">
                                  <FiStar className="w-3 h-3 fill-yellow-400" />
                                  {Number(bid.rating).toFixed(1)}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-green-400 font-bold">${Number(bid.amount).toLocaleString()}</div>
                            <div className="text-gray-500 text-xs">{bid.delivery_days} days</div>
                          </div>
                        </div>
                        <p className="text-gray-400 text-xs leading-relaxed mb-3">{bid.cover_letter}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          {bid.status === 'pending' && project.status === 'open' ? (
                            <>
                              <button onClick={() => acceptBid(bid.bid_id)} className="flex items-center gap-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 px-3 py-1.5 rounded-lg text-xs font-medium transition-all">
                                <FiCheck className="w-3.5 h-3.5" /> Accept
                              </button>
                              <button onClick={() => rejectBid(bid.bid_id)} className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs font-medium transition-all">
                                <FiX className="w-3.5 h-3.5" /> Reject
                              </button>
                              <Link to={`/chat/${bid.freelancer_id}`} className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-400 transition-colors ml-1">
                                <FiMessageSquare className="w-3.5 h-3.5" /> Message
                              </Link>
                            </>
                          ) : (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              bid.status === 'accepted' ? 'bg-green-500/10 text-green-400' :
                              bid.status === 'rejected' ? 'bg-red-500/10 text-red-400' :
                              'bg-gray-500/10 text-gray-400'
                            }`}>{bid.status}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* My Bid (freelancer) */}
              {myBid && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card border-blue-500/30">
                  <div className="flex items-center gap-2 mb-3">
                    <FiCheckCircle className="text-blue-400 w-4 h-4" />
                    <h3 className="font-semibold text-white text-sm">Your Submitted Bid</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ml-auto ${
                      myBid.status === 'accepted' ? 'bg-green-500/10 text-green-400' :
                      myBid.status === 'rejected' ? 'bg-red-500/10 text-red-400' :
                      'bg-yellow-500/10 text-yellow-400'
                    }`}>{myBid.status}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                    <div><span className="text-gray-500">Amount:</span> <span className="text-green-400 font-semibold">${Number(myBid.amount).toLocaleString()}</span></div>
                    <div><span className="text-gray-500">Delivery:</span> <span className="text-white">{myBid.delivery_days} days</span></div>
                  </div>
                  <p className="text-gray-400 text-xs leading-relaxed">{myBid.cover_letter}</p>
                </motion.div>
              )}

              {/* Bid Form */}
              {canBid && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <button onClick={() => setShowBidForm(!showBidForm)} className="btn-primary w-full justify-center py-3.5 mb-4">
                    <FiSend /> {showBidForm ? 'Cancel Bid' : 'Submit a Bid'}
                  </button>

                  <AnimatePresence>
                    {showBidForm && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="card"
                      >
                        <h3 className="font-semibold text-white mb-4">Your Proposal</h3>
                        <form onSubmit={submitBid} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs text-gray-400 mb-1.5">Bid Amount (USD) *</label>
                              <div className="relative">
                                <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                                <input type="number" className="input pl-9 text-sm" placeholder="1500" value={bidForm.amount} onChange={e => setBidForm(f => ({ ...f, amount: e.target.value }))} required min="1" step="0.01" />
                              </div>
                              <p className="text-xs text-gray-600 mt-1">Budget: ${Number(project.budget_min).toLocaleString()} – ${Number(project.budget_max).toLocaleString()}</p>
                            </div>
                            <div>
                              <label className="block text-xs text-gray-400 mb-1.5">Delivery (days) *</label>
                              <div className="relative">
                                <FiClock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                                <input type="number" className="input pl-9 text-sm" placeholder="14" value={bidForm.delivery_days} onChange={e => setBidForm(f => ({ ...f, delivery_days: e.target.value }))} required min="1" />
                              </div>
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs text-gray-400 mb-1.5">Cover Letter * <span className="text-gray-600">(min 20 chars)</span></label>
                            <textarea
                              className="input text-sm resize-none"
                              rows={5}
                              placeholder="Introduce yourself and explain why you're the best fit for this project..."
                              value={bidForm.cover_letter}
                              onChange={e => setBidForm(f => ({ ...f, cover_letter: e.target.value }))}
                              required
                            />
                            <p className={`text-xs mt-1 ${bidForm.cover_letter.length < 20 ? 'text-orange-500' : 'text-gray-600'}`}>
                              {bidForm.cover_letter.length} characters {bidForm.cover_letter.length < 20 ? `(need ${20 - bidForm.cover_letter.length} more)` : '✓'}
                            </p>
                          </div>
                          <button type="submit" disabled={submitting || bidForm.cover_letter.length < 20} className="btn-primary w-full justify-center disabled:opacity-60 disabled:cursor-not-allowed">
                            {submitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><FiSend /> Submit Bid</>}
                          </button>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* Auth required */}
              {!isAuthenticated && (
                <div className="card text-center py-8">
                  <FiLock className="w-8 h-8 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400 mb-3 font-medium">Sign in to submit a bid</p>
                  <Link to="/login" className="btn-primary text-sm">Sign In</Link>
                </div>
              )}

              {/* Bid slots full */}
              {isAuthenticated && user?.role === 'freelancer' && bidsRemaining === 0 && !myBid && (
                <div className="card text-center border-red-500/20 py-8">
                  <FiAlertCircle className="w-8 h-8 text-red-400 mx-auto mb-2" />
                  <p className="text-red-400 font-medium">Bid limit reached</p>
                  <p className="text-gray-500 text-sm mt-1">This project has reached its maximum of {project.max_bids} bids.</p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card">
                <h3 className="font-semibold text-white text-sm mb-4 uppercase tracking-wider text-xs text-gray-500">Project Details</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-[#30363d]">
                    <span className="text-gray-500 text-sm flex items-center gap-2"><FiDollarSign className="w-4 h-4" /> Budget</span>
                    <span className="text-green-400 font-semibold text-sm">${Number(project.budget_min).toLocaleString()} – ${Number(project.budget_max).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#30363d]">
                    <span className="text-gray-500 text-sm flex items-center gap-2"><FiClock className="w-4 h-4" /> Deadline</span>
                    <span className="text-white text-xs text-right">{deadline}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#30363d]">
                    <span className="text-gray-500 text-sm flex items-center gap-2"><FiUsers className="w-4 h-4" /> Bids</span>
                    <span className="text-white text-sm">{project.bid_count || 0} / {project.max_bids}</span>
                  </div>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="card">
                <h3 className="font-semibold text-white text-sm mb-4">About the Client</h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold">
                    {project.client_name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <Link to={`/profile/${project.client_id}`} className="text-sm font-semibold text-white hover:text-blue-400 transition-colors">{project.client_name}</Link>
                    {project.client_location && <div className="text-xs text-gray-500">{project.client_location}</div>}
                  </div>
                </div>
                {isAuthenticated && !isOwner && (
                  <Link to={`/chat/${project.client_id}`} className="btn-secondary w-full justify-center text-sm py-2.5">
                    <FiMessageSquare /> Message Client
                  </Link>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
