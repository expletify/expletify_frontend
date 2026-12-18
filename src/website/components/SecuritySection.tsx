import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Shield, HardDrive, UserCheck, EyeOff } from 'lucide-react';

const guarantees = [
  {
    icon: HardDrive,
    title: 'Encrypted in Transit',
    description: 'Your data is sent over secure, encrypted connections every step of the way.',
  },
  {
    icon: Shield,
    title: 'Used Only for Filling',
    description: 'Your details are used solely to complete your forms — nothing else, ever.',
  },
  {
    icon: UserCheck,
    title: 'Never Sold or Tracked',
    description: 'We don\'t sell your data, run ads, or track your browsing history or behavior.',
  },
  {
    icon: EyeOff,
    title: 'We Learn Patterns, Not People',
    description: 'Our system improves by learning form layouts — never your personal information.',
  },
];

const flowSteps = [
  { label: 'Your Documents', sublabel: 'Uploaded by you' },
  { label: 'Secure Processing', sublabel: 'Encrypted, used only to read your details' },
  { label: 'Your Forms', sublabel: 'Filled on the page in front of you' },
];

function SecuritySection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="security" className="bg-dc-bg py-24 px-4 overflow-hidden" ref={ref}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 space-y-4"
        >
          <span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">Privacy & Security</span>
          <h2
            className="font-black text-dc-text"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Your privacy comes first.
          </h2>
          <p className="text-dc-muted text-lg max-w-xl mx-auto">
            Expletify uses your information for one purpose only — filling your forms.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: animated data flow */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="flex flex-col items-center gap-0"
          >
            {flowSteps.map((step, i) => (
              <React.Fragment key={step.label}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={inView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ delay: 0.3 + i * 0.2 }}
                  className="w-full max-w-xs bg-dc-surface border border-dc-border rounded-2xl px-6 py-5 text-center relative"
                  style={{
                    boxShadow: i === 1 ? '0 0 32px rgba(99,102,241,0.15)' : undefined,
                    borderColor: i === 1 ? 'rgba(99,102,241,0.3)' : undefined,
                  }}
                >
                  <div className="text-dc-text font-bold">{step.label}</div>
                  <div className="text-dc-muted text-xs mt-0.5">{step.sublabel}</div>
                  {i === 1 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-dc-accent flex items-center justify-center">
                      <Shield className="w-3 h-3 text-white" />
                    </div>
                  )}
                </motion.div>

                {i < flowSteps.length - 1 && (
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={inView ? { scaleY: 1 } : {}}
                    transition={{ delay: 0.5 + i * 0.2 }}
                    className="w-[2px] h-10 bg-gradient-to-b from-dc-accent to-dc-accent-2 opacity-80 origin-top relative"
                  >
                    {/* Animated dot */}
                    <motion.div
                      animate={inView ? { y: [0, 40, 0] } : {}}
                      transition={{ repeat: Infinity, duration: 2, delay: 1 + i * 0.3, ease: 'easeInOut' }}
                      className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center w-2 h-2"
                    >
                      <div className="absolute inset-[-4px] bg-dc-accent opacity-40 blur-sm rounded-full" />
                      <div className="w-2 h-2 rounded-full bg-dc-accent relative z-10" />
                    </motion.div>
                  </motion.div>
                )}
              </React.Fragment>
            ))}

            <motion.p
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: 1.2 }}
              className="text-dc-faint text-xs mt-6 text-center max-w-xs"
            >
              Your data is used only to complete your forms — never sold or shared.
            </motion.p>
          </motion.div>

          {/* Right: guarantee cards */}
          <div className="grid sm:grid-cols-2 gap-4">
            {guarantees.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 24 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="bg-dc-surface border border-dc-border rounded-2xl p-5 space-y-3
                    hover:border-dc-faint hover:shadow-[0_4px_24px_rgba(0,0,0,0.3)]
                    transition-all duration-300 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-dc-accent/10 border border-dc-accent/20 flex items-center justify-center group-hover:bg-dc-accent/15 transition-colors">
                    <Icon className="w-5 h-5 text-dc-accent" />
                  </div>
                  <h3 className="text-dc-text font-semibold text-sm">{item.title}</h3>
                  <p className="text-dc-muted text-xs leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export { SecuritySection };
