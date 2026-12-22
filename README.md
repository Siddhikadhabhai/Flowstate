# FlowState — Campus Food Pre-Ordering & Canteen Management Prototype

> **Skip the Queue. Grab Your Meal.**

FlowState is a fully interactive Design Thinking assessment prototype demonstrating three connected roles—**Student**, **Canteen Vendor**, and **Campus Admin**—running on a single shared, LocalStorage-persisted application state.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 6**
- **Tailwind CSS v4**
- **React Router v7**
- **Lucide React** icons
- **Recharts** for admin analytics & insights
- **React Context + LocalStorage** for real-time cross-role state persistence

No external backend, paid API, or real payment gateway is required.

## Setup Instructions

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

To create a production build:

```bash
npm run build
npm run preview
```

## Demo Credentials & Role Switching

No passwords are required (simulated authentication):

| Role | Demo User | Starting Route | Primary Responsibilities |
| --- | --- | --- | --- |
| **Student** | **Riya** | `/student` | Browse menu, filter/search, select pickup slot, simulated checkout, receive token `CB-101`, track live order status, view order history. |
| **Canteen Vendor** | **Ravi** | `/vendor` | Review incoming orders, accept orders, run the pickup-window prep queue, verify student tokens before collection, manage stock & availability. |
| **Campus Admin** | **Admin** | `/admin` | Monitor live KPIs, inspect all orders, manage menu inventory & availability, adjust pickup slot capacities, explore demand analytics. |

Use the **Role Switcher** (`Student` / `Vendor` / `Admin`) in the top header at any time to jump between workflows without losing any data. Use the **Reset** button (with confirmation dialog) to restore the initial seeded data (resetting the next token back to `CB-101`).

## Key Workflows & Seeded Data

### Pre-Seeded Menu (8 Items)
1. **Veg Thali** — ₹60 (Thali, Veg, Available, stock: 18)
2. **Paneer Rice Bowl** — ₹85 (Rice, Veg, Available, stock: 10)
3. **Egg Fried Rice** — ₹75 (Rice, Non-Veg, Available, stock: 8)
4. **Grilled Sandwich** — ₹45 (Sandwiches, Veg, Available, stock: 12)
5. **Samosa** — ₹20 (Snacks, Veg, Available, stock: 24)
6. **Lemonade** — ₹25 (Beverages, Veg, Available, stock: 20)
7. **Chicken Biryani** — ₹110 (Rice, Non-Veg, **Sold Out**, stock: 0)
8. **Masala Dosa** — ₹50 (Snacks, Veg, Available, stock: 14)

### Pickup Slots
- `12:00 PM – 12:15 PM` (**Full** — 8/8 reserved, disabled in Student flow)
- `12:15 PM – 12:30 PM` (Available — 6/10 reserved)
- `12:30 PM – 12:45 PM` (Available — 4/10 reserved)
- `12:45 PM – 01:00 PM` (Available — 2/8 reserved)
- `01:00 PM – 01:15 PM` (Available — 1/8 reserved)

### Suggested 3–5 Minute Assessment Walkthrough
1. On `/`, select **Student** and enter as **Riya**.
2. Browse the menu, test search/categories, and inspect the sold-out **Chicken Biryani**.
3. Select **Veg Thali (₹60)**, set quantity and optional preparation instructions.
4. On Pickup Slots, note `12:00 PM – 12:15 PM` is **Full & disabled**, then select an available slot.
5. Review the **Order Summary** and proceed to **Simulated Payment** (UPI / Card / Pay at Counter).
6. Confirm the order — receive prominent pickup token **`CB-101`**.
7. Click **Track Order** to view the live 5-step progress timeline.
8. Switch to **Vendor (Ravi)** in the top bar; see **`CB-101`** in **Incoming Orders**.
9. Advance **`CB-101`** sequentially: **Accept Order** → **Start Preparing** → **Mark Ready**.
10. Switch back to **Student** to see **`CB-101`** updated to **Ready for Pickup**.
11. Return to **Vendor**, click **Mark Collected**, test an invalid token first (e.g. `CB-999`), then verify **`CB-101`**.
12. Switch to **Admin** to review updated KPIs, Order Monitoring, Menu & Inventory, Pickup Slot capacity controls, and Insights charts.

## Edge Cases Handled

- **Sold-out meal**: Shows red "Sold Out" badge and blocks ordering.
- **Full pickup slot**: Disabled with inline explanation; blocks continuing without choosing an open slot.
- **Insufficient stock**: Quantity selector caps at current stock; server-style validation guards submission.
- **Invalid pickup token**: Blocks collection with clear inline error and toast notification.
- **Invalid status transition**: Enforces strict sequential order progression (`Order Placed → Accepted by Kitchen → Preparing → Ready for Pickup → Collected`).
- **Empty states**: Friendly empty states for zero search results and no active orders.
- **Cross-tab sync**: `storage` event listener keeps multiple browser tabs in sync.

## Project Structure

```text
src/
  components/
    common/       # Logo, RoleSwitcher, StatusBadge, Modal, Toasts, EmptyState, MetricCard
    student/      # StudentLayout (bottom nav), MealCard, PickupSlotCard, OrderTimeline
    vendor/       # VendorLayout (collapsible sidebar), TokenVerifyModal
    admin/        # AdminLayout (collapsible sidebar)
  pages/
    auth/         # LoginPage (welcome & role selection)
    student/      # Home, MealDetails, PickupSlot, OrderSummary, Payment, Confirmation, Orders, History
    vendor/       # Overview, IncomingOrders, PreparationQueue, FoodAvailability, OrderDetails
    admin/        # Overview, OrderMonitoring, MenuInventory, PickupSlots, Insights
  context/        # AppContext (shared state & LocalStorage persistence)
  hooks/          # useAppState
  services/       # storageService, orderService (validation & token logic)
  data/           # seedData (demo users, meals, slots, realistic initial orders)
  types/          # TypeScript interfaces
  utils/          # formatters, orderStatus helpers
  routes/         # AppRoutes
```

## Prototype Limitations

- All data is stored locally in the browser via `localStorage` (clearing browser storage resets state).
- Authentication is simulated without passwords or role-based access enforcement.
- Payment screens are clearly labeled simulations — no real financial transactions occur.
- Peak demand forecasting curve blends live slot reservations with simulated baseline data.
