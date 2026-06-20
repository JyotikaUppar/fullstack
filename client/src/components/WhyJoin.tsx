import React from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, HeartHandshake, Briefcase, MessagesSquare, ArrowUpRight } from 'lucide-react';

interface CardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  tag: string;
  delay: number;
}

const JoinCard: React.FC<CardProps> = ({ title, description, icon, tag, delay }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay }}
      className="bg-glass-card border border-slate-800 hover:border-pink-500/40 rounded-2xl p-8 flex flex-col justify-between items-start text-left relative group overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-pink-500/5"
    >
      {/* Decorative accent top line */}
      <div className="absolute top-0 left-0 w-0 h-1 bg-gradient-to-r from-violet-500 to-pink-500 group-hover:w-full transition-all duration-500"></div>

      <div>
        <div className="flex items-center justify-between w-full mb-6">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-pink-400 group-hover:text-white group-hover:bg-gradient-to-tr group-hover:from-violet-600 group-hover:to-pink-600 transition-all duration-300">
            {icon}
          </div>
          <span className="text-[10px] font-semibold tracking-widest text-slate-500 uppercase bg-slate-950 px-2.5 py-1 rounded-full border border-slate-900">
            {tag}
          </span>
        </div>

        <h4 className="text-xl font-bold text-white mb-3 group-hover:text-pink-400 transition-colors">
          {title}
        </h4>
        <p className="text-slate-400 text-sm leading-relaxed mb-6">
          {description}
        </p>
      </div>

      <button
        onClick={() => {
          const contact = document.getElementById('contact');
          if (contact) contact.scrollIntoView({ behavior: 'smooth' });
        }}
        className="flex items-center gap-1 text-xs font-semibold text-violet-400 group-hover:text-white transition-colors cursor-pointer group-hover:gap-1.5"
      >
        Inquire Now
        <ArrowUpRight size={14} className="opacity-60 group-hover:opacity-100" />
      </button>
    </motion.div>
  );
};

const WhyJoin: React.FC = () => {
  return (
    <section id="why-join" className="py-24 relative overflow-hidden bg-slate-950/40 border-y border-slate-900/50">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-semibold text-violet-500 uppercase tracking-widest mb-3">
            Opportunities
          </h2>
          <h3 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            How You Can Engage With Us
          </h3>
          <div className="w-16 h-1 bg-gradient-to-r from-violet-500 to-pink-500 mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Opportunities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <JoinCard
            title="Volunteer Opportunities"
            tag="Volunteer"
            description="Give back to the community by supporting event coordination, bootcamps, workshops, and marketing campaigns to amplify women in tech."
            icon={<HelpCircle size={22} />}
            delay={0.1}
          />
          <JoinCard
            title="Mentorship Programs"
            tag="Mentor"
            description="Connect one-on-one with seasoned corporate leaders and tech practitioners. Get personalized career roadmaps and resume critiques."
            icon={<HeartHandshake size={22} />}
            delay={0.2}
          />
          <JoinCard
            title="Internship Access"
            tag="Intern"
            description="Gain direct entrance into partnered tech startups and multinational enterprises. Work on production-level projects that matter."
            icon={<Briefcase size={22} />}
            delay={0.3}
          />
          <JoinCard
            title="Community Support"
            tag="Support"
            description="Find study circles, safe discussion environments, career guidance panels, and coding peers who celebrate your progress."
            icon={<MessagesSquare size={22} />}
            delay={0.4}
          />
        </div>

      </div>
    </section>
  );
};

export default WhyJoin;
