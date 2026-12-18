import React from 'react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Zap, Shield, Lock, Map, Clock, TrendingUp } from 'lucide-react';

const features = [
  {
    id: 'fast',
    icon: Zap,
    title: '120x Faster',
    description: 'What took 30 minutes now takes few seconds. Expletify maps fields and fills instantly.',
    size: 'lg', // col-span-2
  },
  {
    id: 'private',
    icon: Shield,
    title: 'Private by Design',
    description: 'Processed over secure, encrypted connections',
    size: 'md', // col-span-1
  },
  {
    id: 'security',
    icon: Lock,
    title: 'Bank-Grade Security',
    description: 'End-to-end encryption protects every document you upload.',
    size: 'md', // col-span-1
  },
  {
    id: 'mapping',
    icon: Map,
    title: 'Intelligent Field Mapping',
    description: 'Our engine recognizes and maps form fields.',
    size: 'md', // col-span-1
  },
  {
    id: 'save-hours',
    icon: Clock,
    title: 'Save Hours Weekly',
    description: 'Let your paperwork be handled by Expletify.',
    size: 'md', // col-span-1
  },
  {
    id: 'productivity',
    icon: TrendingUp,
    title: 'Boost Productivity',
    description: 'Users that switch to Expletify complete 3x more form submissions per day.',
    size: 'lg', // col-span-2
  },
];

function FeatureCard({ feature, inView, index }: { feature: typeof features[0]; inView: boolean; index: number }) {
  const Icon = feature.icon;

  // lg = spans 2 cols on desktop, md = spans 1 col on desktop
  const sizeClass = feature.size === 'lg' ? 'md:col-span-2 lg:col-span-2' : 'md:col-span-1 lg:col-span-1';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`${sizeClass} flex flex-col bg-dc-surface border border-dc-border rounded-2xl p-6 sm:p-8
        transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:border-dc-accent-2/30 hover:-translate-y-1`}
    >
      {/* Icon */}
      <div className="w-12 h-12 rounded-xl bg-dc-accent border border-dc-accent-2/20 flex items-center justify-center mb-6">
        <Icon className="w-6 h-6 text-white" />
      </div>

      {/* Content */}
      <h3 className="text-dc-text font-bold text-lg mb-3">{feature.title}</h3>
      <p className="text-dc-muted text-sm leading-relaxed">{feature.description}</p>
    </motion.div>
  );
}

function FeatureGrid() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="features" className="bg-dc-surface-2 py-24 px-4" ref={ref}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14 space-y-4"
        >
          <span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">Features</span>
          <h2
            className="font-black text-dc-text"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Why Choose Expletify?
            <br />
            <span className="text-dc-accent-1">Built for Speed, Simplicity, and Security</span>
          </h2>
        </motion.div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {features.map((feature, i) => (
            <FeatureCard key={feature.id} feature={feature} inView={inView} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export { FeatureGrid };
