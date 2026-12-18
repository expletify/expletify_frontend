import React from 'react';
import {
  FileText,
  ShieldAlert,
  AlertTriangle,
  Scale,
  Users,
  Server,
  Lock,
  Building2,
  Mail,
  MapPin,
  CheckCircle2,
  ExternalLink,
  Info,
} from 'lucide-react';

interface TermsContentProps {
  onOpenSubProcessors?: () => void;
  isModalView?: boolean;
}

export function TermsContent({ onOpenSubProcessors, isModalView = false }: TermsContentProps) {
  return (
    <div className={`space-y-10 leading-relaxed ${isModalView ? 'text-sm' : 'text-base'}`}>
      {/* ── SECTION 1: ACCEPTANCE OF TERMS ── */}
      <section id="section-1" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">1.</span> Acceptance of Terms
        </h2>
        <div className="space-y-3 text-dc-muted">
          <p>
            These Terms and Conditions (&quot;Terms&quot;) constitute a legally binding agreement
            between <strong className="text-dc-text">Digital Clerk Technologies Private Limited</strong>,
            a company incorporated under the Companies Act, 2013 with its registered office in Ahmedpur, Latur, Maharashtra 413515, India (&quot;Company&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;),
            operating <strong className="text-dc-text">Expletify</strong>, and you (&quot;Centre /
            Enterprise&quot;, &quot;User&quot;, or &quot;you&quot;) governing your access to and use of
            the Expletify website (
            <a
              href="https://expletify.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-dc-accent hover:underline inline-flex items-center gap-1 font-medium"
            >
              https://expletify.com <ExternalLink className="w-3.5 h-3.5" />
            </a>
            ), web application, admin dashboard, Chrome browser extension, and related services
            (collectively, the &quot;Service&quot;).
          </p>
          <p>
            By creating an account, installing the Chrome extension, or accessing or using the
            Service, you confirm that you are at least 18 years of age, have the legal authority to
            bind yourself or the computer centre/enterprise you represent, and agree to be bound by
            these Terms, our Privacy Policy, and our Sub-Processor List. If you do not agree with
            any part of these Terms, you must not access or use the Service.
          </p>
        </div>
      </section>

      {/* ── SECTION 2: DESCRIPTION OF SERVICE ── */}
      <section id="section-2" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">2.</span> Description of Service
        </h2>
        <div className="space-y-4 text-dc-muted">
          <p>
            Expletify is an assistive, AI-powered productivity and form-automation software platform
            designed for computer centres, service operators, and enterprises. The Service includes:
          </p>
          <ul className="space-y-2.5 pl-2">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-dc-accent shrink-0 mt-1" />
              <span>
                <strong className="text-dc-text">Transient document scanning & extraction:</strong>{' '}
                Structured field extraction from uploaded customer documents using Optical Character
                Recognition (OCR) and Artificial Intelligence (AI).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-dc-accent shrink-0 mt-1" />
              <span>
                <strong className="text-dc-text">Session-based form field mapping & auto-filling:</strong>{' '}
                Automated field filling on supported web forms via the Expletify Chrome browser extension.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-dc-accent shrink-0 mt-1" />
              <span>
                <strong className="text-dc-text">Account & workflow management:</strong> Account
                administration, subscription management, usage quota tracking, and form-filling
                workflow tools.
              </span>
            </li>
          </ul>

          {/* No Government Affiliation Box */}
          <div className="p-4 sm:p-5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-dc-text space-y-2">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm sm:text-base">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>No Government Affiliation</span>
            </div>
            <p className="text-xs sm:text-sm text-dc-muted leading-relaxed">
              Expletify is an independent private software tool. Neither Digital Clerk Technologies
              Private Limited nor Expletify is affiliated with, endorsed by, sponsored by, or
              authorized by any central, state, or local government department, ministry, authority,
              or public portal.
            </p>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: USER ACCOUNTS AND SECURITY ── */}
      <section id="section-3" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">3.</span> User Accounts and Security
        </h2>
        <div className="space-y-3 text-dc-muted">
          <ul className="space-y-3 pl-2">
            <li className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-dc-accent shrink-0 mt-2.5" />
              <div>
                <strong className="text-dc-text">Accurate Registration:</strong> When you create an
                account, you must provide accurate, complete, and current business and contact
                information (including valid GST details, where applicable) and keep such information
                updated.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-dc-accent shrink-0 mt-2.5" />
              <div>
                <strong className="text-dc-text">Single-Centre / Authorised Seat Use:</strong> Accounts
                are licensed strictly to the registered Centre/Enterprise and its authorised
                personnel. Sharing login credentials across multiple independent centres or
                unauthorised third parties is strictly prohibited and may result in immediate
                suspension or termination.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-dc-accent shrink-0 mt-2.5" />
              <div>
                <strong className="text-dc-text">Credential &amp; Device Security:</strong> You are
                solely responsible for maintaining the confidentiality of your password and
                authentication tokens, restricting workstation access to authorised staff, locking
                unattended terminals, and ensuring your local computers and browsers are free from
                malware or unauthorised extensions. You must notify us immediately (and within 4
                hours) upon discovering any unauthorised access or security compromise involving
                your account.
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* ── SECTION 4: DATA PROTECTION, WALK-IN CUSTOMER CONSENT, & OPERATOR OBLIGATIONS ── */}
      <section id="section-4" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">4.</span> Data Protection, Walk-In Customer Consent, and
          Operator Obligations
        </h2>
        <div className="space-y-4 text-dc-muted">
          <p>
            Your use of the Service is governed by our Privacy Policy, our Sub-Processor List, and
            India&apos;s Digital Personal Data Protection Act, 2023 (&quot;DPDPA&quot;). Where you
            upload documents or personal data belonging to walk-in or end customers (&quot;Data
            Principals&quot;), you act as the <strong className="text-dc-text">Data Fiduciary</strong>{' '}
            and the Company acts strictly as a <strong className="text-dc-text">Data Processor</strong>{' '}
            on your instructions.
          </p>

          <p className="font-medium text-dc-text">
            At every document upload and form-filling session, you represent, warrant, and covenant
            that:
          </p>

          <div className="grid grid-cols-1 gap-3.5 pt-1">
            <div className="p-4 rounded-xl bg-dc-surface border border-dc-border space-y-1.5">
              <div className="flex items-center gap-2 text-dc-accent font-semibold text-sm">
                <span className="w-6 h-6 rounded-full bg-dc-accent/10 flex items-center justify-center text-xs font-bold">
                  1
                </span>
                <span>Valid Notice &amp; Consent</span>
              </div>
              <p className="text-xs sm:text-sm text-dc-muted pl-8 leading-relaxed">
                You have provided clear, accessible notice to the Data Principal (including
                disclosure of transient AI/OCR and cloud sub-processing) and obtained valid, free,
                specific, informed, and unambiguous consent—or verifiable consent of a parent/lawful
                guardian where the individual is under 18 years of age or a person with a
                disability—prior to uploading their documents or personal data into Expletify.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-dc-surface border border-dc-border space-y-1.5">
              <div className="flex items-center gap-2 text-dc-accent font-semibold text-sm">
                <span className="w-6 h-6 rounded-full bg-dc-accent/10 flex items-center justify-center text-xs font-bold">
                  2
                </span>
                <span>Lawful Possession &amp; Authority</span>
              </div>
              <p className="text-xs sm:text-sm text-dc-muted pl-8 leading-relaxed">
                You lawfully possess all uploaded identity, financial, or personal records (such as
                Aadhaar, PAN, Passport, Voter ID, or certificates) and hold valid authority to
                submit forms on the Data Principal&apos;s behalf.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-dc-surface border border-dc-border space-y-1.5">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-sm">
                <span className="w-6 h-6 rounded-full bg-rose-500/10 flex items-center justify-center text-xs font-bold text-rose-600">
                  3
                </span>
                <span>Mandatory Session Purge (&quot;Clear Data&quot;)</span>
              </div>
              <p className="text-xs sm:text-sm text-dc-muted pl-8 leading-relaxed">
                Because Expletify processes uploaded documents transiently in your active browser
                session without permanent server storage, you must click &quot;Clear Data&quot; (or
                close/terminate the session) immediately after completing or abandoning each
                customer&apos;s form so personal data does not remain accessible on your local screen
                or browser.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-dc-surface border border-dc-border space-y-1.5">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold text-sm">
                <span className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-xs font-bold text-blue-600">
                  4
                </span>
                <span>Mandatory Human Review Before Submission</span>
              </div>
              <p className="text-xs sm:text-sm text-dc-muted pl-8 leading-relaxed">
                Expletify is an assistive automation tool only. You and your operators are solely
                responsible for manually reviewing and verifying the accuracy, completeness, and
                legality of every auto-filled field before clicking &quot;Submit&quot; on any
                government, educational, financial, or third-party portal, and for complying with
                that portal&apos;s own terms of use.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 5: ACCEPTABLE USE ── */}
      <section id="section-5" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">5.</span> Acceptable Use
        </h2>
        <div className="space-y-3 text-dc-muted">
          <p>You agree not to use the Service to:</p>
          <ul className="space-y-2.5 pl-2">
            {[
              'Violate any applicable Indian or international law, regulation, or government portal terms of service;',
              'Upload forged, tampered, fraudulent, illegal, or unauthorised documents;',
              'Bypass, circumvent, or interfere with CAPTCHAs, authentication controls, rate limits, or security mechanisms of any third-party or government website;',
              'Attempt to gain unauthorised access to other user accounts, servers, admin dashboards, or underlying AI/OCR APIs;',
              'Reverse engineer, decompile, disassemble, scrape, or extract the source code, prompts, or underlying models of the Service;',
              'Transmit viruses, malware, or destructive code; or',
              'Resell, sub-license, or white-label the Service without our prior written consent.',
            ].map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-1" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── SECTION 6: INTELLECTUAL PROPERTY ── */}
      <section id="section-6" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">6.</span> Intellectual Property
        </h2>
        <div className="space-y-3 text-dc-muted">
          <p>
            The Service, including its software, Chrome extension, admin dashboard, user interface,
            workflows, algorithms, text, graphics, logos, and trademarks (&quot;Expletify&quot;), is
            and shall remain the exclusive property of{' '}
            <strong className="text-dc-text">Digital Clerk Technologies Private Limited</strong> and its
            licensors, protected under the Copyright Act, 1957, the Trade Marks Act, 1999, and
            international intellectual property laws.
          </p>
          <p>
            Nothing in these Terms grants you any right, title, or interest in the Service other
            than a limited, non-exclusive, non-transferable, revocable license to use the Service
            during your active subscription in accordance with these Terms.
          </p>
        </div>
      </section>

      {/* ── SECTION 7: USER CONTENT, TRANSIENT PROCESSING, & SUB-PROCESSORS ── */}
      <section id="section-7" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">7.</span> User Content, Transient Processing, and
          Sub-Processors
        </h2>
        <div className="space-y-4 text-dc-muted">
          <div className="space-y-2">
            <h3 className="font-semibold text-dc-text text-sm sm:text-base">
              Ownership &amp; Transient License
            </h3>
            <p>
              You (or the respective Data Principal) retain full ownership of all documents and data
              uploaded to the Service (&quot;User Content&quot;). By uploading User Content, you grant
              Digital Clerk Technologies Private Limited a strictly limited, temporary,
              non-exclusive license to transmit, parse, extract, and process such User Content
              transiently during your active session solely for the purpose of delivering the
              Service to you in accordance with our Privacy Policy.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-dc-text text-sm sm:text-base">
              Authorised Sub-Processors
            </h3>
            <p>
              You acknowledge and authorise the Company to engage vetted third-party cloud hosting
              and AI/OCR infrastructure providers (currently{' '}
              <strong className="text-dc-text">
                Square Brothers Info Tech Pvt. Ltd., Google LLC, Cerebras Systems Inc., and Render
                Services, Inc.
              </strong>
              , as detailed on our Sub-Processor List) to deliver the Service. Material updates to
              our sub-processors will be notified via email to registered Centres/Enterprises and
              updated on the Sub-Processor List with at least 14 days&apos; notice.
            </p>
          </div>

          {onOpenSubProcessors && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenSubProcessors}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-semibold text-xs sm:text-sm border border-blue-600/20 transition-colors cursor-pointer"
              >
                <Server className="w-4 h-4" />
                <span>View Full Sub-Processor List &amp; Transfer Safeguards</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ── SECTION 8: SUBSCRIPTIONS, PAYMENTS, TAXES, & REFUNDS ── */}
      <section id="section-8" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">8.</span> Subscriptions, Payments, Taxes, and Refunds
        </h2>
        <div className="space-y-3 text-dc-muted">
          <ul className="space-y-3 pl-2">
            <li className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-dc-accent shrink-0 mt-2.5" />
              <div>
                <strong className="text-dc-text">Billing &amp; Plans:</strong> Paid features of the
                Service are billed in advance on a recurring subscription or usage-plan basis as
                selected at checkout.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-dc-accent shrink-0 mt-2.5" />
              <div>
                <strong className="text-dc-text">Taxes (GST):</strong> All subscription fees are stated
                exclusive of applicable Goods and Services Tax (GST) unless explicitly specified
                otherwise. Valid GST invoices will be issued based on the billing details provided in
                your account.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-dc-accent shrink-0 mt-2.5" />
              <div>
                <strong className="text-dc-text">Fee Modifications:</strong> We reserve the right to
                revise subscription fees upon providing at least 15 days&apos; prior notice via email
                or in-app notification. Continued use of the Service after the price change takes
                effect constitutes acceptance of the revised fees.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-dc-accent shrink-0 mt-2.5" />
              <div>
                <strong className="text-dc-text">Cancellations &amp; Refunds:</strong> You may cancel
                your subscription renewal at any time from your account settings or by contacting
                support prior to the next billing date. Except where required by applicable law or
                explicitly stated in a written promotional offer, subscription fees already paid are
                non-refundable once a billing cycle has commenced, and no partial refunds or credits
                are issued for unused time within an active billing period.
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* ── SECTION 9: TERMINATION AND SUSPENSION ── */}
      <section id="section-9" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">9.</span> Termination and Suspension
        </h2>
        <div className="space-y-3 text-dc-muted">
          <p>
            We may suspend or terminate your access to the Service immediately, without prior notice
            or liability, if we reasonably determine that you have breached these Terms (including
            Section 4 or Section 5), engaged in fraudulent activity, failed to pay applicable fees,
            or created a security or legal risk for the Company or third parties.
          </p>
          <p>
            Upon termination, your license to use the Service ceases immediately, and you must
            uninstall the Expletify Chrome extension and clear all local session data. Sections 4,
            6, 10, 11, 12, and 13 shall survive termination.
          </p>
        </div>
      </section>

      {/* ── SECTION 10: INDEMNIFICATION ── */}
      <section id="section-10" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">10.</span> Indemnification
        </h2>
        <div className="space-y-3 text-dc-muted">
          <p>
            You agree to defend, indemnify, and hold harmless{' '}
            <strong className="text-dc-text">Digital Clerk Technologies Private Limited</strong>, its
            directors, officers, employees, affiliates, and agents from and against any and all
            claims, regulatory investigations, penalties (including under the DPDPA or Information
            Technology Act, 2000), damages, losses, liabilities, and reasonable legal fees arising
            out of or relating to:
          </p>
          <ol className="space-y-2 pl-2">
            {[
              "Your or your operators' failure to provide statutory privacy notice or obtain valid/verifiable consent from a Data Principal prior to uploading documents;",
              'Any inaccurate, incomplete, forged, or unlawful document uploads or external portal submissions made using your account;',
              'Operator negligence, credential sharing, or failure to clear session data from local browsers/devices; or',
              "Your breach of these Terms or violation of any third-party portal's terms of use or applicable law.",
            ].map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-dc-accent font-semibold text-xs mt-1">{idx + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── SECTION 11: DISCLAIMER OF WARRANTIES ── */}
      <section id="section-11" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">11.</span> Disclaimer of Warranties
        </h2>
        <div className="space-y-4 text-dc-muted">
          <div className="p-4 rounded-xl bg-dc-surface border border-dc-border text-xs sm:text-sm font-mono uppercase tracking-wide leading-relaxed text-dc-text">
            THE SERVICE IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS
            WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY, INCLUDING
            IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, ACCURACY,
            NON-INFRINGEMENT, OR UNINTERRUPTED AVAILABILITY.
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-dc-text space-y-2">
            <h3 className="font-semibold text-sm sm:text-base text-amber-600 dark:text-amber-400 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>AI/OCR Accuracy Disclaimer</span>
            </h3>
            <p className="text-xs sm:text-sm text-dc-muted leading-relaxed">
              Automated extraction and field mapping rely on probabilistic AI/OCR technologies
              whose accuracy depends on document scan quality, handwriting, formatting, and target
              portal structure. Digital Clerk Technologies Private Limited does not warrant that
              extracted or auto-filled data will be 100% error-free and shall bear no responsibility
              for rejected applications, financial penalties, missed deadlines, or errors resulting
              from your failure to verify fields prior to portal submission.
            </p>
          </div>
        </div>
      </section>

      {/* ── SECTION 12: LIMITATION OF LIABILITY ── */}
      <section id="section-12" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">12.</span> Limitation of Liability
        </h2>
        <div className="space-y-4 text-dc-muted">
          <p>To the maximum extent permitted by applicable Indian law:</p>
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-dc-surface border border-dc-border space-y-1">
              <h4 className="font-semibold text-dc-text text-sm">
                1. Exclusion of Consequential Damages
              </h4>
              <p className="text-xs sm:text-sm text-dc-muted leading-relaxed">
                In no event shall Digital Clerk Technologies Private Limited, its directors,
                employees, partners, or sub-processors be liable for any indirect, incidental,
                special, consequential, exemplary, or punitive damages, including loss of profits,
                business interruption, loss of goodwill, data exposure caused by compromised local
                devices, or post-submission handling by third-party portals.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-dc-surface border border-dc-border space-y-1">
              <h4 className="font-semibold text-dc-text text-sm">2. Aggregate Liability Cap</h4>
              <p className="text-xs sm:text-sm text-dc-muted leading-relaxed">
                Our total cumulative liability arising out of or relating to these Terms or your use
                of the Service—whether in contract, tort, negligence, or otherwise—shall not exceed
                the total subscription fees actually paid by you to Digital Clerk Technologies
                Private Limited during the{' '}
                <strong className="text-dc-text">three (3) months</strong> immediately preceding the
                event giving rise to the claim (or <strong className="text-dc-text">INR 1,000</strong>
                , whichever is higher).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 13: GOVERNING LAW AND DISPUTE RESOLUTION ── */}
      <section id="section-13" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">13.</span> Governing Law and Dispute Resolution
        </h2>
        <div className="space-y-3 text-dc-muted">
          <p>
            These Terms shall be governed by and construed in accordance with the laws of{' '}
            <strong className="text-dc-text">India</strong>, without regard to conflict-of-law
            principles. Any dispute, claim, or controversy arising out of or relating to these Terms
            or the Service shall be subject to the exclusive jurisdiction of the competent courts in{' '}
            <strong className="text-dc-text">Pune, Maharashtra, India</strong>.
          </p>
        </div>
      </section>

      {/* ── SECTION 14: CHANGES TO TERMS ── */}
      <section id="section-14" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">14.</span> Changes to Terms
        </h2>
        <div className="space-y-3 text-dc-muted">
          <p>
            We reserve the right to modify or replace these Terms at any time. If a revision is
            material, we will provide at least{' '}
            <strong className="text-dc-text">15 to 30 days&apos; notice</strong> via email or an in-app
            notice prior to the new terms taking effect. Your continued access to or use of the
            Service after the updated Terms become effective constitutes your binding acceptance of
            the revised Terms.
          </p>
        </div>
      </section>

      {/* ── SECTION 15: CONTACT INFORMATION ── */}
      <section id="section-15" className="scroll-mt-24">
        <h2 className="text-xl sm:text-2xl font-bold text-dc-text mb-4 flex items-center gap-2">
          <span className="text-dc-accent">15.</span> Contact Information
        </h2>
        <div className="space-y-4 text-dc-muted">
          <p>
            For questions, billing inquiries, privacy matters, or legal notices regarding these
            Terms and Conditions, please contact:
          </p>
          <div className="p-5 rounded-2xl bg-dc-surface border border-dc-border space-y-3 text-xs sm:text-sm">
            <div className="flex items-start gap-3">
              <Building2 className="w-4 h-4 text-dc-accent shrink-0 mt-0.5" />
              <div>
                <span className="text-dc-faint text-xs block">Company</span>
                <span className="font-semibold text-dc-text">
                  Digital Clerk Technologies Private Limited
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-dc-accent shrink-0 mt-0.5" />
              <div>
                <span className="text-dc-faint text-xs block">Registered Office</span>
                <span className="font-medium text-dc-text">
                  7510, Ahmedpur, Latur, Maharashtra 413515
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-dc-accent shrink-0 mt-0.5" />
              <div>
                <span className="text-dc-faint text-xs block">Support Email</span>
                <a
                  href="mailto:support@expletify.com"
                  className="font-medium text-dc-accent hover:underline"
                >
                  support@expletify.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-dc-faint text-xs block">Privacy / Grievance Email</span>
                <a
                  href="mailto:privacy@expletify.com"
                  className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  privacy@expletify.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
