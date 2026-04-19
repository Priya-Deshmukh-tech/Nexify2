import { Link } from 'react-router-dom';
import { FiTwitter, FiFacebook, FiLinkedin, FiInstagram, FiGithub } from 'react-icons/fi';

const footerLinks = {
  'For Clients': [
    { label: 'How to Hire', to: '#' },
    { label: 'Talent Marketplace', to: '/projects' },
    { label: 'Project Catalog', to: '/projects' },
    { label: 'Enterprise Solutions', to: '#' },
    { label: 'Post a Job', to: '/post-project' },
  ],
  'For Freelancers': [
    { label: 'How to Find Work', to: '/projects' },
    { label: 'Direct Contracts', to: '#' },
    { label: 'Find Freelance Jobs', to: '/projects' },
    { label: 'Freelancer Plus', to: '#' },
    { label: 'Community Forum', to: '#' },
  ],
  'Resources': [
    { label: 'Help & Support', to: '#' },
    { label: 'Success Stories', to: '#' },
    { label: 'Blog', to: '#' },
    { label: 'Community', to: '#' },
    { label: 'Affiliate Program', to: '#' },
  ],
  'Company': [
    { label: 'About Nexify', to: '#' },
    { label: 'Leadership', to: '#' },
    { label: 'Investor Relations', to: '#' },
    { label: 'Careers', to: '#' },
    { label: 'Contact Us', to: '#' },
  ],
};

const socials = [
  { icon: <FiTwitter />, href: '#', label: 'Twitter' },
  { icon: <FiFacebook />, href: '#', label: 'Facebook' },
  { icon: <FiLinkedin />, href: '#', label: 'LinkedIn' },
  { icon: <FiInstagram />, href: '#', label: 'Instagram' },
  { icon: <FiGithub />, href: '#', label: 'GitHub' },
];

export default function Footer() {
  return (
    <footer className="bg-[#0a0e14] border-t border-[#21262d]">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold text-white text-sm">N</div>
              <span className="font-display font-bold text-xl text-white">Nexify</span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              The world's work marketplace. Connecting clients with top freelancers globally.
            </p>
            <div className="flex gap-3">
              {socials.map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-lg bg-[#161b22] border border-[#30363d] flex items-center justify-center text-gray-400 hover:text-blue-400 hover:border-blue-500/50 transition-all text-sm"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h3 className="font-semibold text-white text-sm mb-4">{section}</h3>
              <ul className="space-y-2.5">
                {links.map((link, i) => (
                  <li key={i}>
                    <Link to={link.to} className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Bar */}
      <div className="border-t border-[#21262d] bg-[#080c10]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap gap-8">
            {[
              { value: '60M+', label: 'Registered Users' },
              { value: '22M+', label: 'Jobs Completed' },
              { value: '190+', label: 'Countries' },
              { value: '$2.5B+', label: 'Paid to Freelancers' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="font-display font-bold text-blue-400 text-lg">{s.value}</div>
                <div className="text-gray-600 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#21262d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap justify-between items-center gap-3">
          <p className="text-gray-600 text-xs">© {new Date().getFullYear()} Nexify Inc. All rights reserved.</p>
          <div className="flex gap-4">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Accessibility'].map((t, i) => (
              <a key={i} href="#" className="text-gray-600 hover:text-gray-400 text-xs transition-colors">{t}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
