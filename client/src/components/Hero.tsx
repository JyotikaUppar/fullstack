import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

const Hero: React.FC = () => {
  const scrollToContact = () => {
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-24 pb-16 overflow-hidden">
      {/* Background glow blobs */}
      <div className="bg-mesh mesh-purple"></div>
      <div className="bg-mesh mesh-pink"></div>
      <div className="bg-mesh mesh-blue"></div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 w-full">
        {/* Left Content */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold uppercase tracking-wider mb-6"
          >
            <Sparkles size={14} className="text-pink-400 animate-pulse" />
            Empowering the Next Generation
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight mb-6"
          >
            She Can Foundation{' '}
            <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-sky-400 bg-clip-text text-transparent block">
              SheConnect
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-slate-400 text-lg sm:text-xl font-normal leading-relaxed max-w-xl mb-8"
          >
            Bridging the gap for women in tech and leadership. Access mentoring, internships, volunteering networks, and community support designed to propel your career.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <button
              onClick={scrollToContact}
              className="group flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-semibold transition-all hover:scale-[1.03] shadow-lg shadow-violet-950/30 cursor-pointer border border-violet-500/30"
            >
              Get Started Now
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => {
                const about = document.getElementById('about');
                if (about) about.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-slate-900/60 hover:bg-slate-900/90 text-slate-300 hover:text-white border border-slate-800 transition-all font-semibold cursor-pointer"
            >
              Learn Our Mission
            </button>
          </motion.div>
        </div>

        {/* Right Animated SVG Connection mesh */}
        <div className="lg:col-span-5 flex justify-center items-center relative select-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative w-full max-w-[450px] aspect-square flex items-center justify-center"
          >
            {/* Ambient behind illustration */}
            <div className="absolute inset-0 bg-gradient-to-tr from-violet-600/10 to-pink-600/10 rounded-full blur-2xl"></div>

            {/* Glowing nodes animated illustration */}
            <svg
              viewBox="0 0 400 400"
              className="w-full h-full text-slate-700/40 relative z-10"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Connected Lines */}
              <motion.line
                x1="200" y1="60" x2="320" y2="150"
                stroke="url(#grad1)" strokeWidth="2.5" strokeDasharray="4 4"
                animate={{ strokeDashoffset: [0, -20] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              />
              <motion.line
                x1="320" y1="150" x2="280" y2="300"
                stroke="url(#grad2)" strokeWidth="2.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, delay: 0.5 }}
              />
              <motion.line
                x1="280" y1="300" x2="120" y2="300"
                stroke="url(#grad3)" strokeWidth="2.5" strokeDasharray="3 3"
                animate={{ strokeDashoffset: [0, 20] }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
              />
              <motion.line
                x1="120" y1="300" x2="80" y2="150"
                stroke="url(#grad1)" strokeWidth="2.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, delay: 0.8 }}
              />
              <motion.line
                x1="80" y1="150" x2="200" y2="60"
                stroke="url(#grad2)" strokeWidth="2.5"
              />
              {/* Inner core connections */}
              <motion.line
                x1="200" y1="60" x2="200" y2="200"
                stroke="url(#grad1)" strokeWidth="1.5"
                animate={{ opacity: [0.3, 0.9, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              <motion.line
                x1="80" y1="150" x2="200" y2="200"
                stroke="url(#grad3)" strokeWidth="1.5"
              />
              <motion.line
                x1="320" y1="150" x2="200" y2="200"
                stroke="url(#grad2)" strokeWidth="1.5"
              />
              <motion.line
                x1="120" y1="300" x2="200" y2="200"
                stroke="url(#grad1)" strokeWidth="1.5"
              />
              <motion.line
                x1="280" y1="300" x2="200" y2="200"
                stroke="url(#grad3)" strokeWidth="1.5"
              />

              {/* Floating Node Elements */}
              <motion.g
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                {/* Node 1 - Top Center */}
                <circle cx="200" cy="60" r="14" fill="#7C3AED" fillOpacity="0.25" stroke="#7C3AED" strokeWidth="2" />
                <circle cx="200" cy="60" r="6" fill="#F8FAFC" />
              </motion.g>

              <motion.g
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              >
                {/* Node 2 - Mid Right */}
                <circle cx="320" cy="150" r="16" fill="#EC4899" fillOpacity="0.25" stroke="#EC4899" strokeWidth="2" />
                <circle cx="320" cy="150" r="7" fill="#F8FAFC" />
              </motion.g>

              <motion.g
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              >
                {/* Node 3 - Bottom Right */}
                <circle cx="280" cy="300" r="14" fill="#38BDF8" fillOpacity="0.25" stroke="#38BDF8" strokeWidth="2" />
                <circle cx="280" cy="300" r="6" fill="#F8FAFC" />
              </motion.g>

              <motion.g
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
              >
                {/* Node 4 - Bottom Left */}
                <circle cx="120" cy="300" r="18" fill="#7C3AED" fillOpacity="0.25" stroke="#7C3AED" strokeWidth="2" />
                <circle cx="120" cy="300" r="8" fill="#F8FAFC" />
              </motion.g>

              <motion.g
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              >
                {/* Node 5 - Mid Left */}
                <circle cx="80" cy="150" r="15" fill="#EC4899" fillOpacity="0.25" stroke="#EC4899" strokeWidth="2" />
                <circle cx="80" cy="150" r="6" fill="#F8FAFC" />
              </motion.g>

              <motion.g
                animate={{ scale: [0.95, 1.05, 0.95] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                {/* Core Node - Center Connection */}
                <circle cx="200" cy="200" r="24" fill="#F8FAFC" fillOpacity="0.05" stroke="#F8FAFC" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx="200" cy="200" r="10" fill="#F8FAFC" />
              </motion.g>

              {/* Gradients */}
              <defs>
                <linearGradient id="grad1" x1="200" y1="60" x2="320" y2="150" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7C3AED" />
                  <stop offset="1" stopColor="#EC4899" />
                </linearGradient>
                <linearGradient id="grad2" x1="320" y1="150" x2="280" y2="300" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#EC4899" />
                  <stop offset="1" stopColor="#38BDF8" />
                </linearGradient>
                <linearGradient id="grad3" x1="280" y1="300" x2="120" y2="300" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#38BDF8" />
                  <stop offset="1" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
