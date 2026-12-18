import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    id: 'q1',
    question: 'What is Expletify?',
    answer:
      'Expletify is a smart form-filling tool that uses intelligent field mapping to auto-fill any form using your uploaded documents — no manual data entry needed.',
  },
  {
    id: 'q2',
    question: 'How does field mapping work?',
    answer:
      "When you upload a document (like your PAN card or Aadhaar), Expletify extracts key data points and maps them to the corresponding fields on any form you open. It's fast, accurate, and works across thousands of layouts.",
  },
  {
    id: 'q3',
    question: 'Is my Aadhaar or PAN data sent to your servers?',
    answer:
      'No. Document parsing happens on-device inside your browser. Nothing is uploaded to our servers unless you explicitly opt in to sync, and even then it\'s wrapped in end- to - end encryption.',
  },
  {
    id: 'q4',
    question: 'How is this different from my browser\'s autofill?',
    answer:
      'Browser autofill only knows generic fields like name and address. Expletify understands government-specific fields — Aadhaar, PAN, passport number, GSTIN, parent\'s name, place of issue — and maps them correctly across portals.',
  },
  {
    id: 'q5',
    question: 'What happens if a field isn\'t recognized?',
    answer:
      "You get a clear prompt to map it manually once. Expletify remembers your choice and auto-fills it everywhere from then on.",
  },
  {
    id: 'q6',
    question: 'Which browsers and devices are supported?',
    answer:
      "Expletify will launch as a Chrome and Edge extension on desktop, with Firefox and mobile browser support on the roadmap right after launch.",
  },
  {
    id: 'q7',
    question: 'Which forms does Expletify support?',
    answer:
      'Indian government portals are our priority — passport, PAN, Aadhaar updates, GST, exam applications, scholarship forms, and dozens more. New forms are added every week.',
  },
  {
    id: 'q8',
    question: 'When will Expletify launch?',
    answer:
      'We\'re in private beta.Join the waitlist to get early access and lock in launch pricing.',
  }
];

function FAQItem({ faq, isOpen, onToggle }: { faq: typeof faqs[0]; isOpen: boolean; onToggle: () => void }) {
  return (
    <div
      className={`border rounded-xl overflow-hidden transition-colors duration-200 ${isOpen ? 'border-dc-accent/40' : 'border-dc-border hover:border-dc-faint'
        }`}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-6 py-5 text-left"
        aria-expanded={isOpen}
        id={`faq-${faq.id}`}
      >
        <span className={`font-medium text-sm leading-relaxed transition-colors ${isOpen ? 'text-dc-text' : 'text-dc-muted hover:text-dc-text'}`}>
          {faq.question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="ml-4 flex-shrink-0"
        >
          <ChevronDown className={`w-4 h-4 transition-colors ${isOpen ? 'text-dc-accent' : 'text-dc-faint'}`} />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            <div className="px-6 pb-5 text-dc-muted text-sm leading-relaxed border-t border-dc-border/50 pt-4">
              {faq.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FAQ() {
  const [openId, setOpenId] = useState<string | null>('q1');
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const toggle = (id: string) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <section id="faq" className="bg-dc-bg py-24 px-4" ref={ref}>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14 space-y-4"
        >
          <span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">FAQ</span>
          <h2
            className="font-black text-dc-text"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Common questions.
          </h2>
        </motion.div>

        {/* FAQ List */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="space-y-3"
        >
          {faqs.map((faq) => (
            <FAQItem
              key={faq.id}
              faq={faq}
              isOpen={openId === faq.id}
              onToggle={() => toggle(faq.id)}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export { FAQ };
