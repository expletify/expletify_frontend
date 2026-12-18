import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

const mappings = [
  { website: 'Contact Number', profile: 'Phone', delay: 0 },
  { website: 'Given Name', profile: 'First Name + Last Name', delay: 0.15 },
  { website: 'Surname', profile: 'Last Name', delay: 0.3 },
  { website: 'Postal Code', profile: 'PIN Code', delay: 0.45 },
  { website: 'Residential Address', profile: 'Address', delay: 0.6 },
  { website: 'E-mail ID', profile: 'Email', delay: 0.75 },
];

function AnimatedLine({ inView, delay }: { inView: boolean; delay: number }) {
  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 0 }}
      animate={inView ? { scaleX: 1, opacity: 1 } : {}}
      transition={{ duration: 0.5, delay: delay + 0.3 }}
      className="flex-1 flex items-center gap-1 px-2"
      style={{ originX: 0 }}
    >
      <div className="flex-1 h-[2px] bg-gradient-to-r from-dc-accent to-dc-accent-2 opacity-80" />
      <motion.div
        animate={inView ? { x: [0, 8, 0] } : {}}
        transition={{ repeat: Infinity, duration: 2, delay: delay + 1 }}
        className="relative flex items-center justify-center w-2 h-2"
      >
        <div className="absolute inset-[-4px] bg-dc-accent opacity-40 blur-sm rounded-full" />
        <div className="w-2 h-2 rounded-full bg-dc-accent relative z-10" />
      </motion.div>
      <div className="flex-1 h-[2px] bg-gradient-to-r from-dc-accent-2 to-dc-accent opacity-80" />
    </motion.div>
  );
}

function FieldMapping() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [scanLine, setScanLine] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const timer = setInterval(() => {
      setScanLine((prev) => (prev + 1) % mappings.length);
    }, 1200);
    return () => clearInterval(timer);
  }, [inView]);

  return (
    <section className="bg-dc-bg py-24 px-4 overflow-hidden" ref={ref}>
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
            className="space-y-6"
          >
            {/*<span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">AI Field Matching</span>*/}
            <h2
              className="font-black text-dc-text leading-tight"
              style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
            >
              Forms don't speak
              <br />
              the same language.
              <br />
              <span className="text-dc-accent-1">Your assistant does.</span>
            </h2>
            <p className="text-dc-muted leading-relaxed text-lg">
              Every website uses different field names. Expletify's AI understands what each field is really asking
              and maps it to the right piece of your saved information — automatically.
            </p>
            <div className="flex flex-wrap gap-3">
              {['Any label', 'Any language'].map((tag) => (
                <span key={tag} className="px-3 py-1.5 rounded-full border border-dc-border bg-dc-surface text-dc-muted text-sm">
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right: field mapping visual */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="space-y-3 relative"
          >
            {/* Scan beam overlay */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
              <motion.div
                animate={inView ? { y: ['0%', '100%', '0%'] } : {}}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="w-full h-1 bg-gradient-to-r from-transparent via-dc-accent/40 to-transparent"
              />
            </div>

            {mappings.map((mapping, i) => (
              <motion.div
                key={mapping.website}
                initial={{ opacity: 0, y: 16 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: mapping.delay + 0.2 }}
                className={`flex items-center gap-3 p-1 rounded-xl transition-all duration-300 ${scanLine === i ? 'bg-dc-accent/5 ring-1 ring-dc-accent/20' : ''
                  }`}
              >
                {/* Website label */}
                <div className="flex-1 bg-dc-surface border border-dc-border rounded-lg px-3 py-2.5 text-xs text-dc-muted">
                  {mapping.website}
                </div>

                {/* Animated line */}
                <AnimatedLine inView={inView} delay={mapping.delay} />

                {/* Profile field */}
                <div className={`flex-1 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all duration-300 ${scanLine === i
                  ? 'bg-dc-accent/20 border border-dc-accent/50 text-dc-accent'
                  : 'bg-dc-accent/10 border border-dc-accent/20 text-dc-accent'
                  }`}>
                  {mapping.profile}
                </div>
              </motion.div>
            ))}

            {/* Column labels */}
            <div className="flex items-center mt-4">
              <div className="flex-1 text-center text-dc-faint text-[10px] uppercase tracking-widest">Website Field</div>
              <div className="w-24 shrink-0" />
              <div className="flex-1 text-center text-dc-accent text-[10px] uppercase tracking-widest">Your Document Data</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export { FieldMapping };
