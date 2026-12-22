import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Home, ShoppingBag } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../../components/common/EmptyState';

export const ConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { state } = useAppState();
  const navigate = useNavigate();

  const order =
    state.orders.find((o) => o.id === orderId) ??
    (state.lastConfirmedOrderId
      ? state.orders.find((o) => o.id === state.lastConfirmedOrderId)
      : undefined);

  if (!order) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Order confirmation unavailable"
        description="View your active orders or head back to the menu to place a new order."
        actionLabel="Back to Menu"
        onAction={() => navigate('/student')}
      />
    );
  }

  return (
    <div className="mx-auto max-w-lg animate-pop-in py-4">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white text-center shadow-md">
        <div className="bg-[#0F172A] px-6 pb-8 pt-9 text-white">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg animate-pulse-ring">
            <CheckCircle2 size={36} strokeWidth={2.5} />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Order Confirmed!
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Your meal is queued with the kitchen. Show this token at pickup.
          </p>

          {/* Prominent pickup token */}
          <div className="mx-auto mt-6 max-w-xs rounded-2xl border-2 border-dashed border-orange-400/70 bg-white/10 px-6 py-5 backdrop-blur-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-orange-300">
              Pickup Token
            </p>
            <p className="mt-1 font-display text-5xl font-extrabold tracking-wider text-white">
              {order.token}
            </p>
          </div>
        </div>

        <div className="space-y-4 p-6 text-left">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <img
              src={order.mealImage}
              alt={order.mealName}
              className="h-14 w-14 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-bold text-slate-900">
                {order.quantity}× {order.mealName}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <Clock size={12} className="text-orange-500" />
                {order.pickupSlotLabel}
              </p>
            </div>
            <span className="font-display text-lg font-extrabold text-slate-900">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-slate-400">Payment</p>
              <p className="mt-0.5 font-bold text-slate-800">{order.paymentMethod}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-slate-400">Current Status</p>
              <p className="mt-0.5 font-bold text-amber-700">{order.status}</p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate(`/student/orders?order=${order.id}`)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
            >
              Track Order
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/student')}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <Home size={16} />
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
