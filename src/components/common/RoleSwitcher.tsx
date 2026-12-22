import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChefHat, GraduationCap, RotateCcw, ShieldCheck } from 'lucide-react';
import { UserRole } from '../../types';
import { useAppState } from '../../hooks/useAppState';
import { cn } from '../../utils/formatters';
import { ResetConfirmModal } from './ResetConfirmModal';

const ROLE_OPTIONS: Array<{
  role: UserRole;
  label: string;
  shortLabel: string;
  path: string;
  icon: typeof GraduationCap;
}> = [
  { role: 'student', label: 'Student (Riya)', shortLabel: 'Student', path: '/student', icon: GraduationCap },
  { role: 'vendor', label: 'Vendor (Ravi)', shortLabel: 'Vendor', path: '/vendor', icon: ChefHat },
  { role: 'admin', label: 'Admin', shortLabel: 'Admin', path: '/admin', icon: ShieldCheck },
];

interface RoleSwitcherProps {
  variant?: 'light' | 'dark' | 'compact';
  showReset?: boolean;
  className?: string;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({
  variant = 'light',
  showReset = false,
  className,
}) => {
  const { state, loginAsRole, resetDemoData } = useAppState();
  const navigate = useNavigate();
  const [resetOpen, setResetOpen] = useState(false);

  const currentRole = state.currentUser?.role;

  const handleSwitch = (role: UserRole, path: string) => {
    loginAsRole(role);
    navigate(path);
  };

  return (
    <>
      <div className={cn('flex items-center gap-2', className)}>
        <div
          role="group"
          aria-label="Switch demo role"
          className={cn(
            'inline-flex items-center rounded-xl p-1',
            variant === 'dark'
              ? 'border border-white/10 bg-white/5'
              : 'border border-slate-200 bg-slate-100/90'
          )}
        >
          {ROLE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = currentRole === opt.role;
            return (
              <button
                key={opt.role}
                type="button"
                onClick={() => handleSwitch(opt.role, opt.path)}
                title={`Switch to ${opt.label}`}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all',
                  active
                    ? variant === 'dark'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'bg-slate-900 text-white shadow-sm'
                    : variant === 'dark'
                      ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                )}
              >
                <Icon size={13} />
                <span className={variant === 'compact' ? 'hidden sm:inline' : ''}>
                  {opt.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        {showReset && (
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            title="Reset demo data"
            aria-label="Reset demo data"
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition',
              variant === 'dark'
                ? 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                : 'border-slate-200 bg-white text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600'
            )}
          >
            <RotateCcw size={13} />
            <span className="hidden md:inline">Reset</span>
          </button>
        )}
      </div>

      <ResetConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
      />
    </>
  );
};
