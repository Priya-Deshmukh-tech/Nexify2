import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import {
  FiStar, FiMapPin, FiDollarSign, FiCheckCircle,
  FiGithub, FiLinkedin, FiGlobe, FiMessageSquare,
  FiEdit2, FiSave, FiX, FiBriefcase, FiAward
} from 'react-icons/fi';

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-1">
    {[1,2,3,4,5].map(i => (
      <FiStar key={i} className={`w-4 h-4 ${i <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />
    ))}
    <span className="text-sm text-gray-400 ml-1">{Number(rating || 0).toFixed(1)}</span>
  </div>
);

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  const isOwn = currentUser?.user_id === parseInt(id);

  useEffect(() => {
    loadProfile();
    loadReviews();
  }, [id]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/users/${id}`);
      setProfile(data.user);
      setEditForm({
        bio: data.user.bio || '',
        location: data.user.location || '',
        hourly_rate: data.user.hourly_rate || '',
        portfolio_url: data.user.portfolio_url || '',
        github_url: data.user.github_url || '',
        linkedin_url: data.user.linkedin_url || '',
        company_name: data.user.company_name || ''
      });
    } catch {
      toast.error('Profile not found');
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const { data } = await API.get(`/reviews/user/${id}`);
      setReviews(data.reviews || []);
    } catch {}
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await API.put(`/users/${id}`, editForm);
      toast.success('Profile updated!');
      setEditing(false);
      loadProfile();
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#0d1117]">
      <Navbar />
      <div className="pt-24 max-w-4xl mx-auto px-4 space-y-4">
        <div className="card skeleton h-48" />
        <div className="card skeleton h-32" />
      </div>
    </div>
  );

  if (!profile) return null;

  const joinDate = new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Navbar />
      <div className="pt-20">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="space-y-5">
              {/* Profile Card */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card text-center">
                <div className="relative inline-block mb-4">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-3xl font-bold mx-auto">
                    {profile.username?.[0]?.toUpperCase()}
                  </div>
                  {profile.is_verified && (
                    <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-0.5">
                      <FiCheckCircle className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                <h1 className="font-display font-bold text-xl text-white mb-1">{profile.username}</h1>
                <span className="inline-block bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-full text-xs capitalize mb-3">
                  {profile.role}
                </span>

                {profile.role === 'freelancer' && profile.rating > 0 && (
                  <div className="flex justify-center mb-3">
                    <StarRating rating={profile.rating} />
                  </div>
                )}

                {profile.location && (
                  <p className="flex items-center justify-center gap-1.5 text-gray-500 text-sm mb-2">
                    <FiMapPin className="w-3.5 h-3.5" /> {profile.location}
                  </p>
                )}

                {profile.hourly_rate && (
                  <p className="flex items-center justify-center gap-1.5 text-green-400 text-sm font-medium mb-4">
                    <FiDollarSign className="w-3.5 h-3.5" /> ${profile.hourly_rate}/hr
                  </p>
                )}

                {!isOwn && currentUser && (
                  <Link to={`/chat/${id}`} className="btn-primary w-full justify-center text-sm py-2.5">
                    <FiMessageSquare /> Send Message
                  </Link>
                )}

                {isOwn && !editing && (
                  <button onClick={() => setEditing(true)} className="btn-secondary w-full justify-center text-sm py-2.5">
                    <FiEdit2 /> Edit Profile
                  </button>
                )}

                {/* Social Links */}
                {(profile.github_url || profile.linkedin_url || profile.portfolio_url) && (
                  <div className="flex justify-center gap-3 mt-4 pt-4 border-t border-[#30363d]">
                    {profile.github_url && <a href={profile.github_url} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-white transition-colors"><FiGithub className="w-5 h-5" /></a>}
                    {profile.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-blue-400 transition-colors"><FiLinkedin className="w-5 h-5" /></a>}
                    {profile.portfolio_url && <a href={profile.portfolio_url} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-green-400 transition-colors"><FiGlobe className="w-5 h-5" /></a>}
                  </div>
                )}
              </motion.div>

              {/* Stats */}
              {profile.role === 'freelancer' && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
                  <h3 className="font-semibold text-white text-sm mb-4">Stats</h3>
                  <div className="space-y-3">
                    {[
                      { icon: <FiBriefcase />, label: 'Completed', value: profile.completed_projects || 0, color: 'text-green-400' },
                      { icon: <FiStar />, label: 'Reviews', value: profile.total_reviews || 0, color: 'text-yellow-400' },
                      { icon: <FiAward />, label: 'Experience', value: `${profile.experience_years || 0} yrs`, color: 'text-blue-400' },
                    ].map((s, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-gray-500 text-sm">{s.icon} {s.label}</span>
                        <span className={`font-semibold text-sm ${s.color}`}>{s.value}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Member Since */}
              <div className="card text-center">
                <p className="text-gray-500 text-xs">Member since</p>
                <p className="text-white text-sm font-medium">{joinDate}</p>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-2 space-y-5">
              {/* Edit Form */}
              {editing && isOwn && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card border-blue-500/30">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="font-semibold text-white">Edit Profile</h2>
                    <button onClick={() => setEditing(false)} className="text-gray-500 hover:text-white transition-colors"><FiX /></button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1.5">Bio</label>
                      <textarea className="input resize-none text-sm" rows={3} value={editForm.bio} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell us about yourself..." />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1.5">Location</label>
                        <input type="text" className="input text-sm" value={editForm.location} onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))} placeholder="City, Country" />
                      </div>
                      {profile.role === 'freelancer' && (
                        <div>
                          <label className="block text-xs text-gray-400 mb-1.5">Hourly Rate ($)</label>
                          <input type="number" className="input text-sm" value={editForm.hourly_rate} onChange={e => setEditForm(f => ({ ...f, hourly_rate: e.target.value }))} placeholder="50" />
                        </div>
                      )}
                      {profile.role === 'client' && (
                        <div>
                          <label className="block text-xs text-gray-400 mb-1.5">Company Name</label>
                          <input type="text" className="input text-sm" value={editForm.company_name} onChange={e => setEditForm(f => ({ ...f, company_name: e.target.value }))} />
                        </div>
                      )}
                    </div>
                    {profile.role === 'freelancer' && (
                      <>
                        <div>
                          <label className="block text-xs text-gray-400 mb-1.5">Portfolio URL</label>
                          <input type="url" className="input text-sm" value={editForm.portfolio_url} onChange={e => setEditForm(f => ({ ...f, portfolio_url: e.target.value }))} placeholder="https://..." />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-gray-400 mb-1.5">GitHub URL</label>
                            <input type="url" className="input text-sm" value={editForm.github_url} onChange={e => setEditForm(f => ({ ...f, github_url: e.target.value }))} placeholder="https://github.com/..." />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-400 mb-1.5">LinkedIn URL</label>
                            <input type="url" className="input text-sm" value={editForm.linkedin_url} onChange={e => setEditForm(f => ({ ...f, linkedin_url: e.target.value }))} placeholder="https://linkedin.com/..." />
                          </div>
                        </div>
                      </>
                    )}
                    <button onClick={handleSave} disabled={saving} className="btn-primary text-sm py-2.5">
                      {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><FiSave /> Save Changes</>}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* About */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
                <h2 className="font-semibold text-white mb-3">About</h2>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {profile.bio || 'No bio added yet.'}
                </p>
                {profile.company_name && (
                  <p className="mt-2 text-sm text-gray-400">Company: <span className="text-white">{profile.company_name}</span></p>
                )}
              </motion.div>

              {/* Skills */}
              {profile.skills?.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
                  <h2 className="font-semibold text-white mb-4">Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill, i) => (
                      <span
                        key={i}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          skill.proficiency === 'expert'
                            ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                            : skill.proficiency === 'intermediate'
                            ? 'bg-violet-500/15 text-violet-300 border-violet-500/30'
                            : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                        }`}
                      >
                        {skill.skill_name}
                        <span className="ml-1.5 opacity-60 capitalize text-xs">{skill.proficiency}</span>
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Reviews */}
              {reviews.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card">
                  <h2 className="font-semibold text-white mb-4">Reviews ({reviews.length})</h2>
                  <div className="space-y-4">
                    {reviews.map(review => (
                      <div key={review.review_id} className="bg-[#0d1117] rounded-lg p-4 border border-[#30363d]">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                              {review.reviewer_name?.[0]?.toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-white">{review.reviewer_name}</p>
                              {review.project_title && <p className="text-xs text-gray-500">{review.project_title}</p>}
                            </div>
                          </div>
                          <StarRating rating={review.rating} />
                        </div>
                        {review.comment && <p className="text-gray-400 text-sm leading-relaxed">"{review.comment}"</p>}
                        <p className="text-gray-600 text-xs mt-2">{new Date(review.created_at).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
