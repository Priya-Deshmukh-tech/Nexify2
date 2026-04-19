import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import ProjectCard from '../components/Common/ProjectCard';
import API from '../utils/api';
import { FiSearch, FiChevronLeft, FiChevronRight, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

// FIX: status defaults to 'All' so ALL projects show, not just 'open'
const categories = ['All', 'Web Development', 'Mobile Development', 'Design', 'AI/ML', 'Content & SEO', 'DevOps'];
const statuses = ['All', 'open', 'in_progress', 'completed'];

export default function ProjectsPage() {
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [status, setStatus] = useState('All'); // FIX: was 'open' — now shows all
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadProjects();
  }, [category, status, page]);

  const loadProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (category !== 'All') params.set('category', category);
      if (status !== 'All') params.set('status', status);
      if (search) params.set('search', search);

      const { data } = await API.get(`/projects?${params}`);
      setProjects(data.projects || []);
      setPagination(data.pagination || {});
    } catch (err) {
      setError('Could not load projects. Is the backend server running on port 5000?');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadProjects();
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Navbar />
      <div className="pt-20">
        {/* Header */}
        <div className="bg-[#0a0e14] border-b border-[#21262d] py-10 px-4">
          <div className="max-w-6xl mx-auto">
            <h1 className="font-display font-bold text-3xl text-white mb-2">Browse Projects</h1>
            <p className="text-gray-400 mb-6">
              {pagination.total ? `${pagination.total} projects available` : 'Find your next freelance opportunity'}
            </p>
            <form onSubmit={handleSearch} className="flex gap-3 max-w-2xl">
              <div className="flex-1 relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search projects by title or description..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="input pl-10 text-sm"
                />
              </div>
              <button type="submit" className="btn-primary text-sm py-2.5">Search</button>
            </form>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Filters */}
          <div className="flex flex-wrap gap-6 mb-8">
            <div>
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Category</p>
              <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => { setCategory(cat); setPage(1); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      category === cat
                        ? 'bg-blue-600 text-white'
                        : 'bg-[#161b22] border border-[#30363d] text-gray-400 hover:border-blue-500/40 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Status</p>
              <div className="flex gap-2">
                {statuses.map(s => (
                  <button
                    key={s}
                    onClick={() => { setStatus(s); setPage(1); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                      status === s
                        ? 'bg-blue-600 text-white'
                        : 'bg-[#161b22] border border-[#30363d] text-gray-400 hover:border-blue-500/40 hover:text-white'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
              <FiAlertCircle className="text-red-400 w-5 h-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-red-400 font-medium text-sm">{error}</p>
                <button onClick={loadProjects} className="flex items-center gap-1.5 text-red-300 text-xs mt-2 hover:text-red-200 transition-colors">
                  <FiRefreshCw className="w-3.5 h-3.5" /> Retry
                </button>
              </div>
            </div>
          )}

          {/* Results Count */}
          {!loading && !error && (
            <p className="text-gray-500 text-sm mb-5">
              {pagination.total || 0} project{pagination.total !== 1 ? 's' : ''} found
            </p>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1,2,3,4,5,6].map(i => <div key={i} className="card skeleton h-52 rounded-xl" />)}
            </div>
          ) : projects.length === 0 && !error ? (
            <div className="text-center py-20">
              <FiSearch className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 mb-2 font-medium">No projects found</p>
              <p className="text-gray-600 text-sm mb-4">Try changing your filters or search terms</p>
              <button onClick={() => { setCategory('All'); setStatus('All'); setSearch(''); setPage(1); }} className="btn-secondary text-sm py-2">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {projects.map((project, i) => (
                <ProjectCard key={project.project_id} project={project} index={i} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-10">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg bg-[#161b22] border border-[#30363d] text-gray-400 disabled:opacity-40 hover:border-blue-500/40 hover:text-white transition-all"
              >
                <FiChevronLeft className="w-4 h-4" />
              </button>
              {[...Array(Math.min(pagination.pages, 7))].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                    page === i + 1 ? 'bg-blue-600 text-white' : 'bg-[#161b22] border border-[#30363d] text-gray-400 hover:border-blue-500/40'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                disabled={page === pagination.pages}
                className="p-2 rounded-lg bg-[#161b22] border border-[#30363d] text-gray-400 disabled:opacity-40 hover:border-blue-500/40 hover:text-white transition-all"
              >
                <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
