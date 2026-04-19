import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiBriefcase } from 'react-icons/fi';

export default function SignupPage() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    username: '', email: '', password: '',
    role: params.get('role') || 'freelancer',
    bio: '', location: '', hourly_rate: '', company_name: ''
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const { data } = await API.post('/auth/signup', form);
      if (data.success) {
        login(data.user, data.token);
        toast.success('Account created! Welcome to Nexify!');
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center px-4 py-20">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-violet-600/5 rounded-full blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-lg relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-white">N</div>
            <span className="font-display font-bold text-2xl text-white">Nexify</span>
          </Link>
          <h1 className="font-display font-bold text-2xl text-white mb-2">Create your account</h1>
          <p className="text-gray-400 text-sm">Join millions of users on Nexify</p>
        </div>

        <div className="card border border-[#30363d] shadow-2xl">
          {/* Role Toggle */}
          <div className="flex gap-2 p-1 bg-[#0d1117] rounded-xl mb-6">
            {['freelancer', 'client'].map(role => (
              <button
                key={role}
                type="button"
                onClick={() => setForm(f => ({ ...f, role }))}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all capitalize ${form.role === role ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                {role === 'freelancer' ? '🧑‍💻 Freelancer' : '🏢 Client'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Username *</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                  <input type="text" className="input pl-9 text-sm" placeholder="johndoe" value={form.username} onChange={set('username')} required />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Email *</label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                  <input type="email" className="input pl-9 text-sm" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Password *</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                <input type={showPw ? 'text' : 'password'} className="input pl-9 pr-10 text-sm" placeholder="Min 6 characters" value={form.password} onChange={set('password')} required />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPw ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Location</label>
              <input type="text" className="input text-sm" placeholder="City, Country" value={form.location} onChange={set('location')} />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Bio</label>
              <textarea className="input text-sm resize-none" rows={2} placeholder="Tell us about yourself..." value={form.bio} onChange={set('bio')} />
            </div>

            {form.role === 'freelancer' && (
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Hourly Rate (USD)</label>
                <input type="number" className="input text-sm" placeholder="e.g. 50" value={form.hourly_rate} onChange={set('hourly_rate')} min="0" />
              </div>
            )}

            {form.role === 'client' && (
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Company Name</label>
                <div className="relative">
                  <FiBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                  <input type="text" className="input pl-9 text-sm" placeholder="Your company" value={form.company_name} onChange={set('company_name')} />
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Create Account</span><FiArrowRight /></>}
            </button>
          </form>

          <p className="text-center text-gray-500 text-xs mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 transition-colors">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
