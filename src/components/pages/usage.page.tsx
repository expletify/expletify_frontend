import React, { useState, useMemo } from 'react';
import {
  Bell,
  Calendar,
  CalendarDays,
  CalendarRange,
  ChevronDown,
  Info,
  RotateCcw,
} from 'lucide-react';
import { useQuery } from 'react-query';
import { apiService } from '@services/api.service';
import { useLoggedInUser } from '@hooks';
import { Loader } from '@components/molecules';

// ── Types for API integration ──
export interface UsageMetric {
  label: string;
  value: number | string;
}

export interface DayUsage {
  day: string;
  date?: string;
  count: number;
}

export interface ActivityLogItem {
  id: string;
  title: string;
  time: string;
  type: string;
  credits: number;
  typeColor?: string;
}

export interface UsagePeriodMeta {
  isCustom?: boolean;
  startDate?: string | null;
  endDate?: string | null;
  periodUsage?: number;
  periodDays?: number;
}

export interface UsageDataResponse {
  usedThisCycle: number;
  remaining: number;
  thisWeek: number;
  dailyAverage: number;
  last7Days: DayUsage[];
  activityLogs: ActivityLogItem[];
  period?: UsagePeriodMeta;
}

// Default fallback data
const DEFAULT_USAGE_DATA: UsageDataResponse = {
  usedThisCycle: 0,
  remaining: 1000,
  thisWeek: 0,
  dailyAverage: 0,
  last7Days: [
    { day: 'Mon', count: 0 },
    { day: 'Tue', count: 0 },
    { day: 'Wed', count: 0 },
    { day: 'Thu', count: 0 },
    { day: 'Fri', count: 0 },
    { day: 'Sat', count: 0 },
    { day: 'Sun', count: 0 },
  ],
  activityLogs: [],
};

type PresetType = '7d' | 'this_month' | 'last_month' | 'custom';

const formatDateISO = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (dateStr: string): string => {
  if (!dateStr) return '';
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
};

