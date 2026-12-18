import React, { useEffect, useState } from 'react';
import { Layout } from 'website/components/Layout';
import { useNavigate } from 'react-router-dom';
import {
  X,
  ExternalLink,
  ShieldCheck,
  Server,
  Database,
  Building2,
  Mail,
  Lock,
  FileText,
} from 'lucide-react';
import { TermsContent } from 'website/components/TermsContent';

interface SubProcessor {
  name: string;
  entity: string;
  country: string;
  purpose: string;
  safeguardUrl: string;
}

const subProcessors: SubProcessor[] = [
  {
    name: 'Square Brothers',
    entity: 'Square Brothers Info Tech Pvt. Ltd.',
    country: 'India (Chennai)',
    purpose: 'Backend hosting, cloud infrastructure, and platform data storage',
    safeguardUrl: 'https://www.squarebrothers.in/privacy.php',
  },
  {
    name: 'Google LLC (Gemini API)',
    entity: 'Google LLC',
    country: 'USA (processed in India — asia-south1, Mumbai where available)',
    purpose: 'Document OCR and structured field extraction',
    safeguardUrl: 'https://cloud.google.com/terms/data-processing-addendum',
  },
  {
    name: 'Cerebras Systems (Cerebras API)',
    entity: 'Cerebras Systems Inc.',
    country: 'USA',
    purpose: 'AI inference and extracted field mapping',
    safeguardUrl: 'https://cerebras.ai/terms-of-service',
  },
  {
    name: 'Render',
    entity: 'Render Services, Inc.',
    country: 'USA',
    purpose: 'Admin dashboard hosting and deployment infrastructure',
    safeguardUrl: 'https://render.com/dpa',
  },
];

const sectionsList = [
  { id: 'section-1', title: '1. Acceptance of Terms' },
  { id: 'section-2', title: '2. Description of Service' },
  { id: 'section-3', title: '3. User Accounts and Security' },
  { id: 'section-4', title: '4. Data Protection & Obligations' },
  { id: 'section-5', title: '5. Acceptable Use' },
  { id: 'section-6', title: '6. Intellectual Property' },
  { id: 'section-7', title: '7. Sub-Processors & Content' },
  { id: 'section-8', title: '8. Subscriptions & Refunds' },
  { id: 'section-9', title: '9. Termination & Suspension' },
  { id: 'section-10', title: '10. Indemnification' },
  { id: 'section-11', title: '11. Disclaimer of Warranties' },
  { id: 'section-12', title: '12. Limitation of Liability' },
  { id: 'section-13', title: '13. Governing Law' },
  { id: 'section-14', title: '14. Changes to Terms' },
  { id: 'section-15', title: '15. Contact Information' },
];

