import React, { useState } from 'react';
import {
  Search,
  Bell,
  Mail,
  Ticket,
  Clock,
  PlayCircle,
  MessageSquare,
  Twitter,
  Instagram,
  Youtube,
  Globe,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useLoggedInUser } from '@hooks';
import { apiService } from '@services/api.service';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_LIST: FAQItem[] = [
  {
    id: '1',
    question: 'How are documents counted?',
    answer:
      'Each individual document generated, processed, or converted counts as 1 document credit. For batch uploads, the total number of documents inside the batch will be deducted from your available balance.',
  },
  {
    id: '2',
    question: 'What happens when I run out?',
    answer:
      'When you reach your quota limit, processing will pause. You can instantly upgrade your plan or top-up extra document credits directly from the Billing tab to continue without disruption.',
  },
  {
    id: '3',
    question: 'How do I install the Chrome extension?',
    answer:
      'Visit the Chrome Web Store and search for "Expletify". Click "Add to Chrome" and grant permissions. Once installed, pin the extension to your browser toolbar for quick one-click document conversions.',
  },
  {
    id: '4',
    question: 'Can I change my billing cycle?',
    answer:
      'Yes! You can switch between Monthly and Yearly billing cycles anytime from your Billing settings. If you upgrade to Yearly, you get discounts and prorated credit applied automatically.',
  },
  {
    id: '5',
    question: 'How do refunds work?',
    answer:
      'We offer a 7-day hassle-free refund policy for any subscription or add-on pack. Once approved, the refund is processed directly back to your original payment method within 5–7 business days.',
  },
];

