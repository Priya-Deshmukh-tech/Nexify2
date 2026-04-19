import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from '../components/Common/Sidebar';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { FiDollarSign, FiCalendar, FiTag, FiUsers, FiPlus, FiX, FiSend } from 'react-icons/fi';

const categories = ['Web Development','Mobile Development','Design','AI/ML','Content & SEO','DevOps','Data Science','Blockchain','Game Development','Other'];

export default function PostProjectPage() {
  const navigate = useNavigate();
  const [skills, setSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', budget_min: '', budget_max: '',
    deadline: '', max_bids: 6, category: ''
  });

  useEffect(() => {
    API.get('/skills').then(r => setSkills(r.data.skills || [])).catch(() => {});
  }, []);

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  const toggleSkill = (skillId) => {
    setSelectedSkills(prev =>
      prev.includes(skillId) ? prev.filter(s => s !== skillId) : [...prev, skillId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.budget_min || !form.budget_max) {
      return toast.error('Please fill in all required fields');
    }
    if (parseFloat(form.budget_min) > parseFloat(form.budget_max)) {
      return toast.error('Min budget cannot exceed max budget');
    }
    setLoading(true);
    try {
      const { data } = await API.post('/projects', {
        ...form,
        budget_min: parseFloat(form.budget_min),
        budget_max: parseFloat(form.budget_max),
        max_bids: parseInt(form.max_bids),
        skill_ids: selectedSkills
      });
      if (data.success) {
        toast.success('Project posted successfully!');
        navigate(`/projects/${data.project_id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post project');
    } finally {
      setLoading(false);
    }
  };

  const grouped = skills.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-[#0d1117] flex">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
          <h1 className="font-display font-bold text-2xl text-white mb-1">Post a New Project</h1>
          <p className="text-gray-500 text-sm mb-8">Describe your project and start receiving bids within minutes</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="card">
              <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold">1</span>
                Project Details
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Project Title *</label>
                  <input type="text" className="input" placeholder="e.g. Build a React e-commerce website with Stripe integration" value={form.title} onChange={set('title')} required maxLength={300} />
                  <p className="text-xs text-gray-600 mt-1">{form.title.length}/300</p>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Description *</label>
                  <textarea
                    className="input resize-none"
                    rows={6}
                    placeholder="Describe your project in detail. Include requirements, deliverables, and any technical specifications..."
                    value={form.description}
                    onChange={set('description')}
                    required
                    minLength={50}
                  />
                  <p className="text-xs text-gray-600 mt-1">{form.description.length} characters (min 50)</p>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Category</label>
                  <select className="input" value={form.category} onChange={set('category')}>
                    <option value="">Select a category</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Budget & Timeline */}
            <div className="card">
              <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold">2</span>
                Budget & Timeline
              </h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Min Budget (USD) *</label>
                  <div className="relative">
                    <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                    <input type="number" className="input pl-9" placeholder="500" value={form.budget_min} onChange={set('budget_min')} required min="1" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Max Budget (USD) *</label>
                  <div className="relative">
                    <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                    <input type="number" className="input pl-9" placeholder="2000" value={form.budget_max} onChange={set('budget_max')} required min="1" />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Deadline</label>
                  <div className="relative">
                    <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                    <input type="date" className="input pl-9" value={form.deadline} onChange={set('deadline')} min={new Date().toISOString().split('T')[0]} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5 flex items-center gap-2">
                    <FiUsers className="w-3.5 h-3.5" /> Max Bids Allowed
                  </label>
                  <select className="input" value={form.max_bids} onChange={set('max_bids')}>
                    {[3,5,6,10,15,20].map(n => <option key={n} value={n}>{n} bids</option>)}
                  </select>
                  <p className="text-xs text-gray-600 mt-1">Only {form.max_bids} freelancers can bid</p>
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="card">
              <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold">3</span>
                Required Skills
                <span className="text-gray-500 text-xs font-normal ml-1">(optional)</span>
              </h2>

              {selectedSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
                  {selectedSkills.map(sid => {
                    const sk = skills.find(s => s.skill_id === sid);
                    return sk ? (
                      <span key={sid} className="flex items-center gap-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2.5 py-1 rounded-full text-xs">
                        {sk.skill_name}
                        <button type="button" onClick={() => toggleSkill(sid)} className="hover:text-red-400 transition-colors">
                          <FiX className="w-3 h-3" />
                        </button>
                      </span>
                    ) : null;
                  })}
                </div>
              )}

              <div className="space-y-4 max-h-64 overflow-y-auto">
                {Object.entries(grouped).map(([cat, catSkills]) => (
                  <div key={cat}>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">{cat}</p>
                    <div className="flex flex-wrap gap-2">
                      {catSkills.map(skill => (
                        <button
                          key={skill.skill_id}
                          type="button"
                          onClick={() => toggleSkill(skill.skill_id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            selectedSkills.includes(skill.skill_id)
                              ? 'bg-blue-600 text-white'
                              : 'bg-[#0d1117] border border-[#30363d] text-gray-400 hover:border-blue-500/40 hover:text-white'
                          }`}
                        >
                          {selectedSkills.includes(skill.skill_id) ? <FiX className="inline w-3 h-3 mr-1" /> : <FiPlus className="inline w-3 h-3 mr-1" />}
                          {skill.skill_name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 justify-center py-3.5 text-base disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <><FiSend /> Post Project</>
                )}
              </button>
              <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary py-3.5 px-6">
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
