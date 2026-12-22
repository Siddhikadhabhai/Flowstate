import React from 'react';
import { Clock, Plus, Sparkles } from 'lucide-react';
import { Meal } from '../../types';
import { isMealOrderable } from '../../services/orderService';
import { cn, formatCurrency } from '../../utils/formatters';
import { VegIndicator } from '../common/VegIndicator';

interface MealCardProps {
  meal: Meal;
  onViewDetails: (meal: Meal) => void;
  onQuickAdd?: (meal: Meal) => void;
  compact?: boolean;
}

export const MealCard: React.FC<MealCardProps> = ({
  meal,
  onViewDetails,
  onQuickAdd,
  compact = false,
}) => {
  const orderable = isMealOrderable(meal);
  const lowStock = orderable && meal.stock <= 5;

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-all duration-200',
        orderable
          ? 'hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-lg'
          : 'opacity-85'
      )}
    >
      {/* Image */}
      <button
        type="button"
        onClick={() => onViewDetails(meal)}
        className={cn(
          'relative block w-full overflow-hidden bg-slate-100 text-left',
          compact ? 'aspect-[16/10]' : 'aspect-[4/3]'
        )}
      >
        <img
          src={meal.image}
          alt={meal.name}
          loading="lazy"
          className={cn(
            'h-full w-full object-cover transition-transform duration-300',
            orderable ? 'group-hover:scale-105' : 'grayscale-[55%]'
          )}
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="inline-flex items-center rounded-full bg-white/95 px-2 py-1 shadow-sm backdrop-blur-sm">
            <VegIndicator isVeg={meal.isVeg} />
          </span>
          {meal.featured && orderable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Sparkles size={10} className="text-orange-400" />
              Popular
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3">
          {orderable ? (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-sm',
                lowStock
                  ? 'bg-amber-50/95 text-amber-800 border border-amber-200'
                  : 'bg-emerald-50/95 text-emerald-700 border border-emerald-200'
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  lowStock ? 'bg-amber-500' : 'bg-emerald-500'
                )}
              />
              {lowStock ? `${meal.stock} left` : 'Available'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              Sold Out
            </span>
          )}
        </div>
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(meal)}
            className="text-left"
          >
            <h3 className="font-display text-base font-bold text-slate-900 transition group-hover:text-orange-600">
              {meal.name}
            </h3>
          </button>
          <span className="shrink-0 font-display text-base font-extrabold text-slate-900">
            {formatCurrency(meal.price)}
          </span>
        </div>

        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
          {meal.description}
        </p>

        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Clock size={13} className="text-slate-400" />
            {meal.prepTimeMinutes} min prep
          </span>

          <div className="flex items-center gap-1.5">
            {orderable && onQuickAdd ? (
              <>
                <button
                  type="button"
                  onClick={() => onViewDetails(meal)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => onQuickAdd(meal)}
                  className="inline-flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600"
                >
                  <Plus size={13} strokeWidth={2.5} />
                  Add
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onViewDetails(meal)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  orderable
                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                )}
              >
                {orderable ? 'View Details' : 'Unavailable'}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
