import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  FileSearch,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { useAppState } from '../../hooks/useAppState';
import { cn } from '../../utils/formatters';

export const VendorLayout: React.FC = () => {
  const { state, logout } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const incomingCount = state.orders.filter((o) => o.status === 'Order Placed').length;
  const activeQueueCount = state.orders.filter(
    (o) =>
      o.status === 'Accepted by Kitchen' ||
      o.status === 'Preparing' ||
      o.status === 'Ready for Pickup'
  ).length;

  const firstActiveOrder =
    state.orders.find((o) => o.status !== 'Collected') ?? state.orders[0];

  const navItems = [
    { to: '/vendor', label: 'Overview', icon: LayoutDashboard, end: true },
    {
      to: '/vendor/incoming',
      label: 'Incoming Orders',
      icon: ClipboardList,
      badge: incomingCount,
    },
    {
      to: '/vendor/queue',
      label: 'Preparation Queue',
      icon: Flame,
      badge: activeQueueCount,
    },
    { to: '/vendor/availability', label: 'Food Availability', icon: UtensilsCrossed },
    {
      to: firstActiveOrder ? `/vendor/orders/${firstActiveOrder.id}` : '/vendor/orders',
      label: 'Order Details',
      icon: FileSearch,
      matchPrefix: '/vendor/orders',
    },
  ];

  const currentPageTitle = (() => {
    if (location.pathname.startsWith('/vendor/incoming')) return 'Incoming Orders';
    if (location.pathname.startsWith('/vendor/queue')) return 'Preparation Queue';
    if (location.pathname.startsWith('/vendor/availability')) return 'Food Availability';
    if (location.pathname.startsWith('/vendor/orders')) return 'Order Details';
    return 'Vendor Overview';
  })();

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-200">
      {/* Brand header */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-white/10 px-4',
          collapsed && !isMobile ? 'justify-center' : 'justify-between'
        )}
      >
        {collapsed && !isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white"
            title="Expand sidebar"
          >
            <UtensilsCrossed size={18} />
          </button>
        ) : (
          <Logo variant="light" size="sm" />
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <PanelLeftClose size={17} />
            </button>
          )
        )}
      </div>

      {/* Role label */}
      {(!collapsed || isMobile) && (
        <div className="px-4 pb-2 pt-4">
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
              Canteen Vendor
            </p>
            <p className="mt-0.5 text-sm font-bold text-white">
              {state.currentUser?.name ?? 'Ravi'} · Kitchen Desk
            </p>
          </div>
        </div>
      )}

      {/* Nav links */}
      <nav aria-label="Vendor navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const customActive =
            item.matchPrefix && location.pathname.startsWith(item.matchPrefix);

          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) => {
                const active = customActive || isActive;
                return cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all',
                  collapsed && !isMobile && 'justify-center px-2',
                  active
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                );
              }}
            >
              <Icon size={18} className="shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-[11px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Expand button when collapsed */}
      {collapsed && !isMobile && (
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            className="flex w-full items-center justify-center rounded-xl p-2.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <PanelLeftOpen size={18} />
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white',
            collapsed && !isMobile && 'justify-center px-2'
          )}
        >
          <LogOut size={17} />
          {(!collapsed || isMobile) && <span>Switch Role / Exit</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-slate-900">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 transition-all duration-200 lg:block',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-extrabold text-slate-900">
                {currentPageTitle}
              </h1>
              <p className="hidden text-xs font-medium text-slate-500 sm:block">
                Central Campus Canteen · Live Kitchen Operations
              </p>
            </div>
          </div>

          <RoleSwitcher variant="compact" showReset />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