function UsagePage() {
  const user = useLoggedInUser();
  const [searchQuery, setSearchQuery] = useState('');

  // ── Date boundaries: Allowed range is from 1st day of last month till today ──
  const { minDateStr, maxDateStr, minDateFormatted, maxDateFormatted } = useMemo(() => {
    const now = new Date();
    // 1st of last month:
    const minD = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const minStr = formatDateISO(minD);
    const maxStr = formatDateISO(now);
    return {
      minDateStr: minStr,
      maxDateStr: maxStr,
      minDateFormatted: minD.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      maxDateFormatted: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
  }, []);

  const [preset, setPreset] = useState<PresetType>('7d');

  // Custom date selection state
  const [customStartDate, setCustomStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return formatDateISO(d);
  });
  const [customEndDate, setCustomEndDate] = useState<string>(() => formatDateISO(new Date()));

  // Active query parameters depending on selected preset
  const { queryStartDate, queryEndDate } = useMemo(() => {
    const now = new Date();
    if (preset === '7d') {
      const start = new Date(now);
      start.setDate(start.getDate() - 6);
      return {
        queryStartDate: formatDateISO(start),
        queryEndDate: formatDateISO(now),
      };
    }
    if (preset === 'this_month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      return {
        queryStartDate: formatDateISO(start),
        queryEndDate: formatDateISO(now),
      };
    }
    if (preset === 'last_month') {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0); // Last day of last month
      return {
        queryStartDate: formatDateISO(start),
        queryEndDate: formatDateISO(end),
      };
    }
    // preset === 'custom'
    return {
      queryStartDate: customStartDate || minDateStr,
      queryEndDate: customEndDate || maxDateStr,
    };
  }, [preset, customStartDate, customEndDate, minDateStr, maxDateStr]);

  // ── Query for usage data with custom date parameters ──
  const { data: usageData = DEFAULT_USAGE_DATA, isLoading, isFetching } = useQuery<
    UsageDataResponse,
    Error
  >(
    ['usageSummary', user?.id, preset, queryStartDate, queryEndDate],
    async () => {
      try {
        const params: Record<string, string> = {
          startDate: queryStartDate,
          endDate: queryEndDate,
        };
        const response = await apiService.get<UsageDataResponse>('usage/summary', params);
        return response || DEFAULT_USAGE_DATA;
      } catch (err) {
        console.error('Failed to load usage summary:', err);
        return DEFAULT_USAGE_DATA;
      }
    },
    {
      staleTime: 0,
      refetchOnMount: true,
    }
  );

  const totalPeriodScans = useMemo(() => {
    if (usageData.period?.periodUsage !== undefined) {
      return usageData.period.periodUsage;
    }
    return (usageData.last7Days || []).reduce((acc, curr) => acc + (curr.count || 0), 0);
  }, [usageData]);

  const stats = [
    { label: 'Used this cycle', value: usageData.usedThisCycle ?? 0 },
    { label: 'Remaining credits', value: usageData.remaining ?? 0 },
    {
      label: preset === '7d' ? 'Last 7 days' : 'Selected period',
      value: totalPeriodScans,
    },
    { label: 'Daily average', value: usageData.dailyAverage ?? 0 },
  ];

  // Maximum count for scaling bar heights
  const maxBarValue = Math.max(...(usageData.last7Days || []).map((d) => d.count), 5);
  const chartHeightPx = 180;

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

  const formatLogTitle = (title: string, type?: string): string => {
    if (!title) return formatDocType(type) || 'Document';
    if (title.toLowerCase().startsWith('scanned ')) {
      const docType = title.substring(8);
      return formatDocType(docType);
    }
    return title;
  };

  const filteredLogs = (usageData.activityLogs || []).filter(
    (log) =>
      log.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomStartDate(val);
    if (customEndDate && val > customEndDate) {
      setCustomEndDate(val);
    }
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomEndDate(val);
    if (customStartDate && val < customStartDate) {
      setCustomStartDate(val);
    }
  };

  const handleResetToLast7Days = () => {
    setPreset('7d');
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    setCustomStartDate(formatDateISO(start));
    setCustomEndDate(formatDateISO(now));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* ── Top Header / Breadcrumb Bar ── */}
      <header className="h-16 px-6 sm:px-8 border-b border-slate-200/80 bg-white/80 backdrop-blur sticky top-0 z-20 flex items-center justify-between">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-400 font-medium">Expletify</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">Usage</span>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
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
        {/* Page Title & Date Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1528] tracking-tight">
              Usage
            </h1>
            <p className="text-xs sm:text-sm font-medium text-slate-400 mt-1">
              Your document activity over time.
            </p>
          </div>

          {/* ── Filter Presets & Custom Calendar Controls ── */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/80 shadow-2xs">
              <button
                type="button"
                onClick={() => setPreset('7d')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  preset === '7d'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Last 7 Days
              </button>
              <button
                type="button"
                onClick={() => setPreset('this_month')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  preset === 'this_month'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setPreset('last_month')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  preset === 'last_month'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Last Month
              </button>
              <button
                type="button"
                onClick={() => setPreset('custom')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
                  preset === 'custom'
                    ? 'bg-[#1E5EFF] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CalendarRange size={13} />
                <span>Custom</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Custom Date Range Picker Box (Shown when Custom is active) ── */}
        {preset === 'custom' && (
          <div className="mb-6 bg-white border border-blue-200/80 rounded-2xl p-4 sm:p-5 shadow-sm transition-all duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Start Date */}
                <div className="flex flex-col">
                  <label htmlFor="customStartDate" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    From Date
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="customStartDate"
                      type="date"
                      min={minDateStr}
                      max={customEndDate || maxDateStr}
                      value={customStartDate}
                      onChange={handleStartDateChange}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-2xs cursor-pointer"
                    />
                  </div>
                </div>

                <span className="text-slate-400 font-bold hidden sm:inline mt-4">→</span>

                {/* End Date */}
                <div className="flex flex-col">
                  <label htmlFor="customEndDate" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    To Date
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="customEndDate"
                      type="date"
                      min={customStartDate || minDateStr}
                      max={maxDateStr}
                      value={customEndDate}
                      onChange={handleEndDateChange}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-2xs cursor-pointer"
                    />
                  </div>
                </div>

                {/* Reset button */}
                <button
                  type="button"
                  onClick={handleResetToLast7Days}
                  className="mt-4 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-xl flex items-center gap-1.5 transition-colors"
                  title="Reset to Last 7 Days"
                >
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              </div>

              {/* Informational constraint note */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-blue-700">
                <Info size={15} className="shrink-0 text-blue-600" />
                <span>
                  Custom dates allowed: <strong className="font-semibold">{minDateFormatted}</strong> to <strong className="font-semibold">{maxDateFormatted}</strong>.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ── Active Date Range Bar ── */}
        <div className="mb-6 flex items-center justify-between text-xs text-slate-500 px-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>
              Showing usage from <strong className="text-slate-800 font-semibold">{formatDisplayDate(queryStartDate)}</strong> to{' '}
              <strong className="text-slate-800 font-semibold">{formatDisplayDate(queryEndDate)}</strong>
            </span>
          </div>

          {isFetching && (
            <span className="flex items-center gap-1.5 text-blue-600 font-semibold">
              <span className="w-3 h-3 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />
              Updating...
            </span>
          )}
        </div>

        {/* ── Main Content / Loader ── */}
        {isLoading ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 shadow-sm min-h-[420px] flex items-center justify-center">
            <Loader type="page" text="Loading usage statistics..." />
          </div>
        ) : (
          <>
            {/* ── 4 Top Metrics Cards ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between"
                >
                  <span className="text-xs sm:text-sm font-medium text-slate-500">
                    {stat.label}
                  </span>
                  <p className="text-3xl sm:text-4xl font-extrabold text-[#0B1528] tracking-tight mt-3">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* ── Daily Breakdown Bar Chart Card ── */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm mt-6">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Daily breakdown
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {usageData.last7Days?.length || 0} days in selected view · {totalPeriodScans} total scans
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1 rounded-full">
                  <Calendar size={13} className="text-blue-600" />
                  <span>{formatDisplayDate(queryStartDate)} - {formatDisplayDate(queryEndDate)}</span>
                </div>
              </div>

              {/* Bar Chart Container */}
              <div className="w-full overflow-x-auto no-scrollbar pb-2">
                <div
                  className="flex items-end gap-2 sm:gap-3 min-w-[500px]"
                  style={{ height: `${chartHeightPx + 40}px` }}
                >
                  {(usageData.last7Days || []).map((item, idx) => {
                    const barHeight = Math.max(
                      Math.round((item.count / maxBarValue) * chartHeightPx),
                      item.count > 0 ? 16 : 4
                    );
                    return (
                      <div
                        key={`${item.day}-${idx}`}
                        className="flex-1 flex flex-col items-center justify-end h-full group min-w-[32px]"
                        title={`${item.date || item.day}: ${item.count} scans`}
                      >
                        {/* Count label above bar */}
                        <span className="text-[11px] sm:text-xs font-semibold text-slate-600 mb-1.5 transition-transform duration-200 group-hover:-translate-y-0.5">
                          {item.count}
                        </span>

                        {/* Bar */}
                        <div
                          style={{ height: `${barHeight}px` }}
                          className={`w-full max-w-[48px] rounded-t-xl transition-all duration-300 ease-out shadow-sm ${
                            item.count > 0
                              ? 'bg-[#1E5EFF] group-hover:bg-blue-700'
                              : 'bg-slate-200/80 group-hover:bg-slate-300'
                          }`}
                        />

                        {/* Day label below bar */}
                        <span className="text-[11px] sm:text-xs font-medium text-slate-500 mt-2 whitespace-nowrap">
                          {item.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ── Activity Log Card ── */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm mt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Activity log</h2>
                  <span className="text-xs font-medium text-slate-400">
                    Showing {filteredLogs.length} activity records in selected period
                  </span>
                </div>

                {/* Filter Search */}
                <div className="w-full sm:w-64">
                  <input
                    type="text"
                    placeholder="Search logs by type or name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-2xs transition-colors"
                  />
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredLogs.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    No document scan records found for the selected period.
                  </div>
                ) : (
                  filteredLogs.map((log) => (
                    <div
                      key={log.id}
                      className="py-3.5 flex items-center justify-between hover:bg-slate-50/70 px-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-10 h-10 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 ${
                            log.typeColor || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {getBadgeInitial(log.type)}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-800">
                            {formatLogTitle(log.title, log.type)}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {log.time}
                          </div>
                        </div>
                      </div>

                      <span className="text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg">
                        {log.credits}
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

export { UsagePage };
