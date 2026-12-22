import React from 'react';
import { OrderStatus } from '../../types';
import { getShortStatusLabel, getStatusColors } from '../../utils/orderStatus';
import { cn } from '../../utils/formatters';

interface StatusBadgeProps {
  status: OrderStatus;
  short?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  short = false,
  className,
}) => {
  const colors = getStatusColors(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        colors.bg,
        colors.text,
        colors.border,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', colors.dot)} />
      {short ? getShortStatusLabel(status) : status}
    </span>
  );
};
