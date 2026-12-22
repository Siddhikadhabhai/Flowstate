import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Flame,
  IndianRupee,
  Package,
} from 'lucide-react';
import {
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
import { useAppState } from '../../hooks/useAppState';
import { ORDER_STATUS_SEQUENCE, getShortStatusLabel, getStatusColors } from '../../utils/orderStatus';
import { formatCurrency, formatRelativeTime } from '../../utils/formatters';
import { MetricCard } from '../../components/common/MetricCard';

export const AdminOverviewPage: React.FC = () => {
  const { state } = useAppState();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const totalOrders = state.orders.length;
    const completedOrders = state.orders.filter((o) => o.status === 'Collected').length;
    const activeOrders = totalOrders - completedOrders;
    const simulatedSales = state.orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const availableMeals = state.meals.filter((m) => m.isAvailable && m.stock > 0).length;
    const totalCap = state.pickupSlots.reduce((sum, s) => sum + s.maxCapacity, 0);
    const totalReserved = state.pickupSlots.reduce((sum, s) => sum + s.reservedCount, 0);
    const utilization = totalCap > 0 ? Math.round((totalReserved / totalCap) * 100) : 0;

    return {
      totalOrders,
      activeOrders,
      completedOrders,
      simulatedSales,
      availableMeals,
      utilization,
      totalReserved,
      totalCap,
    };
  }, [state.orders, state.meals, state.pickupSlots]);

  const ordersBySlot = useMemo(() => {
    return state.pickupSlots.map((slot) => ({
      name: slot.startTime.replace(':00 ', ' ').replace(':15 ', ':15 ').replace(':30 ', ':30 ').replace(':45 ', ':45 '),
      fullLabel: slot.label,
      orders: state.orders.filter((o) => o.pickupSlotId === slot.id).length,
      reserved: slot.reservedCount,
    }));
  }, [state.orders, state.pickupSlots]);

  const statusDistribution = useMemo(() => {
    return ORDER_STATUS_SEQUENCE.map((status) => ({
      name: getShortStatusLabel(status),
      fullName: status,
      value: state.orders.filter((o) => o.status === status).length,
      color: getStatusColors(status).chartColor,
    })).filter((d) => d.value > 0);
  }, [state.orders]);

  const popularMeals = useMemo(() => {
    const tally = new Map<string, { name: string; image: string; qty: number; revenue: number }>();
    for (const order of state.orders) {
      const prev = tally.get(order.mealId) ?? {
        name: order.mealName,
        image: order.mealImage,
        qty: 0,
        revenue: 0,
      };
      prev.qty += order.quantity;
      prev.revenue += order.totalAmount;
      tally.set(order.mealId, prev);
    }
    return Array.from(tally.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [state.orders]);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* KPI grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Total Orders"
          value={metrics.totalOrders}
          sublabel="Seeded + live prototype orders"
          icon={ClipboardList}
          tone="navy"
          onClick={() => navigate('/admin/orders')}
        />
        <MetricCard
          label="Active Orders"
          value={metrics.activeOrders}
          sublabel="Placed, accepted, preparing, or ready"
          icon={Flame}
          tone="orange"
          onClick={() => navigate('/admin/orders')}
        />
        <MetricCard
          label="Completed Orders"
          value={metrics.completedOrders}
          sublabel="Verified & collected at counter"
          icon={CheckCircle2}
          tone="green"
          onClick={() => navigate('/admin/orders')}
        />
        <MetricCard
          label="Simulated Sales"
          value={formatCurrency(metrics.simulatedSales)}
          sublabel="Prototype revenue across orders"
          icon={IndianRupee}
          tone="sky"
          onClick={() => navigate('/admin/insights')}
        />
        <MetricCard
          label="Available Menu Items"
          value={`${metrics.availableMeals} / ${state.meals.length}`}
          sublabel={`${state.meals.length - metrics.availableMeals} sold out or paused`}
          icon={Package}
          tone={metrics.availableMeals < state.meals.length ? 'amber' : 'green'}
          onClick={() => navigate('/admin/inventory')}
        />
        <MetricCard
          label="Pickup Slot Utilization"
          value={`${metrics.utilization}%`}
          sublabel={`${metrics.totalReserved} of ${metrics.totalCap} total spots booked`}
          icon={CalendarClock}
          tone={metrics.utilization >= 80 ? 'red' : 'navy'}
          onClick={() => navigate('/admin/slots')}
        />
      </section>

      {/* Charts row */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                Orders by Pickup Window
              </h2>
              <p className="text-xs text-slate-500">Reserved demand vs live tracked orders</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/slots')}
              className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:underline"
            >
              Manage Slots
              <ArrowRight size={13} />
            </button>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ordersBySlot} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                    boxShadow: '0 4px 16px rgba(15,23,42,0.08)',
                  }}
                />
                <Bar dataKey="reserved" name="Slot Reserved" fill="#0F172A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="orders" name="Active + Past Orders" fill="#F97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900">
              Order Status Distribution
            </h2>
            <p className="text-xs text-slate-500">Real-time breakdown across pipeline</p>
          </div>
          <div className="mt-2 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="value"
                  nameKey="fullName"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {statusDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
            {statusDistribution.map((entry) => (
              <div key={entry.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name}
                </span>
                <span className="font-bold text-slate-900">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom row: Popular meals + Recent activity */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                Popular Meals
              </h2>
              <p className="text-xs text-slate-500">Top ordered items by total portions</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/insights')}
              className="text-xs font-bold text-orange-600 hover:underline"
            >
              Full Insights
            </button>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {popularMeals.map((meal, idx) => (
              <div key={meal.name} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                <span className="w-5 text-center font-display text-sm font-extrabold text-slate-400">
                  {idx + 1}
                </span>
                <img
                  src={meal.image}
                  alt={meal.name}
                  className="h-11 w-11 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold text-slate-900">
                    {meal.name}
                  </p>
                  <p className="text-xs text-slate-500">{meal.qty} portions ordered</p>
                </div>
                <span className="font-display text-sm font-extrabold text-slate-900">
                  {formatCurrency(meal.revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6">
          <div className="flex items-center gap-2">
            <Activity size={17} className="text-orange-500" />
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                Recent Activity
              </h2>
              <p className="text-xs text-slate-500">Live audit stream across Student, Vendor, Admin</p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {state.activityLog.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900">{item.actor}</span>
                    <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                      {item.role}
                    </span>
                    {item.token && (
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        {item.token}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{item.message}</p>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-slate-400">
                  {formatRelativeTime(item.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
