import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Chrome, ArrowRight } from 'lucide-react';
import { Link as ScrollLink } from 'react-scroll';

const LinkScroll = ScrollLink as any;

/* Decorative floating form field elements */
function FloatingField({ className, label, delay }: { className: string; label: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.6 }}
      className={`absolute hidden lg:flex flex-col gap-1 pointer-events-none select-none ${className}`}
      style={{ animation: `float ${3 + delay}s ease-in-out infinite` }}
    >
      <span className="text-dc-faint text-[9px] font-medium uppercase tracking-wider">{label}</span>
      <div className="w-28 h-7 rounded-lg border border-dc-border bg-dc-surface-2/80 backdrop-blur-sm flex items-center px-3">
        <div className="w-10 h-1.5 rounded-full bg-dc-border" />
      </div>
    </motion.div>
  );
}

function CallTOACtion() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="cta" className="relative bg-dc-bg py-32 px-4 overflow-hidden" ref={ref}>
      {/* Radial glow background */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] pointer-events-none"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-gradient-radial from-dc-accent/20 via-dc-accent-2/8 to-transparent rounded-full blur-3xl animate-glow-pulse" />
      </div>

      {/* Grid texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(rgba(99,102,241,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.5) 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
        aria-hidden="true"
      />

      {/* Floating decorative form fields */}
      {/*<FloatingField className="top-16 left-[8%] rotate-[-8deg] opacity-30" label="Full Name" delay={0.2} />
      <FloatingField className="top-32 right-[6%] rotate-[6deg] opacity-25" label="Email" delay={0.4} />
      <FloatingField className="bottom-24 left-[12%] rotate-[5deg] opacity-20" label="Phone" delay={0.6} />
      <FloatingField className="bottom-16 right-[10%] rotate-[-5deg] opacity-25" label="PIN Code" delay={0.8} />*/}

      {/* Content */}
      <div className="relative max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="space-y-8"
        >
          {/* Badge */}
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-dc-border bg-dc-surface text-dc-muted text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-dc-green animate-pulse" />
            Free Chrome Extension
          </span>

          {/* Headline */}
          <h2
            className="font-black text-dc-text leading-tight"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)' }}
          >
            Your next form
            <br />
            should fill itself.
          </h2>

          {/* Supporting text */}
          <p className="text-dc-muted text-xl max-w-xl mx-auto leading-relaxed">
            Install the extension once.
            Stop typing the same information forever.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 0 48px rgba(99,102,241,0.6)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => window.open('https://chromewebstore.google.com/search/expletify', '_blank')}
              className="flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-lg font-semibold text-white
                bg-gradient-to-r from-dc-accent to-dc-accent-2
                shadow-[0_0_32px_rgba(99,102,241,0.4)]
                transition-all duration-300"
              id="cta-add-to-chrome"
            >
              <Chrome className="w-5 h-5" />
              Add to Chrome
            </motion.button>

            <LinkScroll
              to="features"
              smooth
              duration={800}
              offset={-70}
              className="flex items-center gap-2 px-6 py-4 text-dc-muted hover:text-dc-text text-base font-medium cursor-pointer transition-colors group"
            >
              Explore Features
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </LinkScroll>
          </div>

          {/* Sub-text */}
          <p className="text-dc-faint text-sm">
            Secure & private · Works across the web
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export { CallTOACtion };
