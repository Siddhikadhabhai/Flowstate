import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { UserRole } from '../../types';
import { DEMO_USERS } from '../../data/seedData';
import { useAppState } from '../../hooks/useAppState';
import { Logo } from '../../components/common/Logo';
import { cn } from '../../utils/formatters';

const ROLE_CARDS: Array<{
  role: UserRole;
  title: string;
  demoName: string;
  route: string;
  icon: typeof GraduationCap;
  accent: string;
  iconBg: string;
  highlights: string[];
}> = [
  {
    role: 'student',
    title: 'Student',
    demoName: 'Riya',
    route: '/student',
    icon: GraduationCap,
    accent: 'border-orange-500 ring-orange-500/20',
    iconBg: 'bg-orange-50 text-orange-600',
    highlights: [
      'Mobile-first menu & filters',
      'Pickup slot booking & token CB-101',
      'Live order progress tracking',
    ],
  },
  {
    role: 'vendor',
    title: 'Canteen Vendor',
    demoName: 'Ravi',
    route: '/vendor',
    icon: ChefHat,
    accent: 'border-slate-900 ring-slate-900/15',
    iconBg: 'bg-slate-100 text-slate-800',
    highlights: [
      'Incoming orders & accept flow',
      'Prep queue by pickup window',
      'Token verification & stock control',
    ],
  },
  {
    role: 'admin',
    title: 'Campus Admin',
    demoName: 'Admin',
    route: '/admin',
    icon: ShieldCheck,
    accent: 'border-sky-600 ring-sky-600/20',
    iconBg: 'bg-sky-50 text-sky-600',
    highlights: [
      'Live KPIs & revenue snapshot',
      'Slot capacity & inventory edits',
      'Recharts demand analytics',
    ],
  },
];

export const LoginPage: React.FC = () => {
  const { loginAsRole } = useAppState();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');

  const handleEnter = (role: UserRole = selectedRole) => {
    const target = ROLE_CARDS.find((c) => c.role === role);
    loginAsRole(role);
    navigate(target?.route ?? '/student');
  };

  const activeCard = ROLE_CARDS.find((c) => c.role === selectedRole) ?? ROLE_CARDS[0];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
      {/* Top branding strip */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <Logo size="md" />
        <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
          <Sparkles size={13} />
          Interactive Prototype
        </span>
      </header>

      {/* Main split / centered showcase */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 pb-12 pt-2 sm:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Hero pitch */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-3 py-1 text-xs font-semibold text-white">
              <Clock size={12} className="text-orange-400" />
              Zero Queue · Pre-Order Campus Dining
            </div>
            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.08]">
              Skip the Queue.{' '}
              <span className="text-orange-500">Grab Your Meal.</span>
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">
              A connected campus canteen prototype linking students, kitchen operators, and campus
              administrators on one real-time shared state.
            </p>

            {/* Preview strip using generated food images */}
            <div className="mt-7 hidden items-center gap-3 sm:flex">
              <div className="flex -space-x-3">
                {[
                  { src: '/images/veg-thali.jpg', alt: 'Veg Thali' },
                  { src: '/images/paneer-rice-bowl.jpg', alt: 'Paneer Rice Bowl' },
                  { src: '/images/masala-dosa.jpg', alt: 'Masala Dosa' },
                  { src: '/images/lemonade.jpg', alt: 'Lemonade' },
                ].map((img) => (
                  <img
                    key={img.src}
                    src={img.src}
                    alt={img.alt}
                    className="h-11 w-11 rounded-full border-2 border-[#FAF8F5] object-cover shadow-sm"
                  />
                ))}
              </div>
              <div className="text-xs leading-snug text-slate-600">
                <p className="font-bold text-slate-900">8 fresh canteen items</p>
                <p>Live stock &amp; pickup slot capacity</p>
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Demo Walkthrough Tip
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Use the role switcher in the top navigation bar at any time to jump between{' '}
                <strong>Riya (Student)</strong>, <strong>Ravi (Vendor)</strong>, and{' '}
                <strong>Admin</strong> without losing your orders or stock changes.
              </p>
            </div>
          </div>

          {/* Role selection card grid */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-slate-900">
                    Choose a role to enter
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Simulated authentication · No password required
                  </p>
                </div>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  LocalStorage Synced
                </span>
              </div>

              <div className="mt-5 grid gap-3.5 sm:grid-cols-3">
                {ROLE_CARDS.map((card) => {
                  const Icon = card.icon;
                  const user = DEMO_USERS[card.role];
                  const selected = selectedRole === card.role;
                  return (
                    <button
                      key={card.role}
                      type="button"
                      onClick={() => setSelectedRole(card.role)}
                      onDoubleClick={() => handleEnter(card.role)}
                      aria-pressed={selected}
                      className={cn(
                        'flex flex-col rounded-2xl border-2 p-4 text-left transition-all',
                        selected
                          ? cn(card.accent, 'bg-slate-50/70 ring-4 shadow-sm')
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={cn(
                            'flex h-10 w-10 items-center justify-center rounded-xl',
                            card.iconBg
                          )}
                        >
                          <Icon size={20} />
                        </div>
                        <span
                          className={cn(
                            'flex h-5 w-5 items-center justify-center rounded-full border transition',
                            selected
                              ? 'border-orange-500 bg-orange-500 text-white'
                              : 'border-slate-300 bg-white'
                          )}
                        >
                          {selected && <CheckCircle2 size={14} />}
                        </span>
                      </div>

                      <h3 className="mt-3.5 font-display text-base font-bold text-slate-900">
                        {card.title}
                      </h3>
                      <p className="text-xs font-semibold text-orange-600">
                        Demo user: {card.demoName}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-500">
                        {user.subtitle}
                      </p>

                      <ul className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3">
                        {card.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-1.5 text-[11px] font-medium text-slate-600"
                          >
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Entering as{' '}
                  <strong className="text-slate-800">
                    {activeCard.demoName} ({activeCard.title})
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={() => handleEnter(selectedRole)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 sm:w-auto"
                >
                  Continue as {activeCard.demoName}
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span>Quick jump:</span>
              {ROLE_CARDS.map((card) => (
                <button
                  key={card.role}
                  type="button"
                  onClick={() => handleEnter(card.role)}
                  className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition hover:text-orange-600 hover:decoration-orange-400"
                >
                  {card.title} Demo
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
