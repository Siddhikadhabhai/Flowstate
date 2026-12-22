import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
  ShoppingBag,
  Smartphone,
  Store,
} from 'lucide-react';
import { PaymentMethod } from '../../types';
import { useAppState } from '../../hooks/useAppState';
import { cn, formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../../components/common/EmptyState';

const METHODS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: typeof Smartphone;
}> = [
  {
    id: 'UPI',
    title: 'UPI (Simulated)',
    subtitle: 'Instant campus UPI demo confirmation',
    icon: Smartphone,
  },
  {
    id: 'Card',
    title: 'Debit / Credit Card (Simulated)',
    subtitle: 'No real card details required',
    icon: CreditCard,
  },
  {
    id: 'Pay at Counter',
    title: 'Pay at Counter',
    subtitle: 'Show your token and pay on pickup',
    icon: Store,
  },
];

export const PaymentPage: React.FC = () => {
  const { state, placeOrderFromDraft, addToast } = useAppState();
  const navigate = useNavigate();

  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const draft = state.draftOrder;
  const meal = draft ? state.meals.find((m) => m.id === draft.mealId) : undefined;
  const slot =
    draft && draft.pickupSlotId
      ? state.pickupSlots.find((s) => s.id === draft.pickupSlotId)
      : undefined;

  if (!draft || !meal) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Nothing to pay for"
        description="Select a meal and pickup slot before completing checkout."
        actionLabel="Browse Menu"
        onAction={() => navigate('/student')}
      />
    );
  }

  const total = meal.price * draft.quantity;

  const handleConfirm = () => {
    setError(null);
    setSubmitting(true);

    window.setTimeout(() => {
      const result = placeOrderFromDraft(method);
      setSubmitting(false);
      if (!result.ok || !result.data) {
        setError(result.error ?? 'Could not complete order.');
        addToast({
          type: 'error',
          title: 'Order not placed',
          message: result.error,
        });
        return;
      }
      navigate(`/student/confirmation/${result.data.id}`, { replace: true });
    }, 550);
  };

  return (
    <div className="mx-auto max-w-2xl animate-slide-up pb-24">
      <button
        type="button"
        onClick={() => navigate('/student/summary')}
        className="mb-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <ArrowLeft size={14} />
        Back to Summary
      </button>

      {/* Prototype disclaimer banner */}
      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-900">
        <Info size={17} className="mt-0.5 shrink-0 text-sky-600" />
        <div>
          <p className="font-bold">Simulated Payment Screen (Prototype Only)</p>
          <p className="mt-0.5 text-sky-800">
            No real money is charged and no banking, UPI PIN, or card credentials are collected.
            Confirming generates a live pickup token immediately.
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h1 className="font-display text-xl font-extrabold text-slate-900">
              Choose Payment Method
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              {draft.quantity}× {meal.name} · {slot?.label ?? 'No slot'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Amount
            </p>
            <p className="font-display text-2xl font-extrabold text-slate-900">
              {formatCurrency(total)}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3" role="radiogroup" aria-label="Payment methods">
          {METHODS.map((opt) => {
            const Icon = opt.icon;
            const selected = method === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setMethod(opt.id)}
                className={cn(
                  'flex w-full items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition',
                  selected
                    ? 'border-orange-500 bg-orange-50/70 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                )}
              >
                <div
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                    selected ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-600'
                  )}
                >
                  <Icon size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-slate-900">{opt.title}</p>
                  <p className="text-xs text-slate-500">{opt.subtitle}</p>
                </div>
                <span
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                    selected ? 'border-orange-500 bg-orange-500 text-white' : 'border-slate-300'
                  )}
                >
                  {selected && <CheckCircle2 size={14} />}
                </span>
              </button>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700"
          >
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-xs text-slate-600">
          Next token reserved on confirmation:{' '}
          <strong className="font-display text-sm text-slate-900">
            CB-{state.nextTokenNumber}
          </strong>
        </div>
      </div>

      {/* Sticky footer */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {method}
            </p>
            <p className="font-display text-xl font-extrabold text-slate-900">
              {formatCurrency(total)}
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Confirming...
              </>
            ) : (
              <>
                <CheckCircle2 size={17} />
                {method === 'Pay at Counter'
                  ? 'Confirm Pre-Order'
                  : `Confirm Simulated Payment`}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
