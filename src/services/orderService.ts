import { Meal, Order, OrderStatus, PaymentMethod, PickupSlot, User } from '../types';
import { isValidStatusTransition } from '../utils/orderStatus';

export interface ServiceResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

export function getSlotRemaining(slot: PickupSlot): number {
  return Math.max(0, slot.maxCapacity - slot.reservedCount);
}

export function isSlotFull(slot: PickupSlot): boolean {
  return getSlotRemaining(slot) <= 0;
}

export function isMealOrderable(meal: Meal): boolean {
  return meal.isAvailable && meal.stock > 0;
}

export function validateNewOrder(params: {
  meal: Meal | undefined;
  slot: PickupSlot | undefined;
  quantity: number;
}): ServiceResult {
  const { meal, slot, quantity } = params;
  if (!meal) {
    return { ok: false, error: 'Selected meal could not be found.' };
  }
  if (!meal.isAvailable || meal.stock <= 0) {
    return { ok: false, error: `${meal.name} is currently sold out.` };
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, error: 'Please select a valid quantity of at least 1.' };
  }
  if (quantity > meal.stock) {
    return {
      ok: false,
      error: `Only ${meal.stock} ${meal.stock === 1 ? 'portion' : 'portions'} of ${meal.name} available.`,
    };
  }
  if (!slot) {
    return { ok: false, error: 'Please choose an available pickup slot before confirming.' };
  }
  if (isSlotFull(slot)) {
    return {
      ok: false,
      error: `The ${slot.label} slot is full. Please select another pickup window.`,
    };
  }
  return { ok: true };
}

export function createOrderRecord(params: {
  student: User;
  meal: Meal;
  slot: PickupSlot;
  quantity: number;
  instructions: string;
  paymentMethod: PaymentMethod;
  tokenNumber: number;
}): Order {
  const { student, meal, slot, quantity, instructions, paymentMethod, tokenNumber } = params;
  const now = new Date().toISOString();
  const token = `CB-${tokenNumber}`;
  return {
    id: `ord-${tokenNumber}-${Date.now()}`,
    token,
    studentId: student.id,
    studentName: student.name,
    mealId: meal.id,
    mealName: meal.name,
    mealImage: meal.image,
    mealCategory: meal.category,
    isVeg: meal.isVeg,
    unitPrice: meal.price,
    quantity,
    totalAmount: meal.price * quantity,
    pickupSlotId: slot.id,
    pickupSlotLabel: slot.label,
    instructions: instructions.trim() || undefined,
    paymentMethod,
    paymentStatus: paymentMethod === 'Pay at Counter' ? 'Pay at Counter' : 'Simulated Paid',
    status: 'Order Placed',
    createdAt: now,
    updatedAt: now,
    statusHistory: [
      {
        status: 'Order Placed',
        timestamp: now,
        updatedBy: student.name,
      },
    ],
  };
}

export function validateStatusUpdate(params: {
  order: Order;
  nextStatus: OrderStatus;
  providedToken?: string;
}): ServiceResult {
  const { order, nextStatus, providedToken } = params;

  if (order.status === 'Collected') {
    return { ok: false, error: `Order ${order.token} has already been collected.` };
  }

  if (!isValidStatusTransition(order.status, nextStatus)) {
    return {
      ok: false,
      error: `Cannot move ${order.token} directly from "${order.status}" to "${nextStatus}". Follow the required kitchen stages.`,
    };
  }

  if (nextStatus === 'Collected') {
    const cleaned = (providedToken ?? '').trim().toUpperCase();
    if (!cleaned) {
      return { ok: false, error: 'Enter the student pickup token to verify collection.' };
    }
    if (cleaned !== order.token.toUpperCase()) {
      return {
        ok: false,
        error: `Invalid pickup token "${cleaned}". Expected ${order.token}. Order was not marked collected.`,
      };
    }
  }

  return { ok: true };
}
