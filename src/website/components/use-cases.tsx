import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const useCases = [
  {
    id: 'ca',
    title: 'CA & Accounting',
    emoji: '📊',
    description: 'Fill GST, TDS, and income tax forms in seconds. Stop re-typing client PAN and GSTIN.',
    tags: ['GST Registration', 'TDS Returns', 'Income Tax'],
    preview: [
      { label: 'PAN Number', value: 'ABCDE1234F' },
      { label: 'GSTIN', value: '27ABCDE1234F1Z5' },
      { label: 'Filing Period', value: 'Q2 2026' },
    ],
  },
  {
    id: 'jobs',
    title: 'Job Applications',
    emoji: '🎯',
    description: 'Apply to 10 jobs in the time it used to take for one. Let Expletify fill every field.',
    tags: ['LinkedIn', 'Naukri', 'Company Portals'],
    preview: [
      { label: 'Full Name', value: 'Rahul Sharma' },
      { label: 'Experience', value: '5 Years' },
      { label: 'Notice Period', value: '30 Days' },
    ],
  },
  {
    id: 'gov',
    title: 'Government Forms',
    emoji: '🏛️',
    description: 'Navigate complex government portals without re-entering your details every single time.',
    tags: ['MCA21', 'EPFO', 'UIDAI'],
    preview: [
      { label: 'Aadhaar No.', value: 'XXXX XXXX 1234' },
      { label: 'DOB', value: '15/08/1990' },
      { label: 'State', value: 'Maharashtra' },
    ],
  },
  {
    id: 'banking',
    title: 'Banking Forms',
    emoji: '🏦',
    description: 'Open accounts, apply for loans, and submit KYC — without typing the same details again.',
    tags: ['Account Opening', 'Loan Applications', 'KYC'],
    preview: [
      { label: 'Account Type', value: 'Savings' },
      { label: 'Nominee', value: 'Priya Sharma' },
      { label: 'Branch', value: 'Mumbai Main' },
    ],
  },
  {
    id: 'hr',
    title: 'HR & Recruitment',
    emoji: '👥',
    description: 'Onboard employees and fill HR forms faster. Switch client profiles instantly.',
    tags: ['HRMS', 'Onboarding', 'Payroll Forms'],
    preview: [
      { label: 'Employee ID', value: 'EMP-2024-001' },
      { label: 'Department', value: 'Engineering' },
      { label: 'Manager', value: 'Vikram Singh' },
    ],
  },
  {
    id: 'qa',
    title: 'QA & Testing',
    emoji: '🔍',
    description: 'Fill test forms with dummy data profiles. Run regression tests faster.',
    tags: ['Form Testing', 'Regression', 'Test Data'],
    preview: [
      { label: 'Test User', value: 'QA Test Bot' },
      { label: 'Email', value: 'qa@test.local' },
      { label: 'Scenario', value: 'Happy Path' },
    ],
  },
  {
    id: 'healthcare',
    title: 'Healthcare & Insurance',
    emoji: '🏥',
    description: 'Instantly fill patient intake forms, insurance claims, and medical history.',
    tags: ['Patient Forms', 'Insurance Claims', 'Medical History'],
    preview: [
      { label: 'Policy Number', value: 'POL-98765432' },
      { label: 'Blood Group', value: 'O Positive' },
      { label: 'Emergency Contact', value: 'Anjali Sharma' },
    ],
  },
  {
    id: 'real-estate',
    title: 'Real Estate',
    emoji: '🏢',
    description: 'Automate property inquiries, site visit forms, and lead generation.',
    tags: ['Property Inquiry', 'Lead Generation', 'Site Visits'],
    preview: [
      { label: 'Property Type', value: '3 BHK Apartment' },
      { label: 'Budget', value: '₹1.5 - 2 Cr' },
      { label: 'Preferred Location', value: 'Navi Mumbai' },
    ],
  },
  {
    id: 'travel-visa',
    title: 'Travel & Visa',
    emoji: '✈️',
    description: 'Breeze through visa applications and travel bookings with pre-filled passport details.',
    tags: ['Visa Applications', 'Flight Bookings', 'Hotel Reservations'],
    preview: [
      { label: 'Passport No.', value: 'Z9876543' },
      { label: 'Date of Issue', value: '12/10/2021' },
      { label: 'Nationality', value: 'Indian' },
    ],
  },
];

function UseCases() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [activeIdx, setActiveIdx] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -300 : 300, behavior: 'smooth' });
  };

  const active = useCases[activeIdx];

  return (
    <section id="use-cases" className="bg-dc-surface-2 py-24 px-4 overflow-hidden" ref={ref}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14 space-y-4"
        >
          <span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">Use Cases</span>
          <h2
            className="font-black text-dc-text"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Fill any form.
            <br />
            <span className="text-dc-muted">On any website.</span>
          </h2>
        </motion.div>

        {/* Scrollable card row */}
        <div className="relative mb-8">
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-dc-surface border border-dc-border flex items-center justify-center text-dc-muted hover:text-dc-text transition-colors -ml-4 shadow-lg"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto no-scrollbar px-2 py-2"
          >
            {useCases.map((uc, i) => (
              <motion.button
                key={uc.id}
                initial={{ opacity: 0, y: 16 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.06 }}
                onClick={() => setActiveIdx(i)}
                className={`flex-shrink-0 flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium transition-all duration-200 ${
                  activeIdx === i
                    ? 'bg-dc-accent/10 border-dc-accent/40 text-dc-text shadow-[0_0_16px_rgba(99,102,241,0.15)]'
                    : 'bg-dc-surface border-dc-border text-dc-muted hover:text-dc-text hover:border-dc-faint'
                }`}
              >
                <span role="img" aria-label={uc.title}>{uc.emoji}</span>
                {uc.title}
              </motion.button>
            ))}
          </div>

          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-dc-surface border border-dc-border flex items-center justify-center text-dc-muted hover:text-dc-text transition-colors -mr-4 shadow-lg"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Active use case detail */}
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid md:grid-cols-2 gap-8 bg-dc-surface border border-dc-border rounded-2xl p-8"
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="text-4xl" role="img" aria-label={active.title}>{active.emoji}</span>
              <h3 className="text-dc-text font-bold text-2xl">{active.title}</h3>
            </div>
            <p className="text-dc-muted leading-relaxed">{active.description}</p>
            <div className="flex flex-wrap gap-2">
              {active.tags.map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-dc-accent/10 border border-dc-accent/20 text-dc-accent text-xs font-medium">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="bg-dc-surface-2 rounded-xl border border-dc-border p-5 space-y-3">
            <p className="text-dc-faint text-xs font-medium uppercase tracking-wider mb-4">Form Preview</p>
            {active.preview.map((field) => (
              <div key={field.label} className="flex items-center justify-between bg-dc-surface rounded-lg border border-dc-green/20 px-4 py-3">
                <span className="text-dc-muted text-sm">{field.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-dc-text text-sm font-medium">{field.value}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-dc-green" />
                </div>
              </div>
            ))}
            <div className="text-center text-dc-green text-xs font-semibold pt-1">✓ Autofilled</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export { UseCases };
