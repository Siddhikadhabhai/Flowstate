import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CalendarClock,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { useAppState } from '../../hooks/useAppState';
import { cn } from '../../utils/formatters';

export const AdminLayout: React.FC = () => {
  const { logout } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Order Monitoring', icon: ClipboardCheck },
    { to: '/admin/inventory', label: 'Menu & Inventory', icon: Package },
    { to: '/admin/slots', label: 'Pickup Slots', icon: CalendarClock },
    { to: '/admin/insights', label: 'Insights', icon: BarChart3 },
  ];

  const currentPageTitle = (() => {
    if (location.pathname.startsWith('/admin/orders')) return 'Order Monitoring';
    if (location.pathname.startsWith('/admin/inventory')) return 'Menu & Inventory';
    if (location.pathname.startsWith('/admin/slots')) return 'Pickup Slots';
    if (location.pathname.startsWith('/admin/insights')) return 'Insights & Analytics';
    return 'Admin Overview';
  })();

  const renderSidebar = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#091122] text-slate-200">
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

      {(!collapsed || isMobile) && (
        <div className="px-4 pb-2 pt-4">
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
              Campus Admin
            </p>
            <p className="mt-0.5 text-sm font-bold text-white">
              Operations Console
            </p>
            <span className="mt-1 inline-flex items-center rounded-full bg-orange-500/20 px-2 py-0.5 text-[10px] font-semibold text-orange-300">
              Prototype Data
            </span>
          </div>
        </div>
      )}

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all',
                  collapsed && !isMobile && 'justify-center px-2',
                  isActive
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                )
              }
            >
              <Icon size={18} className="shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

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
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 transition-all duration-200 lg:block',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {renderSidebar(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderSidebar(true)}
          </aside>
        </div>
      )}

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
              <div className="flex items-center gap-2">
                <h1 className="truncate font-display text-lg font-extrabold text-slate-900">
                  {currentPageTitle}
                </h1>
                <span className="hidden rounded-full border border-orange-200 bg-orange-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-orange-700 sm:inline-flex">
                  Prototype
                </span>
              </div>
              <p className="hidden text-xs font-medium text-slate-500 sm:block">
                Central Campus Canteen · Analytics &amp; Capacity Control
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
