import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRef } from 'react';
import { useInView } from 'framer-motion';
import { Check } from 'lucide-react';

const profiles = [
  {
    id: 'personal',
    label: 'Personal',
    data: {
      name: 'Rahul Sharma',
      email: 'rahul@example.com',
      phone: '+91 98765 43210',
      company: '—',
      address: '42 MG Road, Bandra West',
      city: 'Mumbai',
    },
    color: 'dc-accent',
  },
  {
    id: 'work',
    label: 'Work',
    data: {
      name: 'Rahul Sharma',
      email: 'rahul@company.com',
      phone: '+91 98765 00001',
      company: 'Acme Corp Pvt. Ltd.',
      address: '100 BKC, Bandra Kurla Complex',
      city: 'Mumbai',
    },
    color: 'dc-cyan',
  },
  {
    id: 'client-a',
    label: 'Client A',
    data: {
      name: 'Priya Mehta',
      email: 'priya@clienta.com',
      phone: '+91 77700 11111',
      company: 'ClientCo India Ltd.',
      address: '5th Floor, Nariman Point',
      city: 'Mumbai',
    },
    color: 'dc-accent-2',
  },
  {
    id: 'client-b',
    label: 'Client B',
    data: {
      name: 'Arjun Kapoor',
      email: 'arjun@clientb.io',
      phone: '+91 99900 22222',
      company: 'Beta Ventures',
      address: 'Koregaon Park, Lane 7',
      city: 'Pune',
    },
    color: 'dc-green',
  },
  {
    id: 'testing',
    label: 'Testing',
    data: {
      name: 'Test User',
      email: 'test@qa.local',
      phone: '+91 00000 00000',
      company: 'QA Corp',
      address: '123 Test Street',
      city: 'Testville',
    },
    color: 'dc-amber',
  },
];

const fieldLabels: { key: keyof typeof profiles[0]['data']; label: string }[] = [
  { key: 'name', label: 'Full Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'company', label: 'Company' },
  { key: 'address', label: 'Address' },
  { key: 'city', label: 'City' },
];

const colorMap: Record<string, string> = {
  'dc-accent': '#6366F1',
  'dc-cyan': '#06B6D4',
  'dc-accent-2': '#8B5CF6',
  'dc-green': '#10B981',
  'dc-amber': '#F59E0B',
};

function ProfileSwitcher() {
  const [activeId, setActiveId] = useState('personal');
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const active = profiles.find((p) => p.id === activeId)!;
  const accentColor = colorMap[active.color];

  return (
    <section className="bg-dc-surface border-y border-dc-border py-24 px-4" ref={ref}>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14 space-y-4"
        >
          <span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">Multiple Profiles</span>
          <h2
            className="font-black text-dc-text"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            One profile per role.
            <br />
            <span className="text-dc-muted">Switch in a click.</span>
          </h2>
          <p className="text-dc-muted text-lg max-w-lg mx-auto">
            Manage separate profiles for personal use, work, and clients.
            The right information, every time.
          </p>
        </motion.div>

        {/* Interactive switcher */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-dc-surface-2 border border-dc-border rounded-2xl overflow-hidden"
        >
          {/* Profile tabs */}
          <div className="flex overflow-x-auto border-b border-dc-border no-scrollbar">
            {profiles.map((profile) => {
              const isActive = profile.id === activeId;
              const color = colorMap[profile.color];
              return (
                <button
                  key={profile.id}
                  onClick={() => setActiveId(profile.id)}
                  className={`flex-shrink-0 px-5 py-4 text-sm font-medium transition-all duration-200 relative ${
                    isActive ? 'text-dc-text' : 'text-dc-muted hover:text-dc-text'
                  }`}
                  id={`profile-tab-${profile.id}`}
                >
                  {profile.label}
                  {isActive && (
                    <motion.div
                      layoutId="active-tab-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5"
                      style={{ backgroundColor: color }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Profile data */}
          <div className="p-6 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="grid sm:grid-cols-2 gap-4"
              >
                {fieldLabels.map(({ key, label }) => (
                  <div key={key} className="bg-dc-surface rounded-xl border border-dc-border px-4 py-3.5">
                    <div className="text-dc-faint text-xs mb-1">{label}</div>
                    <div className="text-dc-text text-sm font-medium flex items-center justify-between">
                      <span>{active.data[key]}</span>
                      <Check className="w-3.5 h-3.5 ml-2 shrink-0" style={{ color: accentColor }} />
                    </div>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* Fill button preview */}
            <div className="mt-6 flex items-center justify-between p-4 bg-dc-surface rounded-xl border border-dc-border">
              <div className="flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: accentColor }}
                />
                <span className="text-dc-muted text-sm">Active profile: <strong className="text-dc-text">{active.label}</strong></span>
              </div>
              <div
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-300"
                style={{ backgroundColor: accentColor, boxShadow: `0 0 16px ${accentColor}40` }}
              >
                Fill Form
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export { ProfileSwitcher };
