import React from 'react';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

interface Story {
  name: string;
  role: string;
  story: string;
  program: string;
  color: string;
}

const stories: Story[] = [
  {
    name: 'Sarah Jenkins',
    role: 'Frontend Engineer at Stripe',
    story: 'Pivoting from sales to software development felt impossible. Through She Can Foundation, I connected with a mentor who mapped out my learning, helped me build a portfolio, and ultimately recommended me for my first engineering internship.',
    program: 'Mentorship Alumni',
    color: 'from-violet-500/20 to-pink-500/10',
  },
  {
    name: 'Dr. Priya Patel',
    role: 'Product Lead at Google',
    story: 'Having a community of women facing similar leadership challenges gave me the confidence to apply for executive roles. The community support circles helped me practice salary negotiations and strategy presenting.',
    program: 'Community Support Alumni',
    color: 'from-pink-500/20 to-sky-500/10',
  },
  {
    name: 'Amina Al-Jamil',
    role: 'Data Analyst at Accenture',
    story: 'I joined She Can Foundation as an intern to work on data reporting. Under senior oversight, I gained database experience that helped me land a full-time offer shortly after graduation. It was the launchpad I needed.',
    program: 'Internship Alumni',
    color: 'from-sky-500/20 to-violet-500/10',
  },
];

const SuccessStories: React.FC = () => {
  return (
    <section id="stories" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-semibold text-pink-500 uppercase tracking-widest mb-3">
            Impact Stories
          </h2>
          <h3 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Empowered Women, Real Results
          </h3>
          <div className="w-16 h-1 bg-gradient-to-r from-violet-500 to-pink-500 mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Stories Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {stories.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              className={`bg-glass rounded-3xl p-8 relative flex flex-col justify-between items-start text-left border border-slate-800/80 group hover:border-violet-500/40 hover:scale-[1.01] transition-all duration-300`}
            >
              <div>
                {/* Quote Icon */}
                <div className="text-slate-700 group-hover:text-pink-500/30 transition-colors mb-6">
                  <Quote size={40} className="fill-current" />
                </div>

                <p className="text-slate-300 italic text-sm leading-relaxed mb-8">
                  "{item.story}"
                </p>
              </div>

              <div className="w-full flex items-center justify-between border-t border-slate-800/80 pt-6">
                <div>
                  <h4 className="text-white font-bold text-base">{item.name}</h4>
                  <p className="text-slate-400 text-xs mt-0.5">{item.role}</p>
                </div>
                
                <span className="text-[10px] font-semibold tracking-wider text-slate-300 uppercase bg-slate-900 border border-slate-800/80 px-3 py-1 rounded-full">
                  {item.program}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default SuccessStories;