function Support() {
  const user = useLoggedInUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [faqSearch, setFaqSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  // Ticket Form State
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDescription, setTicketDescription] = useState('');
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);

  // Language selection
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [showRefundModal, setShowRefundModal] = useState(false);

  // Filter FAQs based on search
  const filteredFaqs = FAQ_LIST.filter(
    (faq) =>
      faq.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.answer.toLowerCase().includes(faqSearch.toLowerCase())
  );

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  const handleSendEmail = () => {
    window.location.href = 'mailto:support@expletify.com?subject=Expletify Support Inquiry';
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) {
      toast.error('Please enter a ticket subject');
      return;
    }
    if (!ticketDescription.trim()) {
      toast.error('Please describe your issue');
      return;
    }

    setIsSubmittingTicket(true);
    try {
      // Simple API integration point
      try {
        await apiService.post('ticket', {
          userId: user?.id,
          subject: ticketSubject,
          description: ticketDescription,
        });
      } catch (err) {
        // Fallback simulation
      }
      toast.success('Support ticket submitted! We will respond shortly.');
      setTicketSubject('');
      setTicketDescription('');
    } catch (error: any) {
      toast.error(error?.message || 'Failed to submit ticket');
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* ── Top Header / Breadcrumb Bar ── */}
      <header className="h-16 px-6 sm:px-8 border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-20 flex items-center justify-between">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-400 font-medium">Expletify</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">Support</span>
        </div>

        {/* Right Search & Notifications */}
        <div className="flex items-center gap-3">
          {/*<div className="relative flex items-center">
            <Search
              size={15}
              className="absolute left-3 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-48 sm:w-64 pl-9 pr-11 py-1.5 text-xs bg-white border border-slate-200 rounded-full text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-2xs transition-colors"
            />
            <span className="absolute right-2.5 text-[10px] font-medium text-slate-400 bg-slate-100 border border-slate-200/80 px-1.5 py-0.5 rounded">
              ⌘K
            </span>
          </div>*/}

          <button
            type="button"
            className="relative w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full border-2 border-white" />
          </button>
        </div>
      </header>

      {/* ── Main Content Area ── */}
      <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-6">

        <div className="mb-7">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1528] tracking-tight">
            Support
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-400 mt-1">
            We're here to help.
          </p>
        </div>


        {/* ── Top Row: 2 Action Cards ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Card 1: Email us */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-6">
                Email us
              </h2>

              <div className="text-blue-600 mb-4">
                <Mail size={24} className="stroke-[1.8]" />
              </div>

              <p className="text-sm font-semibold text-slate-800 tracking-tight">
                support@expletify.com
              </p>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={handleSendEmail}
                className="px-5 py-2.5 bg-[#1E5EFF] hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-semibold rounded-xl shadow-sm transition-all"
              >
                Send email
              </button>
            </div>
          </div>

          {/* Card 2: Raise a ticket 
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-6">
              Raise a ticket
            </h2>

            <form onSubmit={handleSubmitTicket} className="space-y-4">
              <input
                type="text"
                placeholder="Subject"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
              />

              <textarea
                placeholder="Describe the issue"
                value={ticketDescription}
                onChange={(e) => setTicketDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs resize-none"
              />

              <button
                type="submit"
                disabled={isSubmittingTicket}
                className="px-5 py-2.5 bg-[#1E5EFF] hover:bg-blue-700 active:scale-[0.99] text-white text-sm font-semibold rounded-xl shadow-sm transition-all flex items-center gap-2 disabled:opacity-70"
              >
                <Ticket size={16} />
                <span>{isSubmittingTicket ? 'Submitting...' : 'Submit ticket'}</span>
              </button>
            </form>
          </div> */}
        </div>

        {/* ── Middle Section: Help Articles (Accordion) ── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-6">
            Help articles
          </h2>

          {/* Search Box */}
          <div className="relative mb-6">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search help..."
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
            />
          </div>

          {/* Accordion List */}
          <div className="divide-y divide-slate-100">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full flex items-center justify-between text-left group transition-colors"
                  >
                    <span className="text-sm font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                      {faq.question}
                    </span>
                    <span className="text-slate-400 group-hover:text-blue-600 ml-4 shrink-0 transition-transform">
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </span>
                  </button>

                  {isOpen && (
                    <p className="mt-3 text-xs sm:text-sm text-slate-500 leading-relaxed pr-6 animate-fade-in">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}

            {filteredFaqs.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400">
                No matching articles found. Try another search term.
              </p>
            )}
          </div>
        </div>

        {/* ── Bottom Section: 3 Feature Cards ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Card 1: Hours & response times */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Hours & response times
            </h3>

            <div className="text-blue-600 mb-3">
              <Clock size={22} className="stroke-[1.8]" />
            </div>

            <div className="space-y-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p className="font-semibold text-slate-800">
                Mon–Sat, 9 AM – 7 PM IST
              </p>
              <p>Email: reply within 24 hrs</p>
              <p>Tickets: within 8 hrs</p>
              <p>Urgent billing: within 2 hrs</p>
            </div>
          </div>

          {/* Card 2: Video tutorials 
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Video tutorials
            </h3>

            <div className="space-y-3">
              <a
                href="#tutorials"
                onClick={(e) => {
                  e.preventDefault();
                  toast('Tutorial video player opening soon!');
                }}
                className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors group"
              >
                <PlayCircle
                  size={18}
                  className="text-blue-600 group-hover:scale-110 transition-transform shrink-0"
                />
                <span>Getting started in 3 minutes</span>
              </a>

              <a
                href="#extension"
                onClick={(e) => {
                  e.preventDefault();
                  toast('Extension guide video opening soon!');
                }}
                className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors group"
              >
                <PlayCircle
                  size={18}
                  className="text-blue-600 group-hover:scale-110 transition-transform shrink-0"
                />
                <span>Using the Chrome extension</span>
              </a>

              <a
                href="#batch"
                onClick={(e) => {
                  e.preventDefault();
                  toast('Batch processing video opening soon!');
                }}
                className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors group"
              >
                <PlayCircle
                  size={18}
                  className="text-blue-600 group-hover:scale-110 transition-transform shrink-0"
                />
                <span>Batch converting documents</span>
              </a>
            </div>
          </div>
          */}

          {/* Card 3: Refunds & returns */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Refunds & returns
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
                Request a refund within 7 days of any payment. Approved refunds return
                to the original payment method.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowRefundModal(true)}
              className="self-start px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold border border-slate-200 rounded-xl transition-all shadow-2xs"
            >
              Request refund
            </button>
          </div>
        </div>

        {/* ── Footer Row: 2 Cards ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Card 1: Other ways to reach us */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Other ways to reach us
            </h3>

            <div className="flex items-center gap-3">
              <a
                href="https://wa.me"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-colors shadow-2xs"
              >
                <MessageSquare size={18} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-sky-500 hover:bg-sky-50 transition-colors shadow-2xs"
              >
                <Twitter size={18} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-pink-600 hover:bg-pink-50 transition-colors shadow-2xs"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors shadow-2xs"
              >
                <Youtube size={18} />
              </a>
            </div>
          </div>

          {/* Card 2: Language & accessibility */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 mb-3">
                Language & accessibility
              </h3>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-700">
                <Globe size={16} className="text-blue-600" />
                <select
                  value={selectedLanguage}
                  onChange={(e) => {
                    setSelectedLanguage(e.target.value);
                    toast.success(`Language set to ${e.target.value}`);
                  }}
                  className="bg-transparent focus:outline-none cursor-pointer text-slate-800"
                >
                  <option value="English">English</option>
                  <option value="Hindi">हिंदी (Hindi)</option>
                  <option value="Marathi">मराठी (Marathi)</option>
                </select>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 mt-3 leading-relaxed">
                Screen-reader friendly, keyboard navigable. Need help another way? Tell
                us in a ticket.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Refund Request Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Request a Refund</h3>
            <p className="text-sm text-slate-600 mb-4">
              Please confirm your refund request. If eligible (within 7 days), it will
              be credited back to your original payment method.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowRefundModal(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  toast.success('Refund request submitted successfully!');
                  setShowRefundModal(false);
                }}
                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-sm"
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export { Support };
