export type UserRole = 'student' | 'vendor' | 'admin';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  department?: string;
  subtitle: string;
  avatarInitials: string;
}

export type FoodCategory = 'Thali' | 'Snacks' | 'Rice' | 'Sandwiches' | 'Beverages';

export interface Meal {
  id: string;
  name: string;
  description: string;
  category: FoodCategory;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
  stock: number;
  prepTimeMinutes: number;
  image: string;
  featured?: boolean;
  calories?: string;
}

export interface PickupSlot {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  maxCapacity: number;
  reservedCount: number;
  sortOrder: number;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Accepted by Kitchen'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Collected';

export type PaymentMethod = 'UPI' | 'Card' | 'Pay at Counter';

export interface StatusHistoryEntry {
  status: OrderStatus;
  timestamp: string;
  updatedBy: string;
}

export interface Order {
  id: string;
  token: string;
  studentId: string;
  studentName: string;
  mealId: string;
  mealName: string;
  mealImage: string;
  mealCategory: FoodCategory;
  isVeg: boolean;
  unitPrice: number;
  quantity: number;
  totalAmount: number;
  pickupSlotId: string;
  pickupSlotLabel: string;
  instructions?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Simulated Paid' | 'Pay at Counter';
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusHistoryEntry[];
}

export interface DraftOrder {
  mealId: string;
  quantity: number;
  instructions: string;
  pickupSlotId: string | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  message: string;
  token?: string;
}

export interface AppDataState {
  currentUser: User | null;
  meals: Meal[];
  pickupSlots: PickupSlot[];
  orders: Order[];
  nextTokenNumber: number;
  draftOrder: DraftOrder | null;
  activityLog: ActivityLogItem[];
  lastConfirmedOrderId: string | null;
}
