import React from 'react';
import { motion } from 'framer-motion';

const categories = [
  { label: 'CA & Accounting', emoji: '📊' },
  { label: 'Recruitment', emoji: '🎯' },
  //{ label: 'Operations', emoji: '⚙️' },
  { label: 'Sales', emoji: '💼' },
  { label: 'HR', emoji: '👥' },
  { label: 'Finance', emoji: '💹' },
  { label: 'Students', emoji: '🎓' },
  //{ label: 'Developers', emoji: '⌨️' },
  //{ label: 'QA & Testing', emoji: '🔍' },
  { label: 'Legal', emoji: '⚖️' },
  { label: 'Banking', emoji: '🏦' },
  { label: 'Insurance', emoji: '🛡️' },
];

function TrustSection() {
  return (
    <section className="bg-dc-bg py-12 border-y border-dc-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center text-dc-muted text-sm mb-8"
        >
          Built for people who fill forms
        </motion.p>

        {/* Marquee keyframes */}
        <style>{`
          @keyframes marquee-scroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `}</style>

        {/* Scrolling badge row — infinite right-to-left marquee */}
        <div className="relative">
          {/* Left fade */}
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-dc-bg to-transparent z-10 pointer-events-none" />
          {/* Right fade */}
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-dc-bg to-transparent z-10 pointer-events-none" />

          <div className="overflow-hidden">
            <div
              className="flex gap-3 w-max"
              style={{ animation: 'marquee-scroll 20s linear infinite' }}
            >
              {/* Render twice for seamless infinite loop */}
              {[...categories, ...categories].map((cat, i) => (
                <motion.div
                  key={`${cat.label}-${i}`}
                  whileHover={{ scale: 1.05, borderColor: 'rgba(99,102,241,0.5)' }}
                  className="flex-shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-full border border-dc-border bg-dc-surface text-dc-muted text-sm whitespace-nowrap cursor-default transition-colors hover:text-dc-text"
                >
                  <span role="img" aria-label={cat.label}>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export { TrustSection };
