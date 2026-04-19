import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiShield, FiStar, FiUsers, FiAward,
  FiArrowRight, FiSearch, FiCheckCircle
} from 'react-icons/fi';

const slides = [
  {
    type: 'gradient',
    bg: 'linear-gradient(135deg, #0d1117 0%, #1a2744 40%, #0d1b35 70%, #0d1117 100%)',
    accent: 'from-blue-600 to-cyan-500'
  },
  {
    type: 'gradient',
    bg: 'linear-gradient(135deg, #0d1117 0%, #1a0d2e 40%, #2d1b69 70%, #0d1117 100%)',
    accent: 'from-violet-600 to-purple-500'
  },
  {
    type: 'gradient',
    bg: 'linear-gradient(135deg, #0d1117 0%, #0d2818 40%, #1a3a22 70%, #0d1117 100%)',
    accent: 'from-emerald-600 to-teal-500'
  },
];

const stats = [
  { label: 'Freelancers', value: '60M+', icon: <FiUsers /> },
  { label: 'Jobs Posted', value: '22M+', icon: <FiBriefcase /> },
  { label: '5-Star Reviews', value: '9.4M+', icon: <FiStar /> },
];

const features = [
  { text: 'Post for free, pay only when hired', icon: <FiCheckCircle /> },
  { text: 'Verified freelancer profiles', icon: <FiShield /> },
  { text: '100% satisfaction guarantee', icon: <FiAward /> },
];

// Fake import fix
function FiBriefcase() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>; }

const categories = ['Web Development','Mobile Apps','UI/UX Design','Machine Learning','Content Writing','SEO & Marketing'];

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setCurrent(c => (c + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col overflow-hidden">
      {/* Animated Background Slides */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0"
          style={{ background: slides[current].bg }}
        />
      </AnimatePresence>

      {/* Animated grid overlay */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: `linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)`,
        backgroundSize: '50px 50px'
      }} />

      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pt-24 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center max-w-5xl mx-auto"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-full px-4 py-1.5 text-blue-400 text-sm font-medium mb-8"
          >
            <FiStar className="w-3.5 h-3.5" />
            Trusted by 60+ million users worldwide
          </motion.div>

          {/* Headline */}
          <h1 className="font-display font-bold text-5xl md:text-7xl text-white leading-tight mb-6">
            Hire the best{' '}
            <span className={`text-gradient bg-gradient-to-r ${slides[current].accent}`}>
              freelancers
            </span>
            <br />for any job, online.
          </h1>

          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Work with the world's best talent. Post a project, receive competitive bids, and get the job done — fast.
          </p>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto mb-10"
          >
            <div className="flex-1 relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="What skill are you looking for?"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#161b22]/80 backdrop-blur border border-[#30363d] text-white rounded-xl pl-12 pr-4 py-4 text-base focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-500"
              />
            </div>
            <Link
              to={`/projects${searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ''}`}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
            >
              Search <FiArrowRight />
            </Link>
          </motion.div>

          {/* Quick Categories */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap justify-center gap-2 mb-12"
          >
            <span className="text-gray-500 text-sm mr-1 self-center">Popular:</span>
            {categories.map((cat, i) => (
              <Link
                key={i}
                to={`/projects?category=${encodeURIComponent(cat)}`}
                className="text-sm bg-white/5 hover:bg-blue-500/20 border border-white/10 hover:border-blue-500/30 text-gray-300 hover:text-blue-300 px-3 py-1.5 rounded-full transition-all"
              >
                {cat}
              </Link>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <Link to="/signup?role=client" className="btn-primary text-base px-8 py-4 rounded-xl shadow-lg shadow-blue-500/20">
              Hire a Freelancer <FiArrowRight />
            </Link>
            <Link to="/signup?role=freelancer" className="btn-secondary text-base px-8 py-4 rounded-xl">
              Earn Money Freelancing
            </Link>
          </motion.div>

          {/* Feature Pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap justify-center gap-4"
          >
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-gray-400 text-sm">
                <span className="text-green-400">{f.icon}</span>
                {f.text}
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="relative z-10 border-t border-white/10 glass"
      >
        <div className="max-w-5xl mx-auto px-4 py-6 flex flex-wrap justify-center gap-8 md:gap-16">
          {stats.map((s, i) => (
            <div key={i} className="flex items-center gap-3 text-center">
              <span className="text-blue-400 text-xl">{s.icon}</span>
              <div>
                <div className="font-display font-bold text-xl text-white">{s.value}</div>
                <div className="text-gray-500 text-xs">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Slide indicators */}
      <div className="absolute bottom-32 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-blue-400 w-6' : 'bg-white/30'}`}
          />
        ))}
      </div>
    </section>
  );
}
