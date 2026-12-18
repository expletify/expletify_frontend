import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

/* Testimonials are placeholder content — replace with real quotes before launch */
const testimonials = [
  {
    id: 1,
    quote: 'We fill dozens of GST forms every week. Expletify cut our data-entry time by more than half. It just works.',
    name: 'Placeholder Name',
    role: 'Senior Accountant',
    company: 'CA Firm, Mumbai',
    initials: 'PN',
    color: '#6366F1',
  },
  {
    id: 2,
    quote: 'Switching between client profiles is seamless. No more copy-pasting between tabs.',
    name: 'Placeholder Name',
    role: 'HR Manager',
    company: 'Recruitment Agency, Pune',
    initials: 'PN',
    color: '#06B6D4',
  },
  {
    id: 3,
    quote: "I apply to jobs daily. Expletify fills every application form in seconds. It's like having a personal assistant in my browser.",
    name: 'Placeholder Name',
    role: 'Job Seeker',
    company: 'Bengaluru',
    initials: 'PN',
    color: '#8B5CF6',
  },
];

function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const prev = () => setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);
  const next = () => setCurrent((c) => (c + 1) % testimonials.length);

  const t = testimonials[current];

  return (
    <section className="bg-dc-surface border-y border-dc-border py-24 px-4" ref={ref}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14 space-y-3"
        >
          {/* <span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">Testimonials</span> */}
          <h2
            className="font-black text-dc-text"
            style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}
          >
            Hear from people using Expletify.
          </h2>
          {/* <p className="text-dc-faint text-xs">(Placeholder testimonials — replace before launch)</p> */}
        </motion.div>

        {/* Testimonial card */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35 }}
              className="bg-dc-surface-2 border border-dc-border rounded-2xl p-10 md:p-14"
            >
              {/* Quote icon */}
              <Quote className="w-10 h-10 mb-6 opacity-20" style={{ color: t.color }} />

              {/* Quote text */}
              <p className="text-dc-text text-xl md:text-2xl font-medium leading-relaxed mb-10">
                "{t.quote}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
                  style={{ backgroundColor: t.color }}
                >
                  {t.initials}
                </div>
                <div>
                  <div className="text-dc-text font-semibold">{t.name}</div>
                  <div className="text-dc-muted text-sm">{t.role}, {t.company}</div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            {/* Dots */}
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? 'w-6 bg-dc-accent' : 'w-1.5 bg-dc-faint'
                    }`}
                  aria-label={`Go to testimonial ${i + 1}`}
                />
              ))}
            </div>

            {/* Arrows */}
            <div className="flex gap-2">
              <button
                onClick={prev}
                className="w-10 h-10 rounded-full border border-dc-border flex items-center justify-center text-dc-muted hover:text-dc-text hover:border-dc-faint transition-colors"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={next}
                className="w-10 h-10 rounded-full border border-dc-border flex items-center justify-center text-dc-muted hover:text-dc-text hover:border-dc-faint transition-colors"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export { TestimonialsSection };
