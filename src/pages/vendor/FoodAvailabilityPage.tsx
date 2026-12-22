import React, { useState } from 'react';
import { Minus, Plus, Search } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { cn, formatCurrency } from '../../utils/formatters';
import { VegIndicator } from '../../components/common/VegIndicator';

export const FoodAvailabilityPage: React.FC = () => {
  const { state, updateMealStock, toggleMealAvailability } = useAppState();
  const [query, setQuery] = useState('');

  const meals = state.meals.filter((m) =>
    `${m.name} ${m.category}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-extrabold text-slate-900">
            Live Menu Stock &amp; Availability
          </h2>
          <p className="text-xs text-slate-500">
            Any stock or toggle update reflects immediately in the Student app and Admin console.
          </p>
        </div>
        <div className="relative sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter meals..."
            aria-label="Filter meals"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-orange-500 focus:bg-white"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Meal</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Current Stock</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Availability Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {meals.map((meal) => {
                const isLive = meal.isAvailable && meal.stock > 0;
                return (
                  <tr key={meal.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={meal.image}
                          alt={meal.name}
                          className={cn(
                            'h-11 w-11 shrink-0 rounded-xl object-cover',
                            !isLive && 'grayscale-[60%] opacity-75'
                          )}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <VegIndicator isVeg={meal.isVeg} />
                            <span className="font-display font-bold text-slate-900">
                              {meal.name}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {meal.prepTimeMinutes} min prep
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-600">
                      {meal.category}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {formatCurrency(meal.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
                        <button
                          type="button"
                          aria-label={`Decrease stock for ${meal.name}`}
                          onClick={() => updateMealStock(meal.id, Math.max(0, meal.stock - 1))}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-100"
                        >
                          <Minus size={13} />
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={200}
                          aria-label={`Stock quantity for ${meal.name}`}
                          value={meal.stock}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            updateMealStock(meal.id, Number.isNaN(val) ? 0 : val);
                          }}
                          className="w-12 bg-transparent text-center font-display text-sm font-extrabold text-slate-900 outline-none"
                        />
                        <button
                          type="button"
                          aria-label={`Increase stock for ${meal.name}`}
                          onClick={() => updateMealStock(meal.id, meal.stock + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-100"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                          isLive
                            ? meal.stock <= 5
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-red-200 bg-red-50 text-red-700'
                        )}
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            isLive
                              ? meal.stock <= 5
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                              : 'bg-red-500'
                          )}
                        />
                        {isLive ? (meal.stock <= 5 ? 'Low Stock' : 'Available') : 'Sold Out'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={meal.isAvailable}
                        aria-label={`Toggle availability for ${meal.name}`}
                        onClick={() => toggleMealAvailability(meal.id)}
                        className={cn(
                          'relative inline-flex h-7 w-12 items-center rounded-full transition-colors',
                          meal.isAvailable ? 'bg-emerald-500' : 'bg-slate-300'
                        )}
                      >
                        <span
                          className={cn(
                            'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
                            meal.isAvailable ? 'translate-x-6' : 'translate-x-1'
                          )}
                        />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
