import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const stats = [
  { value: '50K+', label: 'Forms Filled', description: 'Across the web, every month' },
  { value: '120×', label: 'Faster Filling', description: 'Compared to manual entry' },
  { value: '1,000+', label: 'Websites Supported', description: 'Any form, any site' },
  { value: '5 min', label: 'Time to Setup', description: 'Profile saved once, used forever' },
];

function StatsStrip() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section className="bg-dc-surface border-y border-dc-border py-16" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center space-y-2 group"
            >
              <div
                className="text-4xl font-black text-dc-text group-hover:text-dc-accent transition-colors duration-300"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {stat.value}
              </div>
              <div className="text-dc-text font-semibold text-sm">{stat.label}</div>
              <div className="text-dc-faint text-xs">{stat.description}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export { StatsStrip };
