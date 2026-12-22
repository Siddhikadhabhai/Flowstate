import React from 'react';
import { FoodAvailabilityPage } from '../vendor/FoodAvailabilityPage';

export const MenuInventoryPage: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-medium text-sky-900">
        Admin Inventory Control: Edits made here sync instantly with both the Canteen Vendor
        Kitchen Desk and the Student ordering menu.
      </div>
      <FoodAvailabilityPage />
    </div>
  );
};
