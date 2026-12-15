import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  X,
} from 'lucide-react';
import { useApp } from '../../context/useApp';

export const Navbar: React.FC = () => {
  const { user, logout, unreadMessagesCount } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleHowItWorks = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById('how-it-works');
      el?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#how-it-works');
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? 'text-[#3157D5] font-semibold'
        : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-lg border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 shrink-0 group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3157D5] to-cyan-500 flex items-center justify-center shadow-md shadow-[#3157D5]/25 group-hover:scale-105 transition-transform">
            <MapPin className="w-5 h-5 text-white" strokeWidth={2.4} />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
              Near<span className="text-[#3157D5]">Serve</span>
            </span>
            <span className="text-[10px] font-medium text-slate-400 tracking-wide">
              LOCAL PROS
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/explore" className={navLinkClass}>
            Explore Services
          </NavLink>
          <NavLink to="/map" className={navLinkClass}>
            Map Search
          </NavLink>
          <a
            href="/#how-it-works"
            onClick={handleHowItWorks}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            How It Works
          </a>
          <NavLink to="/become-provider" className={navLinkClass}>
            Become a Provider
          </NavLink>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/messages"
            className="relative p-2 rounded-xl text-slate-600 hover:text-[#3157D5] hover:bg-indigo-50/70 transition-colors"
            title="Messages"
          >
            <MessageSquare className="w-5 h-5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-cyan-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadMessagesCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <Link
                to="/dashboard"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100/80 hover:bg-indigo-50 text-slate-800 hover:text-[#3157D5] transition-colors"
              >
                <span className="w-7 h-7 rounded-lg bg-[#3157D5] text-white text-xs font-bold flex items-center justify-center">
                  {user.avatarInitials}
                </span>
                <span className="text-sm font-semibold max-w-[120px] truncate">
                  {user.fullName.split(' ')[0]}
                </span>
                <LayoutDashboard className="w-4 h-4 opacity-70" />
              </Link>
              <button
                type="button"
                onClick={logout}
                title="Sign Out"
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-[#3157D5] hover:bg-slate-100 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#3157D5] hover:bg-[#2545B5] shadow-sm shadow-[#3157D5]/25 transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            to="/messages"
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            aria-label="Messages"
          >
            <MessageSquare className="w-5 h-5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-500" />
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-slate-200 bg-white overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-1.5">
              <NavLink
                to="/"
                end
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-indigo-50 text-[#3157D5] font-semibold' : 'text-slate-700'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/explore"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-indigo-50 text-[#3157D5] font-semibold' : 'text-slate-700'
                  }`
                }
              >
                Explore Services
              </NavLink>
              <NavLink
                to="/map"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-indigo-50 text-[#3157D5] font-semibold' : 'text-slate-700'
                  }`
                }
              >
                Near Me Map
              </NavLink>
              <a
                href="/#how-it-works"
                onClick={handleHowItWorks}
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700"
              >
                How It Works
              </a>
              <NavLink
                to="/become-provider"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-indigo-50 text-[#3157D5] font-semibold' : 'text-slate-700'
                  }`
                }
              >
                Become a Provider
              </NavLink>
              <NavLink
                to="/messages"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between ${
                    isActive ? 'bg-indigo-50 text-[#3157D5] font-semibold' : 'text-slate-700'
                  }`
                }
              >
                <span>Messages</span>
                {unreadMessagesCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500 text-white text-xs font-bold">
                    {unreadMessagesCount}
                  </span>
                )}
              </NavLink>

              <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="w-full px-4 py-2.5 rounded-xl bg-indigo-50 text-[#3157D5] text-sm font-semibold text-center"
                    >
                      Dashboard ({user.fullName.split(' ')[0]})
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-rose-600 text-sm font-semibold"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold text-center"
                    >
                      Login
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="px-4 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold text-center"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
