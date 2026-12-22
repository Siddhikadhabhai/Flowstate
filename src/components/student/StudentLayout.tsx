import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Clock, Home, LogOut, RotateCcw, ShoppingBag } from 'lucide-react';
import { Logo } from '../common/Logo';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { ResetConfirmModal } from '../common/ResetConfirmModal';
import { useAppState } from '../../hooks/useAppState';
import { cn } from '../../utils/formatters';

export const StudentLayout: React.FC = () => {
  const { state, logout, resetDemoData } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();
  const [resetOpen, setResetOpen] = useState(false);

  const studentId = state.currentUser?.id ?? 'user-student-riya';
  const activeOrdersCount = state.orders.filter(
    (o) => o.studentId === studentId && o.status !== 'Collected'
  ).length;

  // Hide bottom nav on deep checkout steps so primary sticky CTA sits cleanly
  const isCheckoutFlow =
    location.pathname.includes('/pickup-slot') ||
    location.pathname.includes('/summary') ||
    location.pathname.includes('/payment') ||
    location.pathname.includes('/meal/');

  const navItems = [
    { to: '/student', label: 'Home', icon: Home, end: true },
    { to: '/student/orders', label: 'My Orders', icon: ShoppingBag, badge: activeOrdersCount },
    { to: '/student/history', label: 'History', icon: Clock },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900">
      {/* Top header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('/student')}
            className="flex items-center gap-2 rounded-xl focus-visible:outline-orange-500"
          >
            <Logo size="sm" />
          </button>

          <div className="flex items-center gap-2">
            <RoleSwitcher variant="compact" />
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              title="Reset demo data"
              aria-label="Reset demo data"
              className="hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:inline-flex"
            >
              <RotateCcw size={15} />
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              title="Sign out to role selection"
              aria-label="Sign out to role selection"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Main page content */}
      <main
        className={cn(
          'mx-auto max-w-5xl px-4 pt-5 sm:px-6 sm:pt-7',
          isCheckoutFlow ? 'pb-12' : 'pb-28'
        )}
      >
        <Outlet />
      </main>

      {/* Bottom navigation bar */}
      {!isCheckoutFlow && (
        <nav
          aria-label="Student navigation"
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
        >
          <div className="mx-auto grid h-16 max-w-lg grid-cols-3 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'relative flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition',
                      isActive
                        ? 'text-orange-600'
                        : 'text-slate-500 hover:text-slate-800'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          'relative flex h-8 w-14 items-center justify-center rounded-full transition',
                          isActive ? 'bg-orange-50' : 'bg-transparent'
                        )}
                      >
                        <Icon size={19} strokeWidth={isActive ? 2.4 : 2} />
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="absolute right-2.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white shadow-sm">
                            {item.badge}
                          </span>
                        )}
                      </span>
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}

      <ResetConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
      />
    </div>
  );
};
