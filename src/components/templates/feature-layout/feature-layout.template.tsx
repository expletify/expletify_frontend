import { Outlet, useLocation } from 'react-router-dom';
import { UserIntro } from '@components/molecules';
import { Sidebar } from '@components/organisms';

function Layout() {
  const location = useLocation();
  const hasTopHeader =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/user/profile') ||
    location.pathname.startsWith('/usage') ||
    location.pathname.startsWith('/settings') ||
    location.pathname.startsWith('/support') ||
    location.pathname.startsWith('/billing') ||
    location.pathname.startsWith('/subscription');

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* UserIntro only for legacy non-header pages */}
      {!hasTopHeader && (
        <UserIntro className="fixed top-2 right-4 z-20 bg-white/80 backdrop-blur shadow-sm p-2 px-4 rounded-xl border border-slate-200" />
      )}

      {/* Sidebar component */}
      <Sidebar classes={{ wrapper: 'fixed top-0 left-0 z-30' }} />

      <div className="ml-64 min-h-screen">
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export { Layout };
