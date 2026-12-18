import React, { useEffect, useState } from 'react';
import { Layout } from 'website/components/Layout';
import { useNavigate } from 'react-router-dom';
import {
  X,
  ExternalLink,
  ShieldCheck,
  Server,
  Database,
  Globe,
  Mail,
  Building2,
  FileText,
  Lock,
} from 'lucide-react';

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

function PrivacyPolicyPage() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isModalOpen) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  return (
    <div className="bg-dc-bg min-h-screen text-dc-text">
      <Layout>
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          {/* Page Header */}
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-600 mb-4">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>DPDPA 2023 & IT Act Compliant</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-dc-text mb-4">
              Privacy Policy
            </h1>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-dc-muted text-sm">
              <p>
                <strong className="text-dc-text">Effective Date:</strong> 29.11.2026
              </p>
              <span className="text-dc-faint">•</span>
              <p>
                <strong className="text-dc-text">Last Updated:</strong> 28.11.2026
              </p>
              <span className="text-dc-faint">•</span>
              <p>
                <strong className="text-dc-text">Product / Brand:</strong> Expletify
              </p>
            </div>
            <div className="mt-4 h-1 w-20 bg-gradient-to-r from-dc-accent to-dc-accent-2 rounded-full" />
          </div>

          {/* Quick Notice Card */}
          <div className="mb-10 p-5 rounded-2xl bg-dc-surface border border-dc-border space-y-2 text-sm text-dc-muted">
            <div className="flex items-center gap-2 font-semibold text-dc-text">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Legal Entity: Digital Clerk Technologies Private Limited</span>
            </div>
            <p>
              Website:{' '}
              <a
                href="https://expletify.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-dc-accent hover:underline font-medium inline-flex items-center gap-1"
              >
                Expletify.com <ExternalLink className="w-3 h-3" />
              </a>
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-dc-accent/10 hover:bg-dc-accent/20 text-dc-accent border border-dc-accent/30 transition-all cursor-pointer"
              >
                <Server className="w-3.5 h-3.5" />
                <span>View Sub-Processor & Transfer Disclosure</span>
              </button>
            </div>
          </div>

          <div className="space-y-12 text-dc-muted leading-relaxed">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                1. Introduction and Scope
              </h2>
              <p>
                Digital Clerk Technologies Private Limited (<strong>"Company"</strong>,{' '}
                <strong>"we"</strong>, <strong>"us"</strong>, or <strong>"our"</strong>) operates
                Expletify, a form-automation and document-processing software service designed
                primarily for computer centres, service operators, and enterprises (
                <strong>"Centre / Enterprise"</strong> or <strong>"User"</strong>).
              </p>
              <p className="mt-3">
                This Privacy Policy (<strong>"Policy"</strong>) explains how we collect, process,
                store, transmit, protect, and erase personal data in accordance with the{' '}
                <strong>Digital Personal Data Protection Act, 2023 ("DPDPA")</strong>, the Digital
                Personal Data Protection Rules, 2025, the Information Technology Act, 2000, and
                applicable rules thereunder.
              </p>
              <p className="mt-3">This Policy applies to personal data processed through:</p>
              <ul className="mt-2 list-disc list-inside space-y-1 pl-2">
                <li>The Expletify Form Automation Service;</li>
                <li>The Expletify website (Expletify.com);</li>
                <li>The Expletify Chrome extension and related browser workflows; and</li>
                <li>
                  Associated customer support, billing, and administrative services (collectively,
                  the <strong>"Service"</strong>).
                </li>
              </ul>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                2. Roles Under the Digital Personal Data Protection Act, 2023
              </h2>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-dc-surface border border-dc-border">
                  <h3 className="font-semibold text-dc-text mb-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    Company as Data Fiduciary (Account & Platform Data)
                  </h3>
                  <p className="text-sm">
                    With respect to account registration, authentication, subscription billing,
                    security logs, and platform operations of a Centre/Enterprise and its
                    authorised personnel, the Company acts as a <strong>Data Fiduciary</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-dc-surface border border-dc-border">
                  <h3 className="font-semibold text-dc-text mb-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    Centre/Enterprise as Data Fiduciary & Company as Data Processor (End-Customer
                    Form Data)
                  </h3>
                  <p className="text-sm">
                    Where a Centre/Enterprise uploads documents or personal data belonging to its
                    walk-in or end customers (<strong>"Data Principals"</strong>) to auto-fill forms
                    or generate documents, the Centre/Enterprise determines the purpose and means
                    of collecting and submitting those records and acts as the{' '}
                    <strong>Data Fiduciary</strong> vis-à-vis its customers. The Company processes
                    such uploaded documents and extracted fields strictly on documented
                    instructions from the Centre/Enterprise as a <strong>Data Processor</strong> (and
                    acts as an independent Data Fiduciary solely to the extent required for
                    platform security, abuse prevention, or compliance with Indian law).
                  </p>
                </div>
              </div>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                3. Information We Collect and Process
              </h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-dc-text mb-2">
                    3.1 Account and Enterprise Information
                  </h3>
                  <p>When a Centre/Enterprise registers for or uses the Service, we collect:</p>
                  <ul className="mt-2 list-disc list-inside space-y-1 pl-2 text-sm">
                    <li>Authorised user and personnel names;</li>
                    <li>
                      Computer-centre or enterprise name and registered/business address;
                    </li>
                    <li>Mobile number and email address;</li>
                    <li>Login credentials, hashed passwords, and authentication tokens; and</li>
                    <li>GST, invoicing, and subscription billing details.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-dc-text mb-2">
                    3.2 End-Customer Documents and Form Data
                  </h3>
                  <p>
                    During form-filling workflows, a Centre/Enterprise may upload documents
                    belonging to Data Principals, which may contain:
                  </p>
                  <ul className="mt-2 list-disc list-inside space-y-1 pl-2 text-sm">
                    <li>Full name, postal address, date of birth, and mobile/telephone number;</li>
                    <li>Educational, employment, and professional details;</li>
                    <li>Business or enterprise registration particulars;</li>
                    <li>Photographs; and</li>
                    <li>
                      Information contained in government-issued identity or financial records (such
                      as Aadhaar, PAN, Passport, Voter Identity Card, or bank details) strictly as
                      present in the uploaded document for form completion.
                    </li>
                  </ul>

                  <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                    <strong>No Biometric Identification:</strong> We do <strong>not</strong>{' '}
                    collect live biometrics or perform biometric identification or authentication.
                    Photographs or identity fields contained in uploaded documents are parsed solely
                    for text/field extraction within the active form-filling workflow.
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                4. Purpose of Processing and Lawful Basis
              </h2>
              <p>We process personal data solely for specified, lawful purposes:</p>
              <ol className="mt-3 list-decimal list-inside space-y-2 pl-2 text-sm">
                <li>
                  <strong className="text-dc-text">
                    Form Automation & Document Preparation:
                  </strong>{' '}
                  Extracting fields from uploaded documents and populating form inputs or generating
                  requested documents during an active user session;
                </li>
                <li>
                  <strong className="text-dc-text">Account Administration & Billing:</strong>{' '}
                  Authenticating authorised users, managing subscriptions, issuing GST invoices, and
                  providing technical support; and
                </li>
                <li>
                  <strong className="text-dc-text">
                    Security, Integrity & Legal Compliance:
                  </strong>{' '}
                  Preventing unauthorised access, detecting abuse, maintaining audit trails, and
                  complying with statutory obligations.
                </li>
              </ol>

              <div className="mt-6 space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-dc-text mb-2">
                    4.1 Itemised Notice and Consent
                  </h3>
                  <p className="text-sm">
                    Where processing relies on consent under the DPDPA, an itemised notice is
                    provided specifying the personal data to be processed and the specific purpose
                    of processing. Consent must be free, specific, informed, unconditional, and
                    unambiguous, obtained via an affirmative action without pre-ticked or bundled
                    terms. Data Principals may withdraw consent at any time (including through a
                    registered Consent Manager, where applicable) without affecting the lawfulness of
                    processing carried out prior to withdrawal.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-dc-text mb-2">
                    4.2 Children and Persons with Disability
                  </h3>
                  <p className="text-sm">
                    Where a form or application involves a child (an individual under 18 years of
                    age) or a person with a disability who has a lawful guardian, the
                    Centre/Enterprise must verify age/guardianship and obtain{' '}
                    <strong>verifiable consent of the parent or lawful guardian</strong> prior to
                    uploading or processing any personal data. We do not undertake tracking,
                    behavioural monitoring, or targeted advertising directed at children.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                5. Chrome Extension Permissions and Browser Workflow
              </h2>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">Scoped Browser Access:</strong> The
                    Expletify Chrome extension accesses active form page elements and local
                    browser/session storage solely to map extracted fields onto the user-initiated
                    form and manage the active task.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">No Background Scraping:</strong> The
                    extension does not monitor unrelated browser tabs, capture general browsing
                    history, or harvest background web activity.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">Manual Review & External Submission:</strong>{' '}
                    Under the Service workflow, the operator manually reviews all auto-filled
                    entries and submits the completed form directly to the target government,
                    institutional, or third-party portal. Once submitted, the privacy policy and
                    terms of use of that external portal govern the submitted data.
                  </div>
                </li>
              </ul>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                6. AI/OCR Processing and Third-Party Sub-Processors
              </h2>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">
                      Third-Party AI/OCR & Cloud Infrastructure:
                    </strong>{' '}
                    Uploaded documents may be transmitted to vetted third-party AI/OCR and cloud
                    service providers solely to perform optical character recognition, document
                    parsing, and structured field extraction for the active session.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">
                      Contractual Safeguards & No Model Training:
                    </strong>{' '}
                    Our sub-processors are bound by written data-processing agreements requiring
                    strict confidentiality, technical security controls, prompt deletion/non-retention
                    after transient extraction, and contractual prohibitions against using customer
                    documents or extracted personal data to train general AI models.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">Sub-Processor Updates:</strong> We may
                    engage, replace, or update AI/OCR, cloud, or security providers as necessary to
                    operate the Service, subject to equivalent contractual protections and notice
                    where required by law.
                  </div>
                </li>
              </ul>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#1E5EFF] text-white hover:bg-blue-700 shadow-sm transition-all cursor-pointer"
                >
                  <Server className="w-4 h-4" />
                  <span>[LINK TO SUB-PROCESSOR & TRANSFER DISCLOSURE]</span>
                </button>
              </div>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                7. International Data Processing
              </h2>
              <p className="text-sm">
                Where third-party AI/OCR or cloud infrastructure processes data outside India, such
                cross-border processing is conducted solely to deliver the Service, protected by
                contractual and technical safeguards, and remains subject to any restrictions or
                notifications issued by the Central Government under Section 16 of the DPDPA.
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#1E5EFF] text-white hover:bg-blue-700 shadow-sm transition-all cursor-pointer"
                >
                  <Globe className="w-4 h-4" />
                  <span>[LINK TO SUB-PROCESSOR & TRANSFER DISCLOSURE]</span>
                </button>
              </div>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                8. Storage, Retention Periods, Session Purge, and Erasure
              </h2>
              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">
                      Transient Session Processing for Form Data:
                    </strong>{' '}
                    The Service is architected so that uploaded documents and extracted form fields
                    are <strong>not permanently stored</strong> on the Company's backend servers.
                    Uploaded files and extracted data reside in the user's active browser/session for
                    the task and are purged when the operator clicks "Clear Data", initiates a new
                    form, or terminates the session.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">
                      No Unauthorised Retention of Identity Documents:
                    </strong>{' '}
                    The Company does not maintain a repository of raw government identity documents
                    (such as Aadhaar, PAN, Passport, or Voter ID copies) beyond transient
                    extraction/session execution.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">
                      Account, Billing & Statutory Log Retention:
                    </strong>
                    <ul className="mt-2 list-circle list-inside space-y-1.5 pl-3 text-dc-muted">
                      <li>
                        Account and registration details are retained while the Centre/Enterprise
                        account remains active and are erased upon account closure or withdrawal of
                        consent, unless longer retention is required by law.
                      </li>
                      <li>
                        Tax, GST, and financial billing records are retained for the period
                        mandated under Indian tax and corporate laws (typically up to{' '}
                        <strong>8 years</strong>).
                      </li>
                      <li>
                        Essential security and system audit logs are retained for at least{' '}
                        <strong>180 days</strong> (or longer where required for ongoing incident
                        investigation or legal compliance under CERT-In directions and the Information
                        Technology Act, 2000).
                      </li>
                    </ul>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">
                      Pre-Erasure Notice & Purpose Limitation:
                    </strong>{' '}
                    Once the specified purpose is no longer being served or consent is withdrawn, we
                    erase personal data and instruct relevant sub-processors to erase it—providing at
                    least <strong>48 hours' prior notice</strong> to the Data Principal before
                    scheduled erasure where required under the DPDP Rules, 2025, unless retention is
                    mandated by law.
                  </div>
                </li>
              </ul>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                9. Computer Centre and Operator Obligations, Liability, and Indemnity
              </h2>
              <div className="space-y-4 text-sm">
                <div>
                  <h3 className="font-semibold text-dc-text mb-1.5">
                    1. Lawful Collection & Authority:
                  </h3>
                  <p className="mb-2">
                    The Centre/Enterprise represents and warrants at every upload that:
                  </p>
                  <ul className="list-disc list-inside space-y-1 pl-3 text-dc-muted">
                    <li>
                      It has delivered clear, accessible notice and obtained valid, free, specific,
                      and informed consent (or verifiable parent/lawful guardian consent for a child
                      or ward with a lawful guardian) from the relevant Data Principal prior to
                      uploading any document or personal data;
                    </li>
                    <li>
                      Where an operator or applicant acts in a representative capacity, valid written
                      or verifiable legal authority exists; and
                    </li>
                    <li>
                      All uploaded documents are lawfully possessed and handled in compliance with
                      applicable statutory restrictions governing identity documents and personal data.
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-dc-text mb-1">
                    2. Operator Discipline & Local Device Security:
                  </h3>
                  <p>
                    The Centre/Enterprise is solely responsible for the conduct of its operators and
                    staff, including restricting login access to authorised personnel, maintaining
                    strong credentials, locking workstations when unattended, clicking "Clear Data"
                    immediately upon completing or abandoning a form, and ensuring local browsers
                    and devices are free from malware or unauthorised extensions.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-dc-text mb-1">
                    3. Verification Prior to Portal Submission:
                  </h3>
                  <p>
                    Expletify is an assistive automation tool only. The Centre/Enterprise and its
                    operator remain solely responsible for verifying the accuracy, completeness, and
                    legality of all extracted and auto-filled fields before submitting any form to a
                    government, educational, financial, or third-party portal, and for complying with
                    such external portals' terms.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-dc-text mb-1">
                    4. Incident Reporting & Cooperation:
                  </h3>
                  <p>
                    The Centre/Enterprise must notify the Company <strong>without undue delay (and in any event within 4 hours)</strong> upon
                    discovering any unauthorised account access, credential compromise, accidental
                    exposure, or suspected personal data breach involving the Service, and must
                    cooperate fully in investigation, mitigation, and regulatory reporting.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-dc-text mb-1">
                    5. Indemnification & Limitation of Liability:
                  </h3>
                  <p>
                    The Centre/Enterprise shall defend, indemnify, and hold harmless{' '}
                    <strong>Digital Clerk Technologies Private Limited</strong>, its affiliates,
                    directors, officers, and personnel from and against all claims, regulatory
                    proceedings, penalties, damages, losses, and reasonable legal costs arising out
                    of or relating to: (a) failure by the Centre/Enterprise or its operators to
                    provide statutory notice or obtain valid/verifiable consent; (b) unauthorised,
                    unlawful, or inaccurate document uploads or external submissions; (c) operator
                    negligence, credential sharing, or failure to purge session/local device data; or
                    (d) breach of this Policy or applicable data protection/IT laws by the
                    Centre/Enterprise or its operators. To the maximum extent permitted by law, the
                    Company shall not be liable for data exposure caused by the Centre/Enterprise's
                    or operator's breach of these obligations, compromised local devices, or
                    post-submission handling by third-party websites.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 10 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                10. Security Safeguards and Personal Data Breach Notification
              </h2>
              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">Reasonable Security Practices:</strong> We
                    implement technical and organisational safeguards aligned with industry
                    standards (including ISO/IEC 27001-aligned controls), comprising encrypted data
                    transmission (HTTPS/TLS), password hashing and complexity policies, session
                    timeouts, device/session management, and role-based access controls limited
                    strictly to authorised personnel.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">Personal Data Breach Response:</strong> In the
                    event of a personal data breach affecting data for which the Company is a Data
                    Fiduciary, we will notify affected Data Principals and the Data Protection Board
                    of India in the prescribed manner upon becoming aware of the breach, submit a
                    detailed report within <strong>72 hours</strong> (or as prescribed under the DPDP
                    Rules, 2025), and report qualifying cyber incidents to CERT-In within{' '}
                    <strong>6 hours</strong> in accordance with applicable Indian cyber-security
                    directions. Where a breach affects data processed on behalf of a
                    Centre/Enterprise, we will promptly notify the Centre/Enterprise and support its
                    statutory breach notifications.
                  </div>
                </li>
              </ul>
            </section>

            {/* Section 11 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                11. Cookies and Tracking Technologies
              </h2>
              <p className="text-sm">
                We do not use third-party advertising pixels, cross-site trackers, or behavioural
                profiling tools on the Service. We use only strictly necessary session cookies or
                local storage tokens required for authentication, security, and active form-session
                state.
              </p>
            </section>

            {/* Section 12 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                12. Rights of Data Principals
              </h2>
              <p className="text-sm mb-3">
                Subject to the DPDPA and applicable rules, Data Principals have the right to:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-sm pl-2">
                <li>
                  <strong className="text-dc-text">Access Information:</strong> Obtain a summary
                  of personal data being processed, the processing activities undertaken, and the
                  identities of all Data Fiduciaries and Data Processors with whom personal data has
                  been shared;
                </li>
                <li>
                  <strong className="text-dc-text">Correction and Erasure:</strong> Request
                  correction, completion, or updating of inaccurate or incomplete personal data, and
                  erasure of personal data no longer necessary for the purpose (except where
                  retention is required by law);
                </li>
                <li>
                  <strong className="text-dc-text">Consent Withdrawal:</strong> Withdraw consent at
                  any time through the mechanism provided by the Company or the relevant
                  Centre/Enterprise;
                </li>
                <li>
                  <strong className="text-dc-text">Nomination:</strong> Nominate another individual
                  to exercise rights under the DPDPA in the event of death or incapacity; and
                </li>
                <li>
                  <strong className="text-dc-text">Grievance Redressal:</strong> Register a grievance
                  and receive timely resolution.
                </li>
              </ol>

              <div className="mt-4 p-4 rounded-xl bg-dc-surface border border-dc-border text-xs sm:text-sm">
                <strong className="text-dc-text">Note for Walk-In / End Customers:</strong> Where
                your documents were uploaded by a Centre/Enterprise acting as Data Fiduciary, you
                may exercise your rights directly through that Centre/Enterprise or contact our
                Grievance Officer, who will coordinate with the relevant Centre/Enterprise in
                accordance with the DPDPA.
              </div>
            </section>

            {/* Section 13 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                13. Grievance Redressal and Escalation
              </h2>
              <p className="text-sm mb-4">
                For any privacy inquiry, rights request, consent withdrawal, or grievance, please
                contact our designated Grievance Officer:
              </p>

              <div className="p-5 rounded-2xl bg-dc-surface border border-dc-border space-y-2 text-sm">
                <p>
                  <strong className="text-dc-text">Grievance Officer:</strong> Ankita Phulari,
                  Director & Grievance Officer
                </p>
                <p>
                  <strong className="text-dc-text">Entity:</strong> Digital Clerk Technologies
                  Private Limited
                </p>
                <p>
                  <strong className="text-dc-text">Registered Office:</strong> 7510, Ahmedpur,
                  Latur, Maharashtra 413515
                </p>
                <p>
                  <strong className="text-dc-text">Website:</strong>{' '}
                  <a
                    href="https://expletify.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-dc-accent hover:underline font-medium"
                  >
                    Expletify.com
                  </a>
                </p>
                <p>
                  <strong className="text-dc-text">Privacy Email:</strong>{' '}
                  <a
                    href="mailto:privacy@expletify.com"
                    className="text-dc-accent hover:underline font-medium"
                  >
                    privacy@expletify.com
                  </a>
                </p>
              </div>

              <p className="mt-4 text-xs sm:text-sm text-dc-muted leading-relaxed">
                We will acknowledge grievances promptly and resolve them within{' '}
                <strong>30 days</strong> (and in no event later than the 90-day outer limit
                prescribed under the DPDP Rules, 2025). If you are not satisfied with our resolution
                or receive no response within the prescribed timeline, you have the right to file a
                complaint with the <strong>Data Protection Board of India</strong> in accordance with
                the DPDPA.
              </p>
            </section>

            {/* Section 14 */}
            <section>
              <h2 className="text-2xl font-bold text-dc-text mb-4">
                14. Communications and Updates to This Policy
              </h2>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">
                      Service & Promotional Communications:
                    </strong>{' '}
                    We may send essential account, security, billing, and service notices to your
                    registered email address. Promotional communications are sent only where
                    separate, verifiable opt-in consent has been provided, and users may opt out at
                    any time.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <div>
                    <strong className="text-dc-text">Policy Updates:</strong> We may update this
                    Policy periodically to reflect legal, technical, or operational changes. Material
                    changes will be posted on this page with an updated "Last Updated" date,
                    highlighted via a notice on Expletify.com, and notified via email to registered
                    Centres/Enterprises.
                  </div>
                </li>
              </ul>
            </section>
          </div>

          {/* Bottom Back Button & Sub-Processor Link */}
          <div className="mt-16 pt-8 border-t border-dc-border flex flex-wrap items-center justify-between gap-4">
            <button
              onClick={() => navigate('/')}
              className="text-dc-accent hover:text-dc-accent-2 text-sm font-semibold transition-colors cursor-pointer"
            >
              ← Back to Home
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
            >
              <Server className="w-4 h-4" />
              <span>View Sub-Processor & Transfer Disclosure</span>
            </button>
          </div>
        </main>

        {/* ── SUB-PROCESSOR & TRANSFER DISCLOSURE MODAL ── */}
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsModalOpen(false)}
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
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-dc-muted hover:text-dc-text hover:bg-dc-surface-2 transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-sm text-dc-muted">
                <p>
                  This page lists the third-party sub-processors that Digital Clerk Technologies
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
                    Material changes to sub-processors will be notified with at least 14 days'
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
                  onClick={() => setIsModalOpen(false)}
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

export { PrivacyPolicyPage };
