import React from 'react';
import { cn } from '../../utils/formatters';

interface VegIndicatorProps {
  isVeg: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export const VegIndicator: React.FC<VegIndicatorProps> = ({
  isVeg,
  showLabel = false,
  size = 'sm',
  className,
}) => {
  const boxSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const dotSize = size === 'md' ? 'h-2 w-2' : 'h-1.5 w-1.5';

  return (
    <span
      className={cn('inline-flex items-center gap-1.5', className)}
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white',
          boxSize,
          isVeg ? 'border-emerald-600' : 'border-red-600'
        )}
      >
        <span
          className={cn(
            'rounded-full',
            dotSize,
            isVeg ? 'bg-emerald-600' : 'bg-red-600'
          )}
        />
      </span>
      {showLabel && (
        <span
          className={cn(
            'text-xs font-semibold',
            isVeg ? 'text-emerald-700' : 'text-red-700'
          )}
        >
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
};
