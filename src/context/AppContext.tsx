import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityLogItem,
  AppDataState,
  DraftOrder,
  Meal,
  Order,
  OrderStatus,
  PaymentMethod,
  PickupSlot,
  ToastMessage,
  User,
  UserRole,
} from '../types';
import { createInitialAppState, DEMO_USERS } from '../data/seedData';
import { clearAppState, loadAppState, saveAppState } from '../services/storageService';
import {
  createOrderRecord,
  ServiceResult,
  validateNewOrder,
  validateStatusUpdate,
} from '../services/orderService';

export interface AppContextValue {
  state: AppDataState;
  toasts: ToastMessage[];
  // Toast controls
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  // Auth & role switching
  loginAsRole: (role: UserRole) => User;
  logout: () => void;
  // Draft order workflow (student)
  startDraftOrder: (mealId: string, quantity?: number, instructions?: string) => ServiceResult;
  updateDraftOrder: (patch: Partial<DraftOrder>) => void;
  clearDraftOrder: () => void;
  placeOrderFromDraft: (paymentMethod: PaymentMethod) => ServiceResult<Order>;
  // Vendor & Admin order actions
  advanceOrderStatus: (
    orderId: string,
    targetStatus: OrderStatus,
    providedToken?: string
  ) => ServiceResult<Order>;
  // Inventory management (Vendor & Admin)
  updateMealStock: (mealId: string, stock: number) => ServiceResult<Meal>;
  toggleMealAvailability: (mealId: string, isAvailable?: boolean) => ServiceResult<Meal>;
  // Pickup slot management (Admin)
  updateSlotCapacity: (slotId: string, maxCapacity: number) => ServiceResult<PickupSlot>;
  // Reset
  resetDemoData: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function appendActivity(
  log: ActivityLogItem[],
  actor: string,
  role: UserRole,
  message: string,
  token?: string
): ActivityLogItem[] {
  const entry: ActivityLogItem = {
    id: makeId('act'),
    timestamp: new Date().toISOString(),
    actor,
    role,
    message,
    token,
  };
  return [entry, ...log].slice(0, 40);
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppDataState>(() => {
    const saved = loadAppState();
    return saved ?? createInitialAppState();
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Cross-tab sync so opening two windows works seamlessly during demos
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'flowstate_state_v1' && event.newValue) {
        const refreshed = loadAppState();
        if (refreshed) {
          setState(refreshed);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = makeId('toast');
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const loginAsRole = useCallback(
    (role: UserRole): User => {
      const user = DEMO_USERS[role];
      setState((prev) => ({
        ...prev,
        currentUser: user,
      }));
      addToast({
        type: 'info',
        title: `Switched to ${role === 'student' ? 'Student' : role === 'vendor' ? 'Canteen Vendor' : 'Campus Admin'}`,
        message: `Signed in as ${user.name}. Shared demo data preserved.`,
      });
      return user;
    },
    [addToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentUser: null,
    }));
  }, []);

  const startDraftOrder = useCallback(
    (mealId: string, quantity = 1, instructions = ''): ServiceResult => {
      const meal = state.meals.find((m) => m.id === mealId);
      if (!meal) {
        return { ok: false, error: 'Meal not found.' };
      }
      if (!meal.isAvailable || meal.stock <= 0) {
        return { ok: false, error: `${meal.name} is currently sold out.` };
      }
      if (quantity > meal.stock) {
        return { ok: false, error: `Only ${meal.stock} portions of ${meal.name} available.` };
      }
      setState((prev) => ({
        ...prev,
        draftOrder: {
          mealId,
          quantity,
          instructions,
          pickupSlotId: prev.draftOrder?.mealId === mealId ? prev.draftOrder.pickupSlotId : null,
        },
      }));
      return { ok: true };
    },
    [state.meals]
  );

  const updateDraftOrder = useCallback((patch: Partial<DraftOrder>) => {
    setState((prev) => {
      if (!prev.draftOrder) return prev;
      return {
        ...prev,
        draftOrder: {
          ...prev.draftOrder,
          ...patch,
        },
      };
    });
  }, []);

  const clearDraftOrder = useCallback(() => {
    setState((prev) => ({
      ...prev,
      draftOrder: null,
    }));
  }, []);

  const placeOrderFromDraft = useCallback(
    (paymentMethod: PaymentMethod): ServiceResult<Order> => {
      const student = state.currentUser ?? DEMO_USERS.student;
      const draft = state.draftOrder;
      if (!draft) {
        return { ok: false, error: 'No order draft found. Please select a meal first.' };
      }

      const meal = state.meals.find((m) => m.id === draft.mealId);
      const slot = draft.pickupSlotId
        ? state.pickupSlots.find((s) => s.id === draft.pickupSlotId)
        : undefined;

      const validation = validateNewOrder({ meal, slot, quantity: draft.quantity });
      if (!validation.ok || !meal || !slot) {
        return { ok: false, error: validation.error ?? 'Unable to confirm order.' };
      }

      const newOrder = createOrderRecord({
        student,
        meal,
        slot,
        quantity: draft.quantity,
        instructions: draft.instructions,
        paymentMethod,
        tokenNumber: state.nextTokenNumber,
      });

      setState((prev) => {
        const updatedMeals = prev.meals.map((m) => {
          if (m.id !== meal.id) return m;
          const remaining = Math.max(0, m.stock - draft.quantity);
          return {
            ...m,
            stock: remaining,
            isAvailable: remaining > 0 ? m.isAvailable : false,
          };
        });

        const updatedSlots = prev.pickupSlots.map((s) =>
          s.id === slot.id
            ? { ...s, reservedCount: Math.min(s.maxCapacity, s.reservedCount + 1) }
            : s
        );

        return {
          ...prev,
          meals: updatedMeals,
          pickupSlots: updatedSlots,
          orders: [newOrder, ...prev.orders],
          nextTokenNumber: prev.nextTokenNumber + 1,
          draftOrder: null,
          lastConfirmedOrderId: newOrder.id,
          activityLog: appendActivity(
            prev.activityLog,
            student.name,
            'student',
            `Placed order for ${newOrder.quantity}× ${newOrder.mealName} (${newOrder.pickupSlotLabel})`,
            newOrder.token
          ),
        };
      });

      addToast({
        type: 'success',
        title: `Order Confirmed · ${newOrder.token}`,
        message: `${newOrder.quantity}× ${newOrder.mealName} booked for ${newOrder.pickupSlotLabel}.`,
      });

      return { ok: true, data: newOrder };
    },
    [addToast, state.currentUser, state.draftOrder, state.meals, state.nextTokenNumber, state.pickupSlots]
  );

  const advanceOrderStatus = useCallback(
    (
      orderId: string,
      targetStatus: OrderStatus,
      providedToken?: string
    ): ServiceResult<Order> => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) {
        return { ok: false, error: 'Order not found.' };
      }

      const validation = validateStatusUpdate({ order, nextStatus: targetStatus, providedToken });
      if (!validation.ok) {
        addToast({
          type: 'error',
          title: 'Status update blocked',
          message: validation.error,
        });
        return { ok: false, error: validation.error };
      }

      const actorName = state.currentUser?.name ?? 'Ravi';
      const actorRole = state.currentUser?.role ?? 'vendor';
      const now = new Date().toISOString();

      const updatedOrder: Order = {
        ...order,
        status: targetStatus,
        updatedAt: now,
        statusHistory: [
          ...order.statusHistory,
          { status: targetStatus, timestamp: now, updatedBy: actorName },
        ],
      };

      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? updatedOrder : o)),
        activityLog: appendActivity(
          prev.activityLog,
          actorName,
          actorRole,
          `Updated ${order.token} (${order.mealName}) → ${targetStatus}`,
          order.token
        ),
      }));

      addToast({
        type: 'success',
        title: `${order.token} · ${targetStatus}`,
        message:
          targetStatus === 'Ready for Pickup'
            ? `${order.studentName} can now see the order is ready for pickup.`
            : targetStatus === 'Collected'
              ? `Token verified and order handed over to ${order.studentName}.`
              : `Moved ${order.mealName} to ${targetStatus}.`,
      });

      return { ok: true, data: updatedOrder };
    },
    [addToast, state.currentUser, state.orders]
  );

  const updateMealStock = useCallback(
    (mealId: string, stock: number): ServiceResult<Meal> => {
      const meal = state.meals.find((m) => m.id === mealId);
      if (!meal) return { ok: false, error: 'Meal not found.' };

      const normalized = Math.max(0, Math.floor(Number.isFinite(stock) ? stock : 0));
      const nextAvailable = normalized === 0 ? false : meal.stock === 0 && normalized > 0 ? true : meal.isAvailable;
      const updatedMeal: Meal = {
        ...meal,
        stock: normalized,
        isAvailable: nextAvailable,
      };
      const actorName = state.currentUser?.name ?? 'Staff';
      const actorRole = state.currentUser?.role ?? 'vendor';

      setState((prev) => ({
        ...prev,
        meals: prev.meals.map((m) => (m.id === mealId ? updatedMeal : m)),
        activityLog: appendActivity(
          prev.activityLog,
          actorName,
          actorRole,
          `Updated ${meal.name} stock to ${normalized}${normalized === 0 ? ' (Sold Out)' : ''}`
        ),
      }));

      addToast({
        type: normalized === 0 ? 'warning' : 'success',
        title: `${meal.name} stock updated`,
        message:
          normalized === 0
            ? 'Stock reached 0 — automatically marked Sold Out for students.'
            : `Now ${normalized} portions in stock.`,
      });

      return { ok: true, data: updatedMeal };
    },
    [addToast, state.currentUser, state.meals]
  );

  const toggleMealAvailability = useCallback(
    (mealId: string, forcedState?: boolean): ServiceResult<Meal> => {
      const meal = state.meals.find((m) => m.id === mealId);
      if (!meal) return { ok: false, error: 'Meal not found.' };

      const nextAvailable = forcedState !== undefined ? forcedState : !meal.isAvailable;
      if (nextAvailable && meal.stock <= 0) {
        addToast({
          type: 'warning',
          title: 'Cannot mark available yet',
          message: `Add stock for ${meal.name} before marking it available.`,
        });
        return {
          ok: false,
          error: `Add stock for ${meal.name} before marking it available.`,
        };
      }

      const updatedMeal: Meal = {
        ...meal,
        isAvailable: nextAvailable,
      };
      const actorName = state.currentUser?.name ?? 'Staff';
      const actorRole = state.currentUser?.role ?? 'vendor';

      setState((prev) => ({
        ...prev,
        meals: prev.meals.map((m) => (m.id === mealId ? updatedMeal : m)),
        activityLog: appendActivity(
          prev.activityLog,
          actorName,
          actorRole,
          `Marked ${meal.name} as ${nextAvailable ? 'Available' : 'Unavailable'}`
        ),
      }));

      addToast({
        type: nextAvailable ? 'success' : 'warning',
        title: `${meal.name} is now ${nextAvailable ? 'Available' : 'Sold Out'}`,
        message: 'Student menu updated immediately.',
      });

      return { ok: true, data: updatedMeal };
    },
    [addToast, state.currentUser, state.meals]
  );

  const updateSlotCapacity = useCallback(
    (slotId: string, maxCapacity: number): ServiceResult<PickupSlot> => {
      const slot = state.pickupSlots.find((s) => s.id === slotId);
      if (!slot) return { ok: false, error: 'Pickup slot not found.' };

      const normalized = Math.max(0, Math.floor(Number.isFinite(maxCapacity) ? maxCapacity : 0));
      if (normalized < slot.reservedCount) {
        const error = `Cannot set capacity below ${slot.reservedCount} already reserved orders.`;
        addToast({
          type: 'error',
          title: 'Capacity too low',
          message: error,
        });
        return { ok: false, error };
      }

      const updatedSlot: PickupSlot = { ...slot, maxCapacity: normalized };
      const actorName = state.currentUser?.name ?? 'Admin';
      const actorRole = state.currentUser?.role ?? 'admin';
      const isNowFull = normalized - slot.reservedCount <= 0;

      setState((prev) => ({
        ...prev,
        pickupSlots: prev.pickupSlots.map((s) => (s.id === slotId ? updatedSlot : s)),
        activityLog: appendActivity(
          prev.activityLog,
          actorName,
          actorRole,
          `Set ${slot.label} capacity to ${normalized}${isNowFull ? ' (Now Full)' : ''}`
        ),
      }));

      addToast({
        type: isNowFull ? 'warning' : 'success',
        title: `Slot updated · ${slot.label}`,
        message: isNowFull
          ? 'Slot is now full and disabled in the Student view.'
          : `${normalized - slot.reservedCount} spots remaining.`,
      });

      return { ok: true, data: updatedSlot };
    },
    [addToast, state.currentUser, state.pickupSlots]
  );

  const resetDemoData = useCallback(() => {
    clearAppState();
    const fresh = createInitialAppState();
    setState((prev) => ({
      ...fresh,
      currentUser: prev.currentUser,
    }));
    addToast({
      type: 'info',
      title: 'Demo data reset',
      message: 'All orders, stock levels, and pickup slots restored. Next order token is CB-101.',
    });
  }, [addToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      toasts,
      addToast,
      dismissToast,
      loginAsRole,
      logout,
      startDraftOrder,
      updateDraftOrder,
      clearDraftOrder,
      placeOrderFromDraft,
      advanceOrderStatus,
      updateMealStock,
      toggleMealAvailability,
      updateSlotCapacity,
      resetDemoData,
    }),
    [
      state,
      toasts,
      addToast,
      dismissToast,
      loginAsRole,
      logout,
      startDraftOrder,
      updateDraftOrder,
      clearDraftOrder,
      placeOrderFromDraft,
      advanceOrderStatus,
      updateMealStock,
      toggleMealAvailability,
      updateSlotCapacity,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
