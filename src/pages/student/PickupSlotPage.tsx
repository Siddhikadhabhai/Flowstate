import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, CalendarClock, ShoppingBag } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { isSlotFull } from '../../services/orderService';
import { PickupSlot } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { PickupSlotCard } from '../../components/student/PickupSlotCard';
import { EmptyState } from '../../components/common/EmptyState';

export const PickupSlotPage: React.FC = () => {
  const { state, updateDraftOrder, addToast } = useAppState();
  const navigate = useNavigate();

  const draft = state.draftOrder;
  const meal = draft ? state.meals.find((m) => m.id === draft.mealId) : undefined;
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!draft || !meal) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="No meal selected yet"
        description="Start by picking a meal from the campus canteen menu."
        actionLabel="Browse Menu"
        onAction={() => navigate('/student')}
      />
    );
  }

  const selectedSlot = draft.pickupSlotId
    ? state.pickupSlots.find((s) => s.id === draft.pickupSlotId)
    : undefined;
  const selectedIsValid = selectedSlot && !isSlotFull(selectedSlot);

  const handleSelect = (slot: PickupSlot) => {
    if (isSlotFull(slot)) {
      setValidationError(`The ${slot.label} slot is full. Please choose an available window.`);
      addToast({
        type: 'warning',
        title: 'Pickup slot is full',
        message: 'Please select another available time slot.',
      });
      return;
    }
    setValidationError(null);
    updateDraftOrder({ pickupSlotId: slot.id });
  };

  const handleContinue = () => {
    if (!selectedSlot) {
      setValidationError('Please select an available pickup slot before continuing.');
      addToast({
        type: 'warning',
        title: 'Pickup slot required',
        message: 'Choose an open time window to reserve your meal.',
      });
      return;
    }
    if (isSlotFull(selectedSlot)) {
      setValidationError('Your selected slot just filled up. Please choose another available window.');
      updateDraftOrder({ pickupSlotId: null });
      return;
    }
    navigate('/student/summary');
  };

  return (
    <div className="mx-auto max-w-3xl animate-slide-up pb-24">
      <button
        type="button"
        onClick={() => navigate(`/student/meal/${meal.id}`)}
        className="mb-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <ArrowLeft size={14} />
        Back to Meal
      </button>

      {/* Progress steps */}
      <div className="mb-5 flex items-center gap-2 text-xs font-semibold">
        <span className="text-emerald-600">1. Meal</span>
        <span className="h-px w-6 bg-slate-300" />
        <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-white">2. Pickup Slot</span>
        <span className="h-px w-6 bg-slate-300" />
        <span className="text-slate-400">3. Summary</span>
        <span className="h-px w-6 bg-slate-300" />
        <span className="text-slate-400">4. Payment</span>
      </div>

      {/* Selected meal mini summary */}
      <div className="mb-5 flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <img
          src={meal.image}
          alt={meal.name}
          className="h-14 w-14 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-sm font-bold text-slate-900">
            {draft.quantity}× {meal.name}
          </p>
          <p className="text-xs text-slate-500">
            {formatCurrency(meal.price)} each · Est. {meal.prepTimeMinutes} min prep
          </p>
        </div>
        <span className="font-display text-base font-extrabold text-slate-900">
          {formatCurrency(meal.price * draft.quantity)}
        </span>
      </div>

      {/* Slots list */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <CalendarClock size={20} />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-slate-900">
              Select a Pickup Slot
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Choose a 15-minute window so the kitchen prepares your meal fresh for arrival.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {state.pickupSlots.map((slot) => (
            <PickupSlotCard
              key={slot.id}
              slot={slot}
              selected={draft.pickupSlotId === slot.id && !isSlotFull(slot)}
              onSelect={handleSelect}
            />
          ))}
        </div>

        {validationError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
          >
            <AlertCircle size={15} className="shrink-0" />
            <span>{validationError}</span>
          </div>
        )}
      </div>

      {/* Sticky footer */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Selected Window
            </p>
            <p className="truncate font-display text-sm font-extrabold text-slate-900 sm:text-base">
              {selectedIsValid ? selectedSlot.label : 'Choose an available slot'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleContinue}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
          >
            Continue to Summary
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
};
