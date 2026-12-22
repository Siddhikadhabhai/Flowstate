import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../pages/auth/LoginPage';
import { StudentLayout } from '../components/student/StudentLayout';
import { StudentHomePage } from '../pages/student/StudentHomePage';
import { MealDetailsPage } from '../pages/student/MealDetailsPage';
import { PickupSlotPage } from '../pages/student/PickupSlotPage';
import { OrderSummaryPage } from '../pages/student/OrderSummaryPage';
import { PaymentPage } from '../pages/student/PaymentPage';
import { ConfirmationPage } from '../pages/student/ConfirmationPage';
import { StudentOrdersPage } from '../pages/student/StudentOrdersPage';
import { OrderHistoryPage } from '../pages/student/OrderHistoryPage';
import { VendorLayout } from '../components/vendor/VendorLayout';
import { VendorOverviewPage } from '../pages/vendor/VendorOverviewPage';
import { IncomingOrdersPage } from '../pages/vendor/IncomingOrdersPage';
import { PreparationQueuePage } from '../pages/vendor/PreparationQueuePage';
import { FoodAvailabilityPage } from '../pages/vendor/FoodAvailabilityPage';
import { VendorOrderDetailsPage } from '../pages/vendor/VendorOrderDetailsPage';
import { AdminLayout } from '../components/admin/AdminLayout';
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { OrderMonitoringPage } from '../pages/admin/OrderMonitoringPage';
import { MenuInventoryPage } from '../pages/admin/MenuInventoryPage';
import { PickupSlotsPage } from '../pages/admin/PickupSlotsPage';
import { InsightsPage } from '../pages/admin/InsightsPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />

      {/* Student Module */}
      <Route path="/student" element={<StudentLayout />}>
        <Route index element={<StudentHomePage />} />
        <Route path="meal/:mealId" element={<MealDetailsPage />} />
        <Route path="pickup-slot" element={<PickupSlotPage />} />
        <Route path="summary" element={<OrderSummaryPage />} />
        <Route path="payment" element={<PaymentPage />} />
        <Route path="confirmation/:orderId" element={<ConfirmationPage />} />
        <Route path="orders" element={<StudentOrdersPage />} />
        <Route path="history" element={<OrderHistoryPage />} />
      </Route>

      {/* Canteen Vendor Module */}
      <Route path="/vendor" element={<VendorLayout />}>
        <Route index element={<VendorOverviewPage />} />
        <Route path="incoming" element={<IncomingOrdersPage />} />
        <Route path="queue" element={<PreparationQueuePage />} />
        <Route path="availability" element={<FoodAvailabilityPage />} />
        <Route path="orders" element={<VendorOrderDetailsPage />} />
        <Route path="orders/:orderId" element={<VendorOrderDetailsPage />} />
      </Route>

      {/* Campus Admin Module */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminOverviewPage />} />
        <Route path="orders" element={<OrderMonitoringPage />} />
        <Route path="inventory" element={<MenuInventoryPage />} />
        <Route path="slots" element={<PickupSlotsPage />} />
        <Route path="insights" element={<InsightsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
