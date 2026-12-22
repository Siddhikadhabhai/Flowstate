import React, { useEffect, useState } from 'react';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Order } from '../../types';

interface TokenVerifyModalProps {
  order: Order | null;
  open: boolean;
  onClose: () => void;
  onVerify: (orderId: string, tokenInput: string) => { ok: boolean; error?: string };
}

export const TokenVerifyModal: React.FC<TokenVerifyModalProps> = ({
  order,
  open,
  onClose,
  onVerify,
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTokenInput('');
      setError(null);
    }
  }, [open, order?.id]);

  if (!order) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onVerify(order.id, tokenInput);
    if (res.ok) {
      onClose();
    } else {
      setError(res.error ?? 'Invalid token.');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Verify Pickup Token"
      subtitle={`Confirm the token shown by ${order.studentName} before handing over ${order.quantity}× ${order.mealName}.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Order</span>
            <span className="font-semibold text-slate-900">
              {order.quantity}× {order.mealName}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-slate-500">Pickup Slot</span>
            <span className="font-medium text-slate-700">{order.pickupSlotLabel}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-slate-500">Payment</span>
            <span className="font-medium text-slate-700">{order.paymentStatus}</span>
          </div>
        </div>

        <div>
          <label
            htmlFor="pickup-token-input"
            className="block text-xs font-bold uppercase tracking-wide text-slate-600"
          >
            Student Pickup Token
          </label>
          <input
            id="pickup-token-input"
            type="text"
            value={tokenInput}
            onChange={(e) => {
              setTokenInput(e.target.value.toUpperCase());
              if (error) setError(null);
            }}
            placeholder={`Enter e.g. ${order.token}`}
            autoFocus
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-center font-display text-xl font-extrabold tracking-widest text-slate-900 uppercase placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-orange-500"
          />
          <p className="mt-1.5 text-[11px] text-slate-500">
            Demo tip: Try entering a wrong token like <span className="font-mono">CB-999</span> to
            see validation, then enter <span className="font-mono font-semibold">{order.token}</span>.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <ShieldCheck size={16} />
            Verify &amp; Collect
          </button>
        </div>
      </form>
    </Modal>
  );
};
