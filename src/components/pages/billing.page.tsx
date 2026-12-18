import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Smartphone,
  CreditCard,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useQuery, useQueryClient } from 'react-query';
import { apiService } from '@services/api.service';
import { useLoggedInUser } from '@hooks';
import { Loader } from '@components/molecules/loader/loader.mol';
import { InvoicesSection } from '@components/organisms/billing';
import {
  SubscriptionPlanResponseDTO,
  SubscriptionPlan as ApiSubscriptionPlan,
} from '@dto/response/subscription-plan-response.dto';
import { PaymentServiceResponseDTO } from '@dto/response/payment-response.dto';
import { VerifyPaymentRequestDTO } from '@dto/request/verify-payment-request.dto';
import { VerifyPaymentResponseDTO } from '@dto/response/verify-payment-response.dto';
import { DashboardSummaryResponse } from './dashboard.page';

declare var Razorpay: any;

export interface BillingPlanItem {
  id: string;
  name: string;
  priceDisplay: string;
  pricePeriod: string;
  priceRaw: number;
  documentsCount: number;
  documentsDisplay: string;
  features: string[];
  isCurrent?: boolean;
  isPopular?: boolean;
  isActive: boolean;
  isTrial?: boolean;
}



export function BillingPage() {
  const navigate = useNavigate();
  const user = useLoggedInUser();
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [autoPay, setAutoPay] = useState(true);

  // 1. Fetch user's live dashboard/subscription summary
  const {
    data: dashboardData,
    isLoading: isSummaryLoading,
    refetch: refetchSummary,
  } = useQuery<DashboardSummaryResponse, Error>(
    ['dashboardSummary', user?.id],
    async () => {
      try {
        const response = await apiService.get<DashboardSummaryResponse>('dashboard/summary');
        return response;
      } catch (err) {
        console.error('Failed to load dashboard summary for billing:', err);
        return {
          plan: user?.plan || 'Premium',
          subscriptionLimit: 1000,
          documentScanUsage: 0,
          remaining: 1000,
          renewalDate: null,
          recentActivity: [],
        };
      }
    },
    {
      staleTime: 0,
      refetchOnMount: true,
    }
  );

  // 2. Fetch available subscription plans from API
  const { data: plans = [], isLoading: isPlansLoading } = useQuery<
    BillingPlanItem[],
    Error
  >(
    ['subscriptionPlans'],
    async () => {
      try {
        const apiPlans = await apiService.get<SubscriptionPlanResponseDTO>('subscriptions/get');
        const plansList: ApiSubscriptionPlan[] = Array.isArray(apiPlans)
          ? apiPlans
          : (apiPlans as any)?.data || [];

        if (plansList.length > 0) {
          const mappedPlans: BillingPlanItem[] = plansList.map((apiPlan: ApiSubscriptionPlan) => {
            let parsedFeatures: string[] = [];
            try {
              parsedFeatures = typeof apiPlan.description === 'string'
                ? JSON.parse(apiPlan.description)
                : (apiPlan.description as any) || [];
            } catch {
              parsedFeatures = apiPlan.description ? [apiPlan.description] : [];
            }

            const docFeature = apiPlan.subscriptionFeature?.find(
              (f) =>
                f.featureKey === 'MAX_DOCUMENT_SCANS'
            );

            const isFree =
              apiPlan.name.toLowerCase().includes('free') || apiPlan.priceUsd === 0;
            const docs = docFeature ? Number(docFeature.featureValue) : (isFree ? 100 : 1000);
            const priceInr = apiPlan.priceUsd;

            return {
              id: apiPlan.id,
              name: apiPlan.name,
              priceDisplay: isFree ? '₹0' : `₹${priceInr.toLocaleString('en-IN')}`,
              pricePeriod: ' ',
              priceRaw: priceInr,
              documentsCount: docs,
              documentsDisplay: `${docs.toLocaleString('en-IN')} documents`,
              features:
                parsedFeatures.length > 0
                  ? parsedFeatures
                  : isFree
                    ? ['50 Documents/month', 'Support', '7 days Free Access']
                    : apiPlan.name.toLowerCase().includes('professional')
                      ? ['1000 Documents/month', 'Advanced OCR', 'API Access']
                      : [
                        'Access to all premium features',
                        'Priority customer support',
                        'Monthly newsletters',
                      ],
              isActive: apiPlan.isActive,
              isPopular: apiPlan.name.toLowerCase().includes('premium'),
              isTrial: isFree,
            };
          });

          return mappedPlans;
        }
        return [];
      } catch (planErr) {
        console.warn('Using default billing plans:', planErr);
        return [];
      }
    },
    {
      staleTime: 60000,
      refetchOnMount: false,
    }
  );

  const activePlanName = dashboardData?.plan || user?.plan || 'Free';
  const totalDocs = dashboardData?.subscriptionLimit ?? 1000;
  const usedDocs = dashboardData?.documentScanUsage ?? 0;
  const remainingDocs = dashboardData?.remaining ?? Math.max(0, totalDocs - usedDocs);

  // Match active plan against loaded plans
  const matchedPlan = plans.find(
    (p) => p.name.toLowerCase() === activePlanName.toLowerCase()
  );

  const activePlanPrice = matchedPlan
    ? `${matchedPlan.priceDisplay} `
    : activePlanName.toLowerCase() === 'free'
      ? '₹0 '
      : 'Active plan';

  const activePlanCycle = 'Monthly';

  const progressPercent = totalDocs > 0
    ? Math.min(100, Math.max(0, Math.round((remainingDocs / totalDocs) * 100)))
    : 100;

  // Load Razorpay script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Open Razorpay modal
  const openRazorpay = async (
    options: any,
    userSubscriptionId: string,
    userId: string,
    planToActivate: BillingPlanItem
  ) => {
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast.error('Failed to load Razorpay checkout. Please check your internet connection.');
      return;
    }

    const razorpayOptions = {
      key: options.razorpaykey,
      amount: options.amount,
      currency: options.currency || 'INR',
      name: options.name || 'Expletify',
      description: options.description || `${planToActivate.name} Subscription`,
      order_id: options.razorpayOrderId,

      handler: async function (response: any) {
        try {
          setVerifying(true);

          const payload: VerifyPaymentRequestDTO = {
            userId,
            userSubscriptionId,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
            razorpaySignature: response.razorpay_signature,
          };

          const verifyResponse = await apiService.post2<
            VerifyPaymentRequestDTO,
            VerifyPaymentResponseDTO
          >('/payment/verify-payment', payload);

          if (verifyResponse.success && verifyResponse.data?.paymentVerified) {
            toast.success(`Payment verified! Plan upgraded to ${planToActivate.name}.`);
            await refetchSummary();
            queryClient.invalidateQueries(['dashboardSummary']);
            queryClient.invalidateQueries(['usageSummary']);
          } else {
            toast.error('Payment verification failed');
          }
        } catch (err) {
          console.error('Verification error:', err);
          toast.error('Payment verification failed');
        } finally {
          setVerifying(false);
        }
      },

      modal: {
        ondismiss: function () {
          toast.error('Payment process was cancelled');
        },
      },

      theme: {
        color: '#1E5EFF',
      },
    };

    const rzp = new Razorpay(razorpayOptions);
    rzp.open();
  };

  // Plan Selection / Switch Handler
  const handleSelectPlan = async (plan: BillingPlanItem) => {
    if (activePlanName.toLowerCase() === plan.name.toLowerCase()) {
      return; // Already current plan
    }

    if (!user) {
      toast.error('Please sign in to proceed with subscription.');
      navigate('/sign-in');
      return;
    }

    try {
      setSwitching(true);

      const payload = {
        subscriptionId: plan.id,
        userId: user.id,
      };

      // Call create subscription endpoint
      const response = await apiService.post<PaymentServiceResponseDTO>(
        '/payment/create-subscription',
        payload
      );

      const { isFree, options, userSubscriptionId, userId, status } = response;

      // Only change plan if free plan activation succeeded
      //if (isFree) {
      // if (status === 'Completed' || userSubscriptionId) {
      //  toast.success(`Subscribed to ${plan.name} plan!`);
      // await refetchSummary();
      //queryClient.invalidateQueries(['dashboardSummary']);
      //queryClient.invalidateQueries(['usageSummary']);
      //} else {
      // toast.error('Failed to activate free plan. Please try again.');
      //}
      //return;
      //}

      // Paid plan: only change plan when Razorpay payment is verified in openRazorpay handler
      if (options && userSubscriptionId) {
        openRazorpay(options, userSubscriptionId, userId, plan);
      } else {
        toast.error('Payment gateway error: Failed to initiate payment order. Please try again.');
      }
    } catch (err: any) {
      console.error('Subscription error:', err);
      const msg = err?.response?.data?.message || err?.message || 'Failed to initiate plan upgrade. Please try again.';
      toast.error(msg);
    } finally {
      setSwitching(false);
    }
  };

  const handleCancelSubscription = () => {
    toast.success('Your subscription will end at the end of the current billing cycle.');
  };

  const isLoading = isSummaryLoading || isPlansLoading;

  return (
    <>
      {(verifying || switching) && <Loader type="global" />}

      <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
        {/* ── Top Header / Breadcrumb Bar ── */}
        <header className="h-16 px-6 sm:px-8 border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-20 flex items-center justify-between">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400 font-medium">Expletify</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-bold">Billing</span>
          </div>

          {/* Right Search & Notifications */}
          <div className="flex items-center gap-3">
            {/* <div className="relative flex items-center">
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
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
          {/* Page Title & Subtitle */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1528] tracking-tight">
                Billing & Subscription
              </h1>
              <p className="text-xs sm:text-sm font-medium text-slate-400 mt-1">
                Everything about your plan, quota, and payment methods.
              </p>
            </div>
          </div>

          {/* ── Main Billing Content / Loading State ── */}
          {isLoading ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-12 shadow-sm min-h-[420px] flex items-center justify-center">
              <Loader type="page" text="Loading billing & subscription details..." />
            </div>
          ) : (
            <>
              {/* Top 3 Cards Grid: Plan Details, Usage, Payment Method */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 items-stretch">
                {/* 1. Plan Details Card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        Plan details
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1528] mt-2">
                      {activePlanName}
                    </h2>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                      {activePlanCycle} · {activePlanPrice}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-700 mt-3">
                      {totalDocs.toLocaleString('en-IN')} documents included
                    </p>
                  </div>

                 {/* <div className="mt-6 bg-slate-50 border border-slate-100 rounded-xl p-3.5 text-xs text-slate-600">
                    {dashboardData?.renewalDate ? (
                      <>
                        Your subscription will auto-renew on{' '}
                        <span className="font-bold text-slate-900">
                          {new Date(dashboardData.renewalDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>.
                      </>
                    ) : (
                      <span>Your {activePlanName} plan is currently active with recurring monthly quota.</span>
                    )}
                  </div>*/}
                </div>

                {/* 2. Usage Card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-500">Usage</span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] mt-2">
                      {remainingDocs.toLocaleString('en-IN')}
                    </h2>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                      documents remaining of {totalDocs.toLocaleString('en-IN')}
                    </p>

                    {/* Progress Bar */}
                    <div className="w-full h-2.5 rounded-full bg-slate-100 mt-6 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1E5EFF] transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
                    <span>{usedDocs.toLocaleString('en-IN')} used</span>
                    <span>{progressPercent}% remaining</span>
                  </div>
                </div>

                {/* 3. Payment Method Card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-500">
                      Payment method
                    </span>

                    <div className="mt-4 space-y-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                          <Smartphone size={17} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800">UPI / Net Banking</p>
                          <p className="text-xs text-slate-500 truncate">
                            {user?.email || 'Razorpay Gateway'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                          <CreditCard size={17} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800">
                            Cards & Wallets
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            Supported via Razorpay
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-4">
                    <span className="text-xs font-medium text-slate-700">Auto pay</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoPay}
                      onClick={() => setAutoPay(!autoPay)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${autoPay ? 'bg-blue-600' : 'bg-slate-200'
                        }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${autoPay ? 'translate-x-4' : 'translate-x-0'
                          }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* ═════════════════════════════════════════════════════════════ */}
              {/* ── CHANGE PLAN SECTION ── */}
              {/* ═════════════════════════════════════════════════════════════ */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-slate-900">Subscription plans</h2>
                  <span className="text-xs text-slate-400">
                    Switch plans anytime to upgrade your document scan limit
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                  {plans.map((plan) => {
                    if (plan.name.toLowerCase() === "free") {
                      return null;
                    }
                    const isCurrent =
                      activePlanName.toLowerCase() === plan.name.toLowerCase();

                    return (
                      <div
                        key={plan.id}
                        className={`rounded-2xl bg-white p-6 shadow-2xs flex flex-col justify-between transition-all duration-200 relative ${isCurrent
                          ? 'border-2 border-blue-600 shadow-sm ring-4 ring-blue-500/5'
                          : 'border border-slate-200/80 hover:border-slate-300 hover:shadow-sm'
                          }`}
                      >
                        <div>
                          {/* Plan Header */}
                          <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold text-slate-900">
                              {plan.name}
                            </h3>
                            {isCurrent && (
                              <span className="text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                                Current
                              </span>
                            )}
                          </div>

                          {/* Price */}
                          <div className="mt-3 flex items-baseline gap-1">
                            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                              {plan.priceDisplay}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                              {plan.pricePeriod}
                            </span>
                          </div>

                          {/* Document Quota */}
                          <p className="text-xs text-slate-500 mt-1">
                            {plan.documentsDisplay}
                          </p>

                          {/* Features List */}
                          <ul className="mt-6 space-y-3">
                            {plan.features.map((feat, idx) => (
                              <li
                                key={idx}
                                className="flex items-center gap-2.5 text-xs text-slate-700"
                              >
                                <Check
                                  size={16}
                                  className="text-emerald-500 shrink-0 stroke-[2.5]"
                                />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Action Button */}
                        <div className="mt-8 pt-2">
                          {isCurrent ? (
                            <button
                              type="button"
                              disabled
                              className="w-full py-2.5 px-4 text-xs font-semibold text-blue-600 bg-blue-50/60 border border-blue-200 rounded-xl cursor-default text-center transition-colors"
                            >
                              Your current plan
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSelectPlan(plan)}
                              disabled={switching}
                              className="w-full py-2.5 px-4 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-2xs text-center cursor-pointer disabled:opacity-50"
                            >
                              Switch plan
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ═════════════════════════════════════════════════════════════ */}
              {/* ── INVOICES SECTION ── */}
              {/* ═════════════════════════════════════════════════════════════ */}
             {/* <InvoicesSection onCancelSubscription={handleCancelSubscription} />*/}
            </>
          )}
        </main>
      </div>
    </>
  );
}

export default BillingPage;
