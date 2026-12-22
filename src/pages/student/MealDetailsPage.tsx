import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Flame,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { isMealOrderable } from '../../services/orderService';
import { cn, formatCurrency } from '../../utils/formatters';
import { VegIndicator } from '../../components/common/VegIndicator';
import { EmptyState } from '../../components/common/EmptyState';

export const MealDetailsPage: React.FC = () => {
  const { mealId } = useParams<{ mealId: string }>();
  const { state, startDraftOrder, addToast } = useAppState();
  const navigate = useNavigate();

  const meal = state.meals.find((m) => m.id === mealId);
  const existingDraft = state.draftOrder?.mealId === mealId ? state.draftOrder : null;

  const [quantity, setQuantity] = useState(existingDraft?.quantity ?? 1);
  const [instructions, setInstructions] = useState(existingDraft?.instructions ?? '');

  useEffect(() => {
    if (meal && quantity > Math.max(1, meal.stock)) {
      setQuantity(Math.max(1, meal.stock));
    }
  }, [meal, quantity]);

  if (!meal) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Meal not found"
        description="This item may have been removed from today's menu."
        actionLabel="Back to Menu"
        onAction={() => navigate('/student')}
      />
    );
  }

  const orderable = isMealOrderable(meal);
  const maxQty = meal.stock;
  const total = meal.price * quantity;

  const handleContinue = () => {
    if (!orderable) {
      addToast({
        type: 'error',
        title: `${meal.name} is sold out`,
        message: 'Sold-out items cannot be ordered right now.',
      });
      return;
    }
    const res = startDraftOrder(meal.id, quantity, instructions);
    if (!res.ok) {
      addToast({ type: 'error', title: 'Cannot continue', message: res.error });
      return;
    }
    navigate('/student/pickup-slot');
  };

  return (
    <div className="mx-auto max-w-3xl animate-slide-up pb-24">
      <button
        type="button"
        onClick={() => navigate('/student')}
        className="mb-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <ArrowLeft size={14} />
        Back to Menu
      </button>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* Hero meal image */}
        <div className="relative aspect-[16/10] w-full bg-slate-100 sm:aspect-[16/8]">
          <img
            src={meal.image}
            alt={meal.name}
            className={cn('h-full w-full object-cover', !orderable && 'grayscale-[55%]')}
          />
          <div className="absolute left-4 top-4 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 shadow-sm">
              <VegIndicator isVeg={meal.isVeg} showLabel size="md" />
            </span>
            <span className="rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
              {meal.category}
            </span>
          </div>
          <div className="absolute right-4 top-4">
            {orderable ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/95 px-3 py-1 text-xs font-bold text-emerald-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {meal.stock} in stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                Sold Out
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {meal.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock size={14} className="text-orange-500" />
                  Est. prep: {meal.prepTimeMinutes} mins
                </span>
                {meal.calories && (
                  <span className="inline-flex items-center gap-1">
                    <Flame size={14} className="text-amber-500" />
                    {meal.calories}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl font-extrabold text-slate-900">
                {formatCurrency(meal.price)}
              </p>
              <p className="text-xs text-slate-500">per portion</p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">{meal.description}</p>

          {!orderable ? (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
              <div>
                <p className="font-bold">Currently Sold Out</p>
                <p className="mt-0.5 text-xs text-red-700">
                  {meal.name} is temporarily unavailable for pre-ordering. Switch to the Vendor or
                  Admin dashboard to restock this item and watch it become orderable live.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-5 border-t border-slate-100 pt-5">
              {/* Quantity selector */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-900">Quantity</label>
                  <p className="text-xs text-slate-500">
                    Maximum {maxQty} {maxQty === 1 ? 'portion' : 'portions'} available
                  </p>
                </div>

                <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-1.5">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="min-w-[2.25rem] text-center font-display text-lg font-extrabold text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= maxQty}
                    onClick={() => {
                      if (quantity >= maxQty) {
                        addToast({
                          type: 'warning',
                          title: 'Maximum stock reached',
                          message: `Only ${maxQty} portions of ${meal.name} available.`,
                        });
                        return;
                      }
                      setQuantity((q) => Math.min(maxQty, q + 1));
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Preparation instructions */}
              <div>
                <label
                  htmlFor="meal-instructions"
                  className="block text-sm font-bold text-slate-900"
                >
                  Preparation Instructions{' '}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="meal-instructions"
                  rows={3}
                  maxLength={180}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="E.g. Less spicy, extra mint chutney, no onions..."
                  className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white"
                />
                <p className="mt-1 text-right text-[11px] text-slate-400">
                  {instructions.length}/180
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky bottom action bar */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {orderable ? `${quantity} item${quantity > 1 ? 's' : ''} total` : 'Status'}
            </p>
            <p className="font-display text-xl font-extrabold text-slate-900">
              {orderable ? formatCurrency(total) : 'Unavailable'}
            </p>
          </div>
          <button
            type="button"
            disabled={!orderable}
            onClick={handleContinue}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
          >
            {orderable ? 'Continue to Pickup Slot' : 'Sold Out'}
            {orderable && <ArrowRight size={17} />}
          </button>
        </div>
      </div>
    </div>
  );
};
