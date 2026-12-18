import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  User,
  CreditCard,
  BarChart3,
  Settings,
  LifeBuoy,
  LogOut,
} from 'lucide-react';
import { useQuery } from 'react-query';
import { apiService } from '@services/api.service';
import { useLoggedInUser } from '@hooks';
import { getInitials } from '@utils/functions';
import { UserResponseDTO } from '@dto/response';

interface DashboardSummary {
  plan: string;
  subscriptionLimit?: number;
  documentScanUsage?: number;
  remaining?: number;
  renewalDate?: string | null;
}

type SidebarProps = {
  classes?: {
    wrapper?: string;
  };
};

const navItems = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutGrid,
  },
  {
    label: 'Profile',
    to: '/user/profile',
    icon: User,
  },
  {
    label: 'Billing',
    to: '/billing',
    icon: CreditCard,
  },
  {
    label: 'Usage',
    to: '/usage',
    icon: BarChart3,
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: Settings,
  },
  {
    label: 'Support',
    to: '/support',
    icon: LifeBuoy,
  },
];

function Sidebar({ classes }: SidebarProps) {
  const navigate = useNavigate();
  const user = useLoggedInUser();
  const userId = user?.id;

  // 1. Live dashboard summary for real plan name
  const { data: dashboardData } = useQuery<DashboardSummary, Error>(
    ['dashboardSummary', userId],
    async () => {
      try {
        const response = await apiService.get<DashboardSummary>('dashboard/summary');
        return response;
      } catch (err) {
        return {
          plan: user?.plan || 'Free',
        };
      }
    },
    {
      enabled: !!userId,
      staleTime: 0,
      refetchOnMount: true,
    }
  );

  // 2. User profile data for company and accountType
  const { data: userData } = useQuery<UserResponseDTO, Error>(
    ['userProfile', userId],
    async () => {
      return await apiService.get<UserResponseDTO>(`users/${userId}`);
    },
    {
      enabled: !!userId,
      staleTime: 0,
      refetchOnMount: true,
    }
  );

  const plan = dashboardData?.plan || user?.plan || 'Free';

  const accountType = (userData?.accountType || (user as any)?.accountType || '').toLowerCase();
  const company = (userData?.company || user?.company || '').trim();
  const isPersonal = accountType === 'personal' || (!company && accountType !== 'organisation');
  const orgOrAccount = isPersonal ? 'Personal' : (company || 'Workspace');

  const userName =
    (userData?.firstName ? `${userData.firstName} ${userData.lastName || ''}`.trim() : '') ||
    user?.name ||
    (user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : '') ||
    'Guest';
  const initials = getInitials(userName) || 'G';

  const handleLogout = () => {
    navigate('/sign-out');
  };

  return (
    <aside
      className={`w-64 h-screen bg-[#0B1527] text-slate-300 flex flex-col justify-between p-4 border-r border-[#15233c] select-none shrink-0 ${classes?.wrapper || ''
        }`}
    >
      <div className="flex flex-col">
        {/* Brand Logo Card */}
        <div className="w-full bg-white rounded-2xl py-4 px-3 flex flex-col items-center justify-center shadow-sm">
          <img
            src="/logo.svg"
            alt="Expletify Logo"
            className="w-24 h-18 object-contain"
          />
          {/*<span className="mt-1 text-sm font-extrabold tracking-tight text-[#0B1528]">
            Expletify
          </span>*/}
        </div>

        {/* Workspace / Org Selector Pill */}
        <div className="mt-3.5 w-full bg-[#111C30] hover:bg-[#15233c] border border-[#1E2E4A] rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs transition-colors cursor-pointer group">
          <span className="font-medium text-slate-200 truncate pr-2">
            {orgOrAccount}
          </span>
          <span className="shrink-0 text-[10px] font-semibold text-blue-400 bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 rounded-full">
            {plan}
          </span>
        </div>

        {/* Workspace Header */}
        <div className="mt-6 mb-2 px-3">
          <span className="text-[11px] font-bold tracking-wider uppercase text-slate-500">
            WORKSPACE
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 outline-none focus:outline-none focus-visible:outline-none focus:ring-0 ${isActive
                    ? 'bg-[#172d54] text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#121f36]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Left active indicator bar as shown in designs */}
                    {isActive && (
                      <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1 h-5 rounded-full bg-sky-400" />
                    )}
                    <Icon
                      size={19}
                      className={`shrink-0 transition-colors ml-1 ${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Profile Section */}
      <div className="pt-4 border-t border-[#15233c] flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Avatar with online dot */}
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-full bg-[#BAE6FD] text-[#0369A1] font-bold text-xs flex items-center justify-center shadow-inner">
              {initials}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#0B1527]" />
          </div>

          {/* User Info */}
          <div className="flex flex-col min-w-0 flex-1">
            <span
              className="text-sm font-semibold text-white leading-tight truncate"
              title={userName}
            >
              {userName}
            </span>
            <span className="text-xs text-slate-400 leading-tight mt-0.5 truncate">
              {plan} Plan
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <div className="relative group/logout shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 active:scale-95 transition-all duration-150 border border-transparent hover:border-rose-500/30 cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500/40"
          >
            <LogOut size={17} className="transition-transform group-hover/logout:translate-x-0.5" />
          </button>

          {/* Tooltip to make it immediately clear that this is the logout button */}
          <div className="absolute right-0 bottom-full mb-2 hidden group-hover/logout:flex items-center px-2.5 py-1 bg-[#15233C] border border-[#233554] rounded-md text-[11px] font-semibold text-rose-300 shadow-xl pointer-events-none whitespace-nowrap z-50">
            Log out
            <div className="absolute top-full right-2.5 -mt-[1px] border-4 border-transparent border-t-[#15233C]" />
          </div>
        </div>
      </div>
    </aside>
  );
}

export { Sidebar };