function TermsAndConditionsPage() {
  const navigate = useNavigate();
  const [isSubProcessorModalOpen, setIsSubProcessorModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isSubProcessorModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSubProcessorModalOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSubProcessorModalOpen) {
        setIsSubProcessorModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubProcessorModalOpen]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-dc-bg min-h-screen text-dc-text">
      <Layout>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          {/* Page Header */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-600 mb-4">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>DPDPA 2023 &amp; IT Act Compliant</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-dc-text mb-4">
              Terms and Conditions
            </h1>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-dc-muted text-sm">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-dc-accent" />
                Digital Clerk Technologies Private Limited
              </span>
              <span>•</span>
              <span>Last Updated: November 29, 2026</span>
              <span>•</span>
              <span className="text-dc-accent font-medium">Pune, Maharashtra, India</span>
            </div>
            <div className="mt-5 h-1 w-24 bg-gradient-to-r from-dc-accent to-dc-accent-2 rounded-full" />
          </div>

          {/* Quick Navigation Chips */}
          <div className="mb-10 p-4 sm:p-5 rounded-2xl bg-dc-surface border border-dc-border">
            <h3 className="text-xs font-bold text-dc-faint uppercase tracking-wider mb-3">
              Quick Navigation
            </h3>
            <div className="flex flex-wrap gap-2">
              {sectionsList.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-dc-surface-2 hover:bg-dc-accent/10 hover:text-dc-accent text-dc-muted border border-dc-border transition-colors cursor-pointer"
                >
                  {sec.title}
                </button>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <TermsContent onOpenSubProcessors={() => setIsSubProcessorModalOpen(true)} />
        </main>

        {/* ── SUB-PROCESSOR & TRANSFER DISCLOSURE MODAL ── */}
        {isSubProcessorModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsSubProcessorModalOpen(false)}
          >
            <div
              className="relative w-full max-w-4xl max-h-[90vh] bg-dc-surface border border-dc-border rounded-2xl shadow-2xl flex flex-col overflow-hidden text-dc-text"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-dc-border bg-dc-surface sticky top-0 z-10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600">
                    <Server className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-dc-text leading-tight">
                      Expletify — Sub-Processor List
                    </h3>
                    <p className="text-xs text-dc-muted mt-0.5">
                      Digital Clerk Technologies Private Limited • Last Updated: 29.11.2026
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsSubProcessorModalOpen(false)}
                  className="p-1.5 rounded-lg text-dc-muted hover:text-dc-text hover:bg-dc-surface-2 transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-sm text-dc-muted">
                <p>
                  This list outlines the third-party sub-processors that Digital Clerk Technologies
                  Private Limited engages to process personal data in connection with the Expletify
                  service.
                </p>

                {/* Sub-Processor Table */}
                <div className="border border-dc-border rounded-xl overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-dc-surface-2 text-dc-text font-semibold border-b border-dc-border">
                        <tr>
                          <th className="py-3 px-4">Sub Processor</th>
                          <th className="py-3 px-4">Entity</th>
                          <th className="py-3 px-4">Country</th>
                          <th className="py-3 px-4">Purpose</th>
                          <th className="py-3 px-4">Safeguard</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dc-border">
                        {subProcessors.map((sub, idx) => (
                          <tr key={idx} className="hover:bg-dc-surface-2/50 transition-colors">
                            <td className="py-3 px-4 font-semibold text-dc-text whitespace-nowrap">
                              {sub.name}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap text-dc-muted">
                              {sub.entity}
                            </td>
                            <td className="py-3 px-4 text-dc-muted">{sub.country}</td>
                            <td className="py-3 px-4 text-dc-muted leading-relaxed">
                              {sub.purpose}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <a
                                href={sub.safeguardUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-700 hover:underline inline-flex items-center gap-1 font-medium text-xs"
                              >
                                View Terms <ExternalLink className="w-3 h-3" />
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Data Training Commitment Card */}
                <div className="p-4 rounded-xl bg-dc-surface-2 border border-dc-border space-y-1.5">
                  <h4 className="font-semibold text-dc-text text-sm flex items-center gap-2">
                    <Lock className="w-4 h-4 text-blue-600" />
                    <span>Data Training Commitment</span>
                  </h4>
                  <p className="text-xs leading-relaxed text-dc-muted">
                    Neither Google LLC nor Cerebras Systems Inc. is permitted to use customer
                    documents, prompts, inputs, or extracted personal data to train, fine-tune, or
                    improve general-purpose AI or machine learning models. Square Brothers Info Tech
                    Pvt. Ltd. provides infrastructure hosting only and does not access or process
                    the content of customer documents.
                  </p>
                </div>

                {/* Data Location Card */}
                <div className="p-4 rounded-xl bg-dc-surface-2 border border-dc-border space-y-1.5">
                  <h4 className="font-semibold text-dc-text text-sm flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-600" />
                    <span>Data Location</span>
                  </h4>
                  <p className="text-xs leading-relaxed text-dc-muted">
                    Primary hosting and platform data is stored in India (Chennai). Document
                    processing via Google LLC uses India-region infrastructure where available. AI
                    inference via Cerebras Systems Inc. is processed in the USA with no data
                    retention beyond the active request.
                  </p>
                </div>

                {/* Updates & Contact Note */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-dc-faint border-t border-dc-border">
                  <p>
                    Material changes to sub-processors will be notified with at least 14 days&apos;
                    notice.
                  </p>
                  <p>
                    For questions, contact:{' '}
                    <a
                      href="mailto:privacy@expletify.com"
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      privacy@expletify.com
                    </a>
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 bg-dc-surface border-t border-dc-border flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsSubProcessorModalOpen(false)}
                  className="px-5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </Layout>
    </div>
  );
}

export { TermsAndConditionsPage };
