import React from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { CITIES, SERVICE_CATEGORIES } from '../../data/mockData';
import { useApp } from '../../context/useApp';

const SOCIAL_LINKS = [
  {
    label: 'X / Twitter',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  {
    label: 'Instagram',
    path: 'M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm10 2c1.65 0 3 1.35 3 3v10c0 1.65-1.35 3-3 3H7c-1.65 0-3-1.35-3-3V7c0-1.65 1.35-3 3-3h10zm-5 3.5A4.5 4.5 0 1 0 16.5 12 4.5 4.5 0 0 0 12 7.5zm0 2A2.5 2.5 0 1 1 9.5 12 2.5 2.5 0 0 1 12 9.5zm4.75-3.25a1 1 0 1 0 1 1 1 1 0 0 0-1-1z',
  },
  {
    label: 'LinkedIn',
    path: 'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
  },
  {
    label: 'Facebook',
    path: 'M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z',
  },
];

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  const { showToast } = useApp();

  const handleSocialClick = (label: string) => {
    showToast({
      title: `NearServe on ${label}`,
      description: 'Social profile preview (frontend demo link).',
      type: 'info',
    });
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3157D5] to-cyan-500 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" strokeWidth={2.4} />
              </div>
              <span className="font-display text-xl font-extrabold text-white tracking-tight">
                Near<span className="text-cyan-400">Serve</span>
              </span>
            </Link>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Connecting households with background-verified electricians, plumbers, tutors,
              cleaners, and repair specialists across India.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => (
                <button
                  key={social.label}
                  type="button"
                  onClick={() => handleSocialClick(social.label)}
                  aria-label={`NearServe on ${social.label}`}
                  title={`NearServe on ${social.label}`}
                  className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-[#3157D5] hover:bg-[#3157D5] transition-all cursor-pointer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-4 h-4"
                    aria-hidden="true"
                  >
                    <path d={social.path} />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Popular Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICE_CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.name}>
                  <Link
                    to={`/explore?category=${encodeURIComponent(cat.name)}`}
                    className="text-slate-400 hover:text-cyan-400 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Cities & Links */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Service Cities
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CITIES.map((city) => (
                <li key={city}>
                  <Link
                    to={`/explore?location=${encodeURIComponent(city)}`}
                    className="text-slate-400 hover:text-cyan-400 transition-colors"
                  >
                    Pros in {city}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/map"
                  className="text-slate-400 hover:text-cyan-400 transition-colors"
                >
                  Interactive Map Search
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform & Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/become-provider"
                  className="text-slate-400 hover:text-cyan-400 transition-colors"
                >
                  Become a Provider
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="text-slate-400 hover:text-cyan-400 transition-colors"
                >
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/messages"
                  className="text-slate-400 hover:text-cyan-400 transition-colors"
                >
                  Messages
                </Link>
              </li>
              <li className="pt-2 flex items-center gap-2 text-slate-400">
                <Phone className="w-4 h-4 text-cyan-400" />
                <span>+91 44 4812 9000</span>
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Mail className="w-4 h-4 text-cyan-400" />
                <span>support@nearserve.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-7 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {CURRENT_YEAR} NearServe Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>Frontend Marketplace Demo</span>
            <span>•</span>
            <span>INR (₹) Transparent Pricing</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
