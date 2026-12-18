import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

function AnimatedTimer({ targetSeconds, label, color }: { targetSeconds: number; label: string; color: string }) {
  const [seconds, setSeconds] = useState(1800); // start at 30 min
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { once: true });

  useEffect(() => {
    if (!inView) return;
    // Animate from 1800s down to targetSeconds
    const duration = 2500; // ms
    const steps = 60;
    const stepTime = duration / steps;
    const range = 1800 - targetSeconds;
    let step = 0;

    ref.current = setInterval(() => {
      step++;
      const progress = Math.min(step / steps, 1);
      // ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setSeconds(Math.round(1800 - range * eased));
      if (step >= steps) {
        if (ref.current) clearInterval(ref.current);
        setSeconds(targetSeconds);
      }
    }, stepTime);

    return () => { if (ref.current) clearInterval(ref.current); };
  }, [inView, targetSeconds]);

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const formatted = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  return (
    <div ref={containerRef} className="text-center">
      <div
        className="font-black tracking-tighter tabular-nums leading-none"
        style={{ fontSize: 'clamp(3rem, 8vw, 6rem)', color }}
      >
        {formatted}
      </div>
      <div className="text-dc-muted text-sm mt-3">{label}</div>
    </div>
  );
}

function SpeedSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section className="bg-dc-bg py-24 px-4 overflow-hidden" ref={ref}>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 space-y-4"
        >
          <span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">Speed</span>
          <h2
            className="font-black text-dc-text"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}
          >
            Minutes of typing.
            <br />
            <span className="text-dc-accent">Seconds of automation.</span>
          </h2>
        </motion.div>

        {/* Timer comparison */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="grid md:grid-cols-2 gap-6"
        >
          {/* Manual */}
          <div className="bg-dc-surface border border-red-500/20 rounded-2xl p-10 text-center space-y-4">
            <div className="text-dc-faint text-xs font-semibold uppercase tracking-widest">Manual Entry</div>
            <AnimatedTimer targetSeconds={1800} label="30 minutes" color="#EF4444" />
            <div className="space-y-1.5 text-sm text-dc-faint">
              <div>Copy. Paste. Fix. Repeat.</div>
              <div>Every. Single. Field.</div>
            </div>
          </div>

          {/* Autofill */}
          <div className="bg-dc-surface border border-dc-green/30 rounded-2xl p-10 text-center space-y-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-dc-green/5 to-transparent pointer-events-none" />
            <div className="text-dc-faint text-xs font-semibold uppercase tracking-widest relative">With Expletify</div>
            <AnimatedTimer targetSeconds={15} label="15 seconds" color="#10B981" />
            <div className="space-y-1.5 text-sm text-dc-muted relative">
              <div>Click. Done.</div>
              <div className="text-dc-green font-semibold">120× faster</div>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 1.2 }}
          className="text-center mt-10"
        >
          <p className="text-dc-muted text-sm">
            Your browser should do the typing.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export { SpeedSection };
