import React from 'react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

/* ── Scroll-animated counter ── */
function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    const duration = 1200;
    const step = 16;
    const steps = Math.ceil(duration / step);
    let current = 0;
    const timer = setInterval(() => {
      current++;
      setCount(Math.round((current / steps) * to));
      if (current >= steps) clearInterval(timer);
    }, step);
    return () => clearInterval(timer);
  }, [inView, to]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

const beforeItems = ['Open a form', 'Copy from email', 'Paste into field', 'Fix format errors', 'Search for missing info', 'Repeat for each field'];
const afterItems = ['Open a form', 'Click Fill', 'Done ✓'];

function ProblemSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className="bg-dc-bg py-24 px-4 overflow-hidden" id="problem" ref={ref}>
      <div className="max-w-7xl mx-auto">
        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 space-y-4"
        >
          <h2
            className="font-black text-dc-text leading-tight"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}
          >
            Your browser knows how to remember.
            <br />
            <span className="text-dc-muted">Why does it still make you type?</span>
          </h2>
        </motion.div>

        {/* Before / After cards */}
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* BEFORE */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 space-y-6"
          >
            <div className="space-y-2">
              <span className="text-xs font-semibold text-red-400 tracking-widest uppercase">Before</span>
              <div className="text-5xl font-black text-red-400">
                <Counter to={30} />
                <span className="text-2xl ml-1 font-semibold"> min</span>
              </div>
              <p className="text-dc-muted text-sm">Every. Single. Time.</p>
            </div>
            <div className="space-y-2.5">
              {beforeItems.map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: -20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.4 + i * 0.08 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-5 h-5 rounded-full border border-red-500/40 flex items-center justify-center flex-shrink-0">
                    <div className="w-2 h-2 rounded-full bg-red-500/50" />
                  </div>
                  <span className="text-dc-muted text-sm">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* AFTER */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="rounded-2xl border border-dc-green/30 bg-dc-green/5 p-8 space-y-6 relative overflow-hidden"
          >
            {/* Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-dc-green/5 to-transparent pointer-events-none" />

            <div className="space-y-2 relative">
              <span className="text-xs font-semibold text-dc-green tracking-widest uppercase">After Expletify</span>
              <div className="text-5xl font-black text-dc-green">
                <Counter to={10} />
                <span className="text-2xl ml-1 font-semibold"> sec</span>
              </div>
              <p className="text-dc-muted text-sm">One click. You're done.</p>
            </div>
            <div className="space-y-2.5 relative">
              {afterItems.map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: 20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-5 h-5 rounded-full border border-dc-green/50 bg-dc-green/10 flex items-center justify-center flex-shrink-0">
                    <div className="w-2 h-2 rounded-full bg-dc-green" />
                  </div>
                  <span className="text-dc-text text-sm font-medium">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 1 }}
          className="text-center mt-10 text-dc-muted text-sm"
        >
          Fill any form. On any website. In seconds.
        </motion.p>
      </div>
    </section>
  );
}

export { ProblemSection };
