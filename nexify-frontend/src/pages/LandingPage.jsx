import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar/Navbar';
import HeroSection from '../components/Hero/HeroSection';
import Footer from '../components/Footer/Footer';
import ProjectCard from '../components/Common/ProjectCard';
import API from '../utils/api';
import { FiArrowRight, FiCode, FiPenTool, FiTrendingUp, FiLayout, FiStar, FiCheckCircle } from 'react-icons/fi';

const categories = [
  { icon: <FiCode />, label: 'Web Development', color: 'from-blue-500 to-cyan-500', count: '4.2M jobs' },
  { icon: <FiPenTool />, label: 'Design & Creative', color: 'from-violet-500 to-purple-500', count: '2.1M jobs' },
  { icon: <FiTrendingUp />, label: 'Digital Marketing', color: 'from-emerald-500 to-teal-500', count: '1.8M jobs' },
  { icon: <FiLayout />, label: 'Mobile Apps', color: 'from-orange-500 to-amber-500', count: '980K jobs' },
];

const testimonials = [
  { name: 'Sarah M.', role: 'CEO, TechStartup', rating: 5, text: 'Found an incredible React developer within 24 hours. The quality of talent on Nexify is unmatched. Highly recommend!' },
  { name: 'James K.', role: 'Freelance Designer', rating: 5, text: 'Nexify transformed my career. I went from struggling to find clients to fully booked within 3 months.' },
  { name: 'Priya R.', role: 'E-commerce Owner', rating: 5, text: 'We built our entire platform through Nexify freelancers. Cost-effective, fast, and top-quality results.' },
];

const howItWorks = [
  { step: '01', title: 'Post a Project', desc: 'Describe your project and set a budget. It is free to post.', icon: <FiPenTool /> },
  { step: '02', title: 'Receive Bids', desc: 'Get competitive bids from skilled freelancers within minutes.', icon: <FiStar /> },
  { step: '03', title: 'Hire & Collaborate', desc: 'Review profiles, portfolios, and choose the best fit.', icon: <FiCheckCircle /> },
];

export default function LandingPage() {
  const [featuredProjects, setFeaturedProjects] = useState([]);

  useEffect(() => {
    API.get('/projects?limit=6&status=open')
      .then(r => setFeaturedProjects(r.data.projects || []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Navbar />
      <HeroSection />

      {/* Categories Section */}
      <section className="py-20 px-4 bg-[#0d1117]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-4">Browse by Category</h2>
            <p className="text-gray-400">Millions of jobs across every category. Find your perfect match.</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
              >
                <Link
                  to={`/projects?category=${encodeURIComponent(cat.label)}`}
                  className="block card hover:border-blue-500/40 text-center group"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center mx-auto mb-4 text-white text-xl group-hover:scale-110 transition-transform`}>
                    {cat.icon}
                  </div>
                  <div className="font-semibold text-white text-sm mb-1">{cat.label}</div>
                  <div className="text-gray-500 text-xs">{cat.count}</div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 bg-[#0a0e14]">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-4">How Nexify Works</h2>
            <p className="text-gray-400">Get your project done in three simple steps</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-2xl mb-5 mx-auto">
                  {item.icon}
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold">{i + 1}</span>
                </div>
                <h3 className="font-semibold text-white text-lg mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      {featuredProjects.length > 0 && (
        <section className="py-20 px-4 bg-[#0d1117]">
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="font-display font-bold text-3xl text-white mb-2">Featured Projects</h2>
                <p className="text-gray-400">Latest opportunities from top clients</p>
              </div>
              <Link to="/projects" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">
                View All <FiArrowRight />
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredProjects.map((project, i) => (
                <ProjectCard key={project.project_id} project={project} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="py-20 px-4 bg-[#0a0e14]">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-4">What People Say</h2>
            <p className="text-gray-400">Join millions of happy clients and freelancers</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => <FiStar key={j} className="text-yellow-400 fill-yellow-400 w-4 h-4" />)}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold">{t.name[0]}</div>
                  <div>
                    <div className="text-sm font-semibold text-white">{t.name}</div>
                    <div className="text-xs text-gray-500">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-2xl p-12 text-center"
            style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1a1a5e 50%, #312e81 100%)' }}
          >
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(99,102,241,0.4) 0%, transparent 70%)' }} />
            <div className="relative z-10">
              <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-4">Ready to get started?</h2>
              <p className="text-blue-200 mb-8 text-lg">Join 60 million+ users. Post your first project for free.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/signup?role=client" className="bg-white text-blue-900 font-bold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors">
                  Hire a Freelancer
                </Link>
                <Link to="/signup?role=freelancer" className="border border-white/40 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition-colors">
                  Start Freelancing
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
