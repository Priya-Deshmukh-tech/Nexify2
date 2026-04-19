import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiClock, FiDollarSign, FiUsers, FiTag } from 'react-icons/fi';

const StatusBadge = ({ status }) => {
  const map = {
    open: 'badge-open',
    in_progress: 'badge-progress',
    completed: 'badge-completed',
    cancelled: 'badge-cancelled'
  };
  const labels = { open: 'Open', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };
  return <span className={map[status] || 'badge-open'}>{labels[status] || status}</span>;
};

export default function ProjectCard({ project, index = 0 }) {
  const bidsRemaining = project.bids_remaining ?? (project.max_bids - (project.bid_count || 0));
  const deadline = project.deadline ? new Date(project.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Flexible';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ y: -3, borderColor: 'rgba(59,130,246,0.4)' }}
      className="card hover:glow-blue cursor-pointer group"
    >
      <Link to={`/projects/${project.project_id}`}>
        <div className="flex justify-between items-start mb-3">
          <StatusBadge status={project.status} />
          {project.category && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <FiTag className="w-3 h-3" /> {project.category}
            </span>
          )}
        </div>

        <h3 className="font-semibold text-white text-base mb-2 group-hover:text-blue-400 transition-colors line-clamp-2">
          {project.title}
        </h3>

        <p className="text-gray-500 text-sm mb-4 line-clamp-2">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex items-center gap-1.5 text-green-400 text-sm">
            <FiDollarSign className="w-4 h-4" />
            <span className="font-medium">${Number(project.budget_min).toLocaleString()} – ${Number(project.budget_max).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500 text-sm">
            <FiClock className="w-4 h-4" />
            <span>{deadline}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#30363d]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
              {project.client_name?.[0]?.toUpperCase() || 'C'}
            </div>
            <span className="text-gray-400 text-xs">{project.client_name || 'Client'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FiUsers className="w-4 h-4 text-gray-500" />
            <span className={`text-xs font-medium ${bidsRemaining <= 2 ? 'text-orange-400' : bidsRemaining === 0 ? 'text-red-400' : 'text-gray-400'}`}>
              {bidsRemaining > 0 ? `${bidsRemaining} bid${bidsRemaining !== 1 ? 's' : ''} remaining` : 'Bids full'}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
