import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  MapPin,
  Search,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { FoodCategory, Meal } from '../../types';
import { CAMPUS_NAME, CANTEEN_NAME, FOOD_CATEGORIES } from '../../data/seedData';
import { useAppState } from '../../hooks/useAppState';
import { getSlotRemaining, isMealOrderable, isSlotFull } from '../../services/orderService';
import { cn, formatCurrency, getGreeting } from '../../utils/formatters';
import { MealCard } from '../../components/student/MealCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';

export const StudentHomePage: React.FC = () => {
  const { state, startDraftOrder, addToast } = useAppState();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | FoodCategory>('All');
  const [vegOnly, setVegOnly] = useState(false);

  const student = state.currentUser;
  const studentId = student?.id ?? 'user-student-riya';

  const activeOrder = useMemo(
    () => state.orders.find((o) => o.studentId === studentId && o.status !== 'Collected'),
    [state.orders, studentId]
  );

  const featuredMeals = useMemo(
    () => state.meals.filter((m) => m.featured),
    [state.meals]
  );

  const filteredMeals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.meals.filter((meal) => {
      if (category !== 'All' && meal.category !== category) return false;
      if (vegOnly && !meal.isVeg) return false;
      if (
        q &&
        !meal.name.toLowerCase().includes(q) &&
        !meal.description.toLowerCase().includes(q) &&
        !meal.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.meals, query, category, vegOnly]);

  const handleViewDetails = (meal: Meal) => {
    navigate(`/student/meal/${meal.id}`);
  };

  const handleQuickAdd = (meal: Meal) => {
    if (!isMealOrderable(meal)) {
      addToast({
        type: 'warning',
        title: `${meal.name} is sold out`,
        message: 'Choose another available meal from the menu.',
      });
      return;
    }
    const res = startDraftOrder(meal.id, 1, '');
    if (!res.ok) {
      addToast({ type: 'error', title: 'Could not start order', message: res.error });
      return;
    }
    navigate('/student/pickup-slot');
  };

  const isFiltered = query.trim().length > 0 || category !== 'All' || vegOnly;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Greeting & Canteen banner */}
      <section className="rounded-3xl bg-[#0F172A] p-5 text-white shadow-sm sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-300">
              <MapPin size={13} />
              {CANTEEN_NAME} · {CAMPUS_NAME}
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {getGreeting()}, {student?.name ?? 'Riya'}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Pre-order your meal now and skip the peak lunch queue.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1.5 text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Kitchen Open
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-slate-200">
              <Clock size={12} />
              {state.pickupSlots.filter((s) => !isSlotFull(s)).length} slots open
            </span>
          </div>
        </div>

        {/* Search bar */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search thali, rice bowl, dosa, sandwich..."
              aria-label="Search meals"
              className="w-full rounded-xl border border-white/15 bg-white py-3 pl-10 pr-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-orange-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            aria-pressed={vegOnly}
            className={cn(
              'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition',
              vegOnly
                ? 'border-emerald-400 bg-emerald-500 text-white'
                : 'border-white/20 bg-white/10 text-white hover:bg-white/15'
            )}
          >
            <SlidersHorizontal size={15} />
            Veg Only
          </button>
        </div>
      </section>

      {/* Active Order Banner (if student has an ongoing order) */}
      {activeOrder && (
        <section>
          <button
            type="button"
            onClick={() => navigate(`/student/orders?order=${activeOrder.id}`)}
            className={cn(
              'group flex w-full flex-col gap-3 rounded-2xl border p-4 text-left shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between',
              activeOrder.status === 'Ready for Pickup'
                ? 'border-emerald-300 bg-emerald-50'
                : 'border-orange-200 bg-orange-50'
            )}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-sm',
                  activeOrder.status === 'Ready for Pickup' ? 'bg-emerald-600' : 'bg-orange-500'
                )}
              >
                <Ticket size={22} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-extrabold text-slate-900">
                    Active Order · {activeOrder.token}
                  </span>
                  <StatusBadge status={activeOrder.status} />
                </div>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  {activeOrder.quantity}× {activeOrder.mealName} · Pickup {activeOrder.pickupSlotLabel} ·{' '}
                  {formatCurrency(activeOrder.totalAmount)}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 group-hover:text-orange-600">
              Track Live Status
              <ArrowRight size={14} />
            </span>
          </button>
        </section>
      )}

      {/* Available Pickup Slots quick glance */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-extrabold text-slate-900">
            Today&apos;s Pickup Slots
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Updated live by admin
          </span>
        </div>
        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {state.pickupSlots.map((slot) => {
            const full = isSlotFull(slot);
            const remaining = getSlotRemaining(slot);
            return (
              <div
                key={slot.id}
                className={cn(
                  'flex min-w-[168px] shrink-0 flex-col rounded-xl border px-3.5 py-2.5',
                  full
                    ? 'border-red-200 bg-red-50/70 text-red-800'
                    : 'border-slate-200 bg-white text-slate-900'
                )}
              >
                <span className="text-xs font-bold">{slot.label}</span>
                <span
                  className={cn(
                    'mt-1 text-[11px] font-semibold',
                    full ? 'text-red-600' : 'text-emerald-600'
                  )}
                >
                  {full ? 'Full · Unavailable' : `${remaining} spots left`}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section>
        <div
          role="tablist"
          aria-label="Food categories"
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
        >
          {FOOD_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition',
                  active
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-slate-900'
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Meals row (shown when browsing All without search) */}
      {!isFiltered && featuredMeals.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 font-display text-lg font-extrabold text-slate-900">
              <Sparkles size={17} className="text-orange-500" />
              Featured Today
            </h2>
            <span className="text-xs font-medium text-slate-500">Most ordered on campus</span>
          </div>
          <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
            {featuredMeals.slice(0, 3).map((meal) => (
              <div key={meal.id} className="w-[270px] shrink-0 sm:w-auto">
                <MealCard
                  meal={meal}
                  compact
                  onViewDetails={handleViewDetails}
                  onQuickAdd={handleQuickAdd}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Full Menu grid */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            {category === 'All' ? 'All Menu Items' : category}
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {filteredMeals.length} {filteredMeals.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {filteredMeals.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No meals match your search"
            description="Try a different keyword, switch categories, or turn off the Veg Only filter."
            actionLabel="Clear Filters"
            onAction={() => {
              setQuery('');
              setCategory('All');
              setVegOnly(false);
            }}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMeals.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                onViewDetails={handleViewDetails}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
