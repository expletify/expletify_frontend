import React, { useEffect, useState } from 'react';
import {
  X,
  FileText,
  ShieldCheck,
  Server,
  Database,
  Lock,
  ExternalLink,
  ChevronLeft,
} from 'lucide-react';
import { TermsContent } from 'website/components/TermsContent';

export interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept?: () => void;
}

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

export function TermsModal({ isOpen, onClose, onAccept }: TermsModalProps) {
  const [showSubProcessors, setShowSubProcessors] = useState(false);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setShowSubProcessors(false);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (showSubProcessors) {
          setShowSubProcessors(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showSubProcessors, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 border border-dc-border rounded-2xl shadow-2xl flex flex-col overflow-hidden text-dc-text"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-dc-border bg-white dark:bg-slate-900 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-dc-accent-1">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-dc-text leading-tight">
                  Terms and Conditions
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-semibold text-blue-600">
                  <ShieldCheck className="w-3 h-3" /> DPDPA 2023
                </span>
              </div>
              <p className="text-xs text-dc-muted mt-0.5">
                Expletify • Digital Clerk Technologies Private Limited • Updated 29.11.2026
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-dc-muted hover:text-dc-text hover:bg-dc-surface-2 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 space-y-6">
          {showSubProcessors ? (
            /* Sub-Processor Sub-View */
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setShowSubProcessors(false)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-dc-accent hover:underline cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Back to Terms and Conditions
              </button>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600">
                  <Server className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-dc-text">Expletify — Sub-Processor List</h4>
                  <p className="text-xs text-dc-muted">
                    Digital Clerk Technologies Private Limited • Last Updated: 29.11.2026
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-dc-muted">
                This list outlines the third-party sub-processors engaged to process personal data
                in connection with the Expletify service.
              </p>

              <div className="border border-dc-border rounded-xl overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-dc-surface-2 text-dc-text font-semibold border-b border-dc-border">
                      <tr>
                        <th className="py-2.5 px-3">Sub Processor</th>
                        <th className="py-2.5 px-3">Entity</th>
                        <th className="py-2.5 px-3">Country</th>
                        <th className="py-2.5 px-3">Purpose</th>
                        <th className="py-2.5 px-3">Safeguard</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dc-border">
                      {subProcessors.map((sub, idx) => (
                        <tr key={idx} className="hover:bg-dc-surface-2/50 transition-colors">
                          <td className="py-2.5 px-3 font-semibold text-dc-text whitespace-nowrap">
                            {sub.name}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap text-dc-muted">
                            {sub.entity}
                          </td>
                          <td className="py-2.5 px-3 text-dc-muted">{sub.country}</td>
                          <td className="py-2.5 px-3 text-dc-muted leading-relaxed">
                            {sub.purpose}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <a
                              href={sub.safeguardUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-700 hover:underline inline-flex items-center gap-1 font-medium text-xs"
                            >
                              Terms <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-dc-surface-2 border border-dc-border space-y-1.5">
                <h5 className="font-semibold text-dc-text text-xs sm:text-sm flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-600" />
                  <span>Data Training Commitment</span>
                </h5>
                <p className="text-xs leading-relaxed text-dc-muted">
                  Neither Google LLC nor Cerebras Systems Inc. is permitted to use customer
                  documents, prompts, inputs, or extracted personal data to train or improve
                  general AI models. Square Brothers provides infrastructure hosting only.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-dc-surface-2 border border-dc-border space-y-1.5">
                <h5 className="font-semibold text-dc-text text-xs sm:text-sm flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-600" />
                  <span>Data Location</span>
                </h5>
                <p className="text-xs leading-relaxed text-dc-muted">
                  Primary hosting and platform data is stored in India (Chennai). AI document OCR uses
                  India-region infrastructure where available.
                </p>
              </div>
            </div>
          ) : (
            /* Main Terms Content */
            <TermsContent
              onOpenSubProcessors={() => setShowSubProcessors(true)}
              isModalView={true}
            />
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-4 bg-white dark:bg-slate-900 border-t border-dc-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] sm:text-xs text-dc-faint text-center sm:text-left">
            By proceeding, you agree to these Terms and Conditions and our Privacy Policy.
          </p>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-medium rounded-xl border border-gray-300 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-300 transition-colors cursor-pointer"
            >
              Close
            </button>
            {onAccept && (
              <button
                type="button"
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                className="px-5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-gradient-to-r from-dc-accent to-dc-accent-1 text-white shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                I Agree &amp; Accept
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
