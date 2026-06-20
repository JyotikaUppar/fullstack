import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Target, Eye, Users, GraduationCap, Award } from 'lucide-react';

interface StatItemProps {
  value: number;
  suffix: string;
  label: string;
  icon: React.ReactNode;
}

const StatCounter: React.FC<StatItemProps> = ({ value, suffix, label, icon }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const duration = 1800; // 1.8 seconds duration
    const end = value;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      
      // Easing function (easeOutQuad)
      const easeProgress = progress * (2 - progress);
      const currentCount = Math.floor(easeProgress * (end - start) + start);
      
      setCount(currentCount);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(animate);
  }, [isInView, value]);

  return (
    <div
      ref={ref}
      className="bg-glass-card rounded-2xl p-6 flex flex-col items-center text-center relative overflow-hidden group hover:scale-[1.03] transition-all duration-300 border border-slate-800/50"
    >
      {/* Decorative background pulse */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-pink-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-violet-600 to-pink-600 flex items-center justify-center text-white mb-4 relative z-10 shadow-lg shadow-violet-950/20">
        {icon}
      </div>

      <span className="text-4xl font-extrabold text-white tracking-tight mb-2 relative z-10 font-mono">
        {count}
        <span className="text-pink-500 font-sans">{suffix}</span>
      </span>

      <span className="text-slate-400 text-sm font-medium relative z-10">
        {label}
      </span>
    </div>
  );
};

const About: React.FC = () => {
  return (
    <section id="about" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-semibold text-pink-500 uppercase tracking-widest mb-3">
            Who We Are
          </h2>
          <h3 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Empowering Women to Lead & Excel
          </h3>
          <div className="w-16 h-1 bg-gradient-to-r from-violet-500 to-pink-500 mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Mission & Vision Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          {/* Mission Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-glass rounded-3xl p-8 relative overflow-hidden border border-slate-800/60 flex flex-col items-start text-left"
          >
            <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mb-6">
              <Target size={24} />
            </div>
            <h4 className="text-2xl font-bold text-white mb-4">Our Mission</h4>
            <p className="text-slate-300 leading-relaxed">
              To create an inclusive, supportive ecosystem that connects, inspires, and equips women with the digital, technical, and leadership skills required to shape the future of global industries.
            </p>
          </motion.div>

          {/* Vision Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-glass rounded-3xl p-8 relative overflow-hidden border border-slate-800/60 flex flex-col items-start text-left"
          >
            <div className="w-12 h-12 rounded-xl bg-pink-600/10 border border-pink-500/20 text-pink-400 flex items-center justify-center mb-6">
              <Eye size={24} />
            </div>
            <h4 className="text-2xl font-bold text-white mb-4">Our Vision</h4>
            <p className="text-slate-300 leading-relaxed">
              We envision a world where women are equally represented at every level of technological innovation and executive leadership, driving impactful solutions and leading businesses globally.
            </p>
          </motion.div>
        </div>

        {/* Impact Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCounter
            value={5000}
            suffix="+"
            label="Women Empowered"
            icon={<Users size={22} />}
          />
          <StatCounter
            value={120}
            suffix="+"
            label="Mentorship Circles"
            icon={<GraduationCap size={22} />}
          />
          <StatCounter
            value={250}
            suffix="+"
            label="Internships Facilitated"
            icon={<Award size={22} />}
          />
          <StatCounter
            value={15}
            suffix="M"
            label="Community Reach"
            icon={<Target size={22} />}
          />
        </div>

      </div>
    </section>
  );
};

export default About;
