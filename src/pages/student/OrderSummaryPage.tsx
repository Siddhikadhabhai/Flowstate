import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Edit3,
  MessageSquareText,
  ShoppingBag,
} from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { isSlotFull } from '../../services/orderService';
import { formatCurrency } from '../../utils/formatters';
import { VegIndicator } from '../../components/common/VegIndicator';
import { EmptyState } from '../../components/common/EmptyState';

export const OrderSummaryPage: React.FC = () => {
  const { state, addToast } = useAppState();
  const navigate = useNavigate();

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
        title="Your order summary is empty"
        description="Pick a meal from the menu to start pre-ordering."
        actionLabel="Browse Menu"
        onAction={() => navigate('/student')}
      />
    );
  }

  const total = meal.price * draft.quantity;

  const handleProceed = () => {
    if (!slot || isSlotFull(slot)) {
      addToast({
        type: 'warning',
        title: 'Pickup slot required',
        message: 'Please select an available pickup window before proceeding to payment.',
      });
      navigate('/student/pickup-slot');
      return;
    }
    if (!meal.isAvailable || meal.stock < draft.quantity) {
      addToast({
        type: 'error',
        title: 'Stock changed',
        message: `${meal.name} no longer has ${draft.quantity} portions available.`,
      });
      navigate(`/student/meal/${meal.id}`);
      return;
    }
    navigate('/student/payment');
  };

  return (
    <div className="mx-auto max-w-2xl animate-slide-up pb-24">
      <button
        type="button"
        onClick={() => navigate('/student/pickup-slot')}
        className="mb-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <ArrowLeft size={14} />
        Back to Pickup Slot
      </button>

      {/* Progress steps */}
      <div className="mb-5 flex items-center gap-2 text-xs font-semibold">
        <span className="text-emerald-600">1. Meal</span>
        <span className="h-px w-6 bg-slate-300" />
        <span className="text-emerald-600">2. Slot</span>
        <span className="h-px w-6 bg-slate-300" />
        <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-white">3. Summary</span>
        <span className="h-px w-6 bg-slate-300" />
        <span className="text-slate-400">4. Payment</span>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-xl font-extrabold text-slate-900">Order Summary</h1>
              <p className="text-xs text-slate-500">
                Review your meal details and pickup window before confirming.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/student/meal/${meal.id}`)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <Edit3 size={13} />
              Edit Order
            </button>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Meal row */}
          <div className="flex gap-4">
            <img
              src={meal.image}
              alt={meal.name}
              className="h-20 w-20 shrink-0 rounded-2xl object-cover shadow-sm"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <VegIndicator isVeg={meal.isVeg} />
                <h2 className="truncate font-display text-lg font-bold text-slate-900">
                  {meal.name}
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">{meal.category}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700">
                <span className="rounded-lg bg-slate-100 px-2 py-0.5">Qty: {draft.quantity}</span>
                <span>Unit Price: {formatCurrency(meal.price)}</span>
              </div>
            </div>
          </div>

          {/* Pickup slot */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <Clock size={18} />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Pickup Window
                </p>
                <p className="font-display text-sm font-bold text-slate-900">
                  {slot ? slot.label : 'No slot selected'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/student/pickup-slot')}
              className="text-xs font-bold text-orange-600 hover:underline"
            >
              Change
            </button>
          </div>

          {/* Preparation instructions */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              <MessageSquareText size={13} />
              Preparation Instructions
            </div>
            <p className="mt-1.5 text-sm text-slate-700">
              {draft.instructions.trim() ? draft.instructions : 'No special instructions added.'}
            </p>
          </div>

          {/* Bill breakdown */}
          <div className="space-y-2.5 border-t border-dashed border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>
                {meal.name} × {draft.quantity}
              </span>
              <span className="font-medium text-slate-900">{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Platform &amp; Packaging Fee</span>
              <span className="font-semibold text-emerald-600">Free</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 font-display text-lg font-extrabold text-slate-900">
              <span>Total Payable</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky footer */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Total Amount
            </p>
            <p className="font-display text-xl font-extrabold text-slate-900">
              {formatCurrency(total)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleProceed}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
          >
            Proceed to Payment
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
};
