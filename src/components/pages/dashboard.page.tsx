import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Chrome,
  Star,
  ShieldCheck,
  ArrowDownToLine,
  ArrowRight,
} from 'lucide-react';
import { useQuery } from 'react-query';
import { apiService } from '@services/api.service';
import { useLoggedInUser } from '@hooks';
import { Loader } from '@components/molecules';

export interface DashboardActivityItem {
  id: string;
  documentType: string;
  status: string;
  createdAt: string;
  metadata?: {
    originalFileName?: string;
    fileSize?: number;
    [key: string]: any;
  };
}

export interface DashboardSummaryResponse {
  plan: string;
  subscriptionLimit: number;
  documentScanUsage: number;
  remaining: number;
  renewalDate: string | null;
  recentActivity: DashboardActivityItem[];
}

function Dashboard() {
  const navigate = useNavigate();
  const user = useLoggedInUser();
  const [searchQuery, setSearchQuery] = useState('');

  const userName =
    user?.name ||
    (user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : '') ||
    'Member';

  // Fetch real dashboard data from backend
  const { data: dashboardData, isLoading } = useQuery<DashboardSummaryResponse, Error>(
    ['dashboardSummary', user?.id],
    async () => {
      try {
        const response = await apiService.get<DashboardSummaryResponse>('dashboard/summary');
        return response;
      } catch (err) {
        console.error('Failed to load dashboard summary:', err);
        return {
          plan: user?.plan || 'Free',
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

  const plan = dashboardData?.plan || user?.plan || 'Free';
  const totalQuota = dashboardData?.subscriptionLimit ?? 1000;
  const usedQuota = dashboardData?.documentScanUsage ?? 0;
  const remainingQuota = dashboardData?.remaining ?? Math.max(0, totalQuota - usedQuota);
  const percentLeft = totalQuota > 0 ? Math.round((remainingQuota / totalQuota) * 100) : 0;

  // SVG circular arc calculations
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.min(1, Math.max(0, remainingQuota / (totalQuota || 1))));

  const formatRenewalDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return 'Active cycle';
    try {
      const d = new Date(dateStr);
      return `Renews ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    } catch {
      return 'Active cycle';
    }
  };

  const formatScanTime = (dateStr: string) => {
    try {
      const createdAt = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - createdAt.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        return `Today, ${createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
      } else if (diffDays === 1) {
        return `Yesterday, ${createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
      } else {
        return `${createdAt.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}, ${createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
      }
    } catch {
      return dateStr;
    }
  };

  const getDocTypeBadge = (type: string) => {
    const upper = (type || '').toUpperCase();
    if (upper.includes('PDF')) return 'bg-sky-100 text-sky-700';
    if (upper.includes('AADHAAR') || upper.includes('ADHAR')) return 'bg-sky-100 text-sky-700';
    if (upper.includes('PAN')) return 'bg-indigo-50 text-indigo-700';
    if (upper.includes('BATCH')) return 'bg-indigo-50 text-indigo-700';
    if (upper.includes('VOTER') || upper.includes('CARD')) return 'bg-blue-50 text-blue-700';
    if (upper.includes('OCR')) return 'bg-emerald-50 text-emerald-700';
    return 'bg-slate-100 text-slate-700';
  };

  const formatDocType = (type?: string): string => {
    if (!type) return '';
    const cleaned = type.replace(/_/g, ' ').trim();
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
  };

  const getBadgeInitial = (type?: string): string => {
    if (!type) return 'D';
    const cleaned = type.replace(/[^a-zA-Z0-9]/g, '').trim();
    return cleaned ? cleaned.charAt(0).toUpperCase() : 'D';
  };

  const getActivityTitle = (activity: DashboardActivityItem) => {
    if (activity.metadata?.originalFileName) {
      return `Converted ${activity.metadata.originalFileName}`;
    }
    return formatDocType(activity.documentType) || 'Document';
  };

  const recentList = (dashboardData?.recentActivity || []).filter((item) =>
    searchQuery
      ? (item.documentType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        getActivityTitle(item).toLowerCase().includes(searchQuery.toLowerCase()))
      : true
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* ── Top Header / Breadcrumb Bar ── */}
      <header className="h-16 px-6 sm:px-8 border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-20 flex items-center justify-between">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-400 font-medium">Expletify</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">Dashboard</span>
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
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader />
          </div>
        ) : (
          <>
            {/* Welcome Greeting Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
              <div>
                <p className="text-xs sm:text-sm font-medium text-slate-400">
                  Welcome back,
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1528] tracking-tight mt-0.5">
                  {userName}
                </h1>
              </div>

              <div className="self-start sm:self-auto flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold text-slate-700">
                  {plan} · Plan
                </span>
              </div>
            </div>

            {/* Top Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Document Quota Card */}
              <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-base font-bold text-slate-900">
                    Document quota
                  </h2>
                  {/*<span className="text-xs font-medium text-slate-400">
                    {formatRenewalDate(dashboardData?.renewalDate)}
                  </span>*/}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
                  {/* Circular Progress Meter */}
                  <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                      {/* Track Background */}
                      <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        stroke="#F1F5F9"
                        strokeWidth="11"
                        fill="transparent"
                      />
                      {/* Animated Progress Meter */}
                      <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        stroke="#1E5EFF"
                        strokeWidth="11"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        fill="transparent"
                        className="transition-all duration-700 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        {remainingQuota}
                      </span>
                      <span className="text-xs font-medium text-slate-400 mt-0.5">
                        remaining
                      </span>
                    </div>
                  </div>

                  {/* Stats & Manage Plan Button */}
                  <div className="flex-1 w-full flex flex-col justify-between">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-3.5 text-left">
                        <span className="text-xs font-medium text-slate-400">
                          Total
                        </span>
                        <p className="text-xl font-bold text-slate-900 mt-0.5">
                          {totalQuota}
                        </p>
                      </div>

                      <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-3.5 text-left">
                        <span className="text-xs font-medium text-slate-400">
                          Used
                        </span>
                        <p className="text-xl font-bold text-slate-900 mt-0.5">
                          {usedQuota}
                        </p>
                      </div>

                      <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-3.5 text-left">
                        <span className="text-xs font-medium text-slate-400">
                          Left
                        </span>
                        <p className="text-xl font-bold text-slate-900 mt-0.5">
                          {percentLeft}%
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => navigate('/billing')}
                        className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-2xs"
                      >
                        Manage plan
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chrome Extension Promo Card */}
              <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
                      <Chrome size={22} />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-full">
                      v1.0.0
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mt-5">
                    Expletify for Chrome
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    A smarter way to fill online forms. Let Expletify read your documents and fill your forms for you
                  </p>

                  <div className="flex items-center gap-4 mt-4 text-xs font-semibold text-slate-700">
                    <div className="flex items-center gap-1.5">
                      <Star size={15} className="fill-blue-600 text-blue-600" />
                      <span>4.9</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-600">
                      <ShieldCheck size={15} />
                      <span className="text-slate-700">Verified</span>
                    </div>
                  </div>
                </div>

                <a
                  href="https://chromewebstore.google.com/search/expletify"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 w-full py-2.5 px-4 bg-[#1E5EFF] hover:bg-blue-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99]"
                >
                  <ArrowDownToLine size={17} />
                  <span>Add to Chrome</span>
                </a>
              </div>
            </div>

            {/* Recent Activity Card */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  Recent activity
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('/usage')}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 group transition-colors"
                >
                  <span>View all</span>
                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {recentList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No recent activity found. Start scanning documents to see your history!
                  </div>
                ) : (
                  recentList.map((activity) => (
                    <div
                      key={activity.id}
                      className="py-3.5 flex items-center justify-between hover:bg-slate-50/70 px-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-10 h-10 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 ${getDocTypeBadge(
                            activity.documentType
                          )}`}
                        >
                          {getBadgeInitial(activity.documentType)}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-800">
                            {getActivityTitle(activity)}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {formatScanTime(activity.createdAt)}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-slate-500 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg">
                        {activity.status === 'SUCCESS' ? '-1' : activity.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export { Dashboard };
