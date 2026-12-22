import { OrderStatus } from '../types';

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'Order Placed',
  'Accepted by Kitchen',
  'Preparing',
  'Ready for Pickup',
  'Collected',
];

export function getStatusIndex(status: OrderStatus): number {
  return ORDER_STATUS_SEQUENCE.indexOf(status);
}

export function getNextOrderStatus(current: OrderStatus): OrderStatus | null {
  const idx = getStatusIndex(current);
  if (idx === -1 || idx >= ORDER_STATUS_SEQUENCE.length - 1) return null;
  return ORDER_STATUS_SEQUENCE[idx + 1];
}

export function isValidStatusTransition(from: OrderStatus, to: OrderStatus): boolean {
  return getNextOrderStatus(from) === to;
}

export function getStatusActionLabel(current: OrderStatus): string | null {
  switch (current) {
    case 'Order Placed':
      return 'Accept Order';
    case 'Accepted by Kitchen':
      return 'Start Preparing';
    case 'Preparing':
      return 'Mark Ready';
    case 'Ready for Pickup':
      return 'Verify & Mark Collected';
    case 'Collected':
      return null;
  }
}

export function getShortStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'Order Placed':
      return 'Placed';
    case 'Accepted by Kitchen':
      return 'Accepted';
    case 'Preparing':
      return 'Preparing';
    case 'Ready for Pickup':
      return 'Ready';
    case 'Collected':
      return 'Collected';
  }
}

export function getStatusColors(status: OrderStatus): {
  bg: string;
  text: string;
  border: string;
  dot: string;
  chartColor: string;
} {
  switch (status) {
    case 'Order Placed':
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-800',
        border: 'border-amber-200',
        dot: 'bg-amber-500',
        chartColor: '#f59e0b',
      };
    case 'Accepted by Kitchen':
      return {
        bg: 'bg-sky-50',
        text: 'text-sky-800',
        border: 'border-sky-200',
        dot: 'bg-sky-500',
        chartColor: '#0ea5e9',
      };
    case 'Preparing':
      return {
        bg: 'bg-orange-50',
        text: 'text-orange-800',
        border: 'border-orange-200',
        dot: 'bg-orange-500',
        chartColor: '#f97316',
      };
    case 'Ready for Pickup':
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-800',
        border: 'border-emerald-200',
        dot: 'bg-emerald-500',
        chartColor: '#10b981',
      };
    case 'Collected':
      return {
        bg: 'bg-slate-100',
        text: 'text-slate-700',
        border: 'border-slate-200',
        dot: 'bg-slate-500',
        chartColor: '#475569',
      };
  }
}
