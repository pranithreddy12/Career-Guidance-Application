import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, LayoutDashboard, Map, BookOpen, User, Download, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/api/auth.api';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/roadmap', label: 'Roadmap', icon: Map },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/export', label: 'Export', icon: Download },
];

export default function Navbar() {
  const { user, refreshToken, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    try { await authApi.logout(refreshToken ?? ''); } catch {}
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-[#2D2D5E] border-x-0 border-t-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-wide gradient-text">CareerAssist</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  location.pathname === to
                    ? 'bg-[#6366F1]/20 text-[#6366F1]'
                    : 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>

          {/* Right: user + logout */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366F1] to-[#14B8A6] flex items-center justify-center text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-[#94A3B8]">{user.name.split(' ')[0]}</span>
              </div>
            )}
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-[#94A3B8] hover:text-red-400 transition-colors text-sm px-2 py-1 rounded-lg hover:bg-red-400/10">
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden text-[#94A3B8] hover:text-white" onClick={() => setOpen(!open)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden glass border-t border-[#2D2D5E] px-4 py-3 space-y-1"
        >
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                location.pathname === to ? 'bg-[#6366F1]/20 text-[#6366F1]' : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </Link>
          ))}
          <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2.5 text-red-400 text-sm font-medium rounded-lg hover:bg-red-400/10">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </motion.div>
      )}
    </nav>
  );
}
