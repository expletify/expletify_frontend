import React, { useState } from 'react';
import { ArrowDownToLine, AlertCircle, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  date: string;
  amount: string;
  status: 'Paid' | 'Refunded' | 'Pending' | 'Failed';
  downloadUrl?: string;
}

export interface RefundStatusInfo {
  invoiceNumber: string;
  amount: string;
  refundedDate: string;
  method: string;
}

export interface CancelSubscriptionInfo {
  accessUntil: string;
}

export interface InvoicesSectionProps {
  invoices?: InvoiceItem[];
  billingAddress?: string;
  refundInfo?: RefundStatusInfo;
  cancelInfo?: CancelSubscriptionInfo;
  onDownloadInvoice?: (invoice: InvoiceItem) => void;
  onCancelSubscription?: () => void;
}

const DEFAULT_INVOICES: InvoiceItem[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2025-1018',
    date: 'Oct 18, 2025',
    amount: '₹4,999',
    status: 'Paid',
  },
  {
    id: '2',
    invoiceNumber: 'INV-2024-1018',
    date: 'Oct 18, 2024',
    amount: '₹4,499',
    status: 'Paid',
  },
  {
    id: '3',
    invoiceNumber: 'INV-2024-0412',
    date: 'Apr 12, 2024',
    amount: '₹499',
    status: 'Refunded',
  },
];

const DEFAULT_REFUND_INFO: RefundStatusInfo = {
  invoiceNumber: 'INV-2024-0412',
  amount: '₹499',
  refundedDate: 'Apr 18, 2024',
  method: 'UPI',
};

const DEFAULT_CANCEL_INFO: CancelSubscriptionInfo = {
  accessUntil: 'Oct 18, 2026',
};

const DEFAULT_BILLING_ADDRESS =
  'Sharma Computer Center, 14 MG Road, Indiranagar, Bengaluru, KA 560038';

export const InvoicesSection: React.FC<InvoicesSectionProps> = ({
  invoices = DEFAULT_INVOICES,
  billingAddress = DEFAULT_BILLING_ADDRESS,
  refundInfo = DEFAULT_REFUND_INFO,
  cancelInfo = DEFAULT_CANCEL_INFO,
  onDownloadInvoice,
  onCancelSubscription,
}) => {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);

  const handleDownload = (invoice: InvoiceItem) => {
    if (onDownloadInvoice) {
      onDownloadInvoice(invoice);
      return;
    }

    toast.success(`Downloading invoice ${invoice.invoiceNumber}.pdf`);
    // Simulated invoice download trigger
    const element = document.createElement('a');
    const file = new Blob(
      [
        `Invoice: ${invoice.invoiceNumber}\nDate: ${invoice.date}\nAmount: ${invoice.amount}\nStatus: ${invoice.status}\nBilling Address: ${billingAddress}`,
      ],
      { type: 'text/plain' }
    );
    element.href = URL.createObjectURL(file);
    element.download = `${invoice.invoiceNumber}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleConfirmCancel = async () => {
    setCancelling(true);
    try {
      if (onCancelSubscription) {
        await onCancelSubscription();
      }
      setIsCancelled(true);
      setShowCancelModal(false);
      toast.success(
        `Subscription cancelled. You will keep access until ${cancelInfo.accessUntil}.`
      );
    } catch {
      toast.error('Failed to cancel subscription. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mt-8">
        {/* ── Left Column: Invoices Table ── */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900 mb-5">Invoices</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                  <th className="pb-3.5 pr-4 font-semibold text-slate-600">Invoice</th>
                  <th className="pb-3.5 px-4 font-semibold text-slate-600">Date</th>
                  <th className="pb-3.5 px-4 font-semibold text-slate-600">Amount</th>
                  <th className="pb-3.5 px-4 font-semibold text-slate-600">Status</th>
                  <th className="pb-3.5 pl-4 text-right">
                    <span className="sr-only">Download</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-slate-50/60 transition-colors group"
                  >
                    <td className="py-3.5 pr-4 font-medium text-slate-800">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{inv.date}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {inv.amount}
                    </td>
                    <td className="py-3.5 px-4">
                      {inv.status === 'Paid' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                          Paid
                        </span>
                      ) : inv.status === 'Refunded' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                          Refunded
                        </span>
                      ) : inv.status === 'Pending' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          Pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDownload(inv)}
                        title={`Download ${inv.invoiceNumber}`}
                        className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <ArrowDownToLine size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Billing Address Footer */}
          {/* <div className="pt-5 mt-6 border-t border-slate-100 text-xs text-slate-500">
            <span className="text-slate-400">Billing address: </span>
            <span className="text-slate-600 font-medium">{billingAddress}</span>
          </div> */}
        </div>

        {/* ── Right Column: Refund Status & Cancel Subscription ── */}
        <div className="lg:col-span-4 space-y-6">
          {/* Refund Status Card 
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Refund status
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-800">
              {refundInfo.invoiceNumber} — {refundInfo.amount}
            </p>
            <p className="text-xs font-medium text-emerald-600 mt-1">
              Refunded to {refundInfo.method} on {refundInfo.refundedDate}
            </p>
          </div>
          */}

          {/* Cancel Subscription Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Cancel subscription
            </h3>
            {/* <p className="text-xs text-slate-500 leading-relaxed">
              {isCancelled
                ? `Cancellation scheduled. You keep access until ${cancelInfo.accessUntil}. No further charges.`
                : `You keep access until ${cancelInfo.accessUntil}. No further charges.`}
            </p>
            */}

            <div className="mt-4">
              {isCancelled ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">
                  <Check size={14} /> Cancelled
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="px-4 py-2 text-xs font-semibold text-red-600 bg-white border border-red-200 rounded-xl hover:bg-red-50 hover:border-red-300 transition-colors shadow-2xs"
                >
                  Cancel plan
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Cancel Plan Confirmation Modal ── */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-6 relative">
            <button
              type="button"
              onClick={() => setShowCancelModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertCircle size={22} />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Cancel Subscription?
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Are you sure you want to cancel your active plan?
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-3.5 mb-5">
              You will continue to have full access to all your features and document credits until{' '}
              <span className="font-bold text-slate-900">
                {cancelInfo.accessUntil}
              </span>
              . After that date, your plan will not renew.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Keep my plan
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs transition-colors disabled:opacity-60"
              >
                {cancelling ? 'Cancelling...' : 'Confirm cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
