import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, ShieldCheck, LogOut } from 'lucide-react';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsOpen(false);
    navigate('/');
  };

  const isHome = location.pathname === '/';

  const handleNavClick = (id: string) => {
    setIsOpen(false);
    if (!isHome) {
      navigate('/');
      // Delay scrolling slightly to allow navigation to complete
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const element = document.getElementById(id);
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-slate-950/75 backdrop-blur-md border-b border-slate-800/50 py-4'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-2xl tracking-tight text-white hover:opacity-90 transition-opacity"
        >
          <span className="bg-gradient-to-r from-violet-500 via-pink-500 to-sky-400 bg-clip-text text-transparent">
            SheConnect
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <button
            onClick={() => handleNavClick('about')}
            className="text-slate-300 hover:text-white transition-colors cursor-pointer text-sm font-medium"
          >
            About
          </button>
          <button
            onClick={() => handleNavClick('why-join')}
            className="text-slate-300 hover:text-white transition-colors cursor-pointer text-sm font-medium"
          >
            Why Join
          </button>
          <button
            onClick={() => handleNavClick('stories')}
            className="text-slate-300 hover:text-white transition-colors cursor-pointer text-sm font-medium"
          >
            Success Stories
          </button>
          <button
            onClick={() => handleNavClick('contact')}
            className="text-slate-300 hover:text-white transition-colors cursor-pointer text-sm font-medium"
          >
            Contact
          </button>

          {token ? (
            <div className="flex items-center gap-4">
              <Link
                to="/admin/dashboard"
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-violet-600/20 border border-violet-500/30 text-violet-300 hover:bg-violet-600/30 transition-all text-sm font-medium"
              >
                <ShieldCheck size={16} />
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 transition-colors text-sm font-medium cursor-pointer"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/admin/login"
              className="group flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-medium text-sm transition-all hover:scale-[1.02] shadow-lg shadow-violet-950/20 border border-violet-500/20"
            >
              Admin Portal
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-slate-300 hover:text-white transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-slate-950/95 border-b border-slate-800 backdrop-blur-lg flex flex-col py-6 px-6 gap-6 shadow-2xl transition-all duration-300">
          <button
            onClick={() => handleNavClick('about')}
            className="text-left text-slate-300 hover:text-white transition-colors py-2 border-b border-slate-900 cursor-pointer"
          >
            About
          </button>
          <button
            onClick={() => handleNavClick('why-join')}
            className="text-left text-slate-300 hover:text-white transition-colors py-2 border-b border-slate-900 cursor-pointer"
          >
            Why Join
          </button>
          <button
            onClick={() => handleNavClick('stories')}
            className="text-left text-slate-300 hover:text-white transition-colors py-2 border-b border-slate-900 cursor-pointer"
          >
            Success Stories
          </button>
          <button
            onClick={() => handleNavClick('contact')}
            className="text-left text-slate-300 hover:text-white transition-colors py-2 border-b border-slate-900 cursor-pointer"
          >
            Contact
          </button>

          {token ? (
            <div className="flex flex-col gap-3 pt-2">
              <Link
                to="/admin/dashboard"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-violet-600/20 border border-violet-500/30 text-violet-300 hover:bg-violet-600/30 transition-all font-medium text-sm"
              >
                <ShieldCheck size={18} />
                Admin Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-400 hover:text-white transition-colors font-medium text-sm cursor-pointer"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/admin/login"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-violet-600 to-pink-600 text-white font-medium text-sm hover:from-violet-500 hover:to-pink-500 transition-all shadow-lg"
            >
              Admin Portal
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
