import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { ORDER_STATUS_SEQUENCE, getShortStatusLabel, getStatusColors } from '../../utils/orderStatus';

export const InsightsPage: React.FC = () => {
  const { state } = useAppState();

  const popularMealsData = useMemo(() => {
    const map = new Map<string, { name: string; portions: number }>();
    for (const order of state.orders) {
      const existing = map.get(order.mealName) ?? { name: order.mealName, portions: 0 };
      existing.portions += order.quantity;
      map.set(order.mealName, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.portions - a.portions);
  }, [state.orders]);

  const pickupWindowData = useMemo(() => {
    return state.pickupSlots.map((slot) => ({
      window: slot.startTime,
      reserved: slot.reservedCount,
      capacity: slot.maxCapacity,
    }));
  }, [state.pickupSlots]);

  const statusData = useMemo(() => {
    return ORDER_STATUS_SEQUENCE.map((status) => ({
      name: getShortStatusLabel(status),
      count: state.orders.filter((o) => o.status === status).length,
      color: getStatusColors(status).chartColor,
    })).filter((d) => d.count > 0);
  }, [state.orders]);

  // Prototype peak ordering trend (combines realistic baseline with live slot load)
  const peakPeriodData = useMemo(() => {
    const slotReserved = (idx: number) => state.pickupSlots[idx]?.reservedCount ?? 0;
    return [
      { time: '11:30', demand: 4 },
      { time: '12:00', demand: 8 + slotReserved(0) },
      { time: '12:15', demand: 12 + slotReserved(1) },
      { time: '12:30', demand: 14 + slotReserved(2) },
      { time: '12:45', demand: 9 + slotReserved(3) },
      { time: '01:00', demand: 6 + slotReserved(4) },
      { time: '01:30', demand: 3 },
    ];
  }, [state.pickupSlots]);

  const inventoryData = useMemo(() => {
    return state.meals.map((meal) => ({
      name: meal.name.length > 13 ? `${meal.name.slice(0, 12)}…` : meal.name,
      stock: meal.isAvailable ? meal.stock : 0,
      fill: !meal.isAvailable || meal.stock === 0 ? '#ef4444' : meal.stock <= 5 ? '#f59e0b' : '#10b981',
    }));
  }, [state.meals]);

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs leading-relaxed text-orange-950">
        <Info size={16} className="mt-0.5 shrink-0 text-orange-600" />
        <p>
          <strong>Prototype Analytics Notice:</strong> Visualizations are dynamically computed from
          your live FlowState LocalStorage orders, stock levels, and pickup slots, supplemented
          with baseline lunch-rush estimates for peak period forecasting.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Most popular meals */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-display text-base font-extrabold text-slate-900">
            Most Popular Meals
          </h2>
          <p className="text-xs text-slate-500">Total portions ordered across all orders</p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={popularMealsData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 24, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: '#334155' }} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="portions" name="Portions" fill="#F97316" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Peak ordering periods */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-display text-base font-extrabold text-slate-900">
            Peak Ordering Periods
          </h2>
          <p className="text-xs text-slate-500">Simulated lunch demand curve (live weighted)</p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={peakPeriodData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="peakGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F97316" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#F97316" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="demand"
                  name="Est. Demand"
                  stroke="#EA580C"
                  strokeWidth={2.5}
                  fill="url(#peakGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Orders by pickup window */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-display text-base font-extrabold text-slate-900">
            Pickup Window Utilization
          </h2>
          <p className="text-xs text-slate-500">Reserved spots compared to max slot capacity</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pickupWindowData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="window" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="capacity" name="Max Capacity" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="reserved" name="Reserved" fill="#0F172A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Status distribution */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-display text-base font-extrabold text-slate-900">
            Order Status Distribution
          </h2>
          <p className="text-xs text-slate-500">Current breakdown of all tracked orders</p>
          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-56 w-full sm:w-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full flex-1 space-y-2 text-xs">
              {statusData.map((entry) => (
                <div
                  key={entry.name}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"
                >
                  <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    {entry.name}
                  </span>
                  <span className="font-display text-sm font-extrabold text-slate-900">
                    {entry.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Inventory availability */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900">
              Inventory Availability
            </h2>
            <p className="text-xs text-slate-500">
              Green: healthy stock · Amber: low stock (≤5) · Red: sold out / paused
            </p>
          </div>
        </div>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={inventoryData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="stock" name="Available Stock" radius={[6, 6, 0, 0]}>
                {inventoryData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
