import React from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { cn } from '../../utils/formatters';

interface LogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className,
}) => {
  const iconBox =
    size === 'lg'
      ? 'h-12 w-12 rounded-2xl'
      : size === 'sm'
        ? 'h-8 w-8 rounded-lg'
        : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'lg' ? 24 : size === 'sm' ? 16 : 20;
  const textSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-xl';

  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'flex shrink-0 items-center justify-center bg-orange-500 text-white shadow-sm',
          iconBox
        )}
      >
        <UtensilsCrossed size={iconSize} strokeWidth={2.2} />
      </div>
      <div className="leading-tight">
        <div
          className={cn(
            'font-display font-extrabold tracking-tight',
            textSize,
            variant === 'light' ? 'text-white' : 'text-slate-900'
          )}
        >
          Flow<span className="text-orange-500">State</span>
        </div>
        {showTagline && (
          <p
            className={cn(
              'text-xs font-medium',
              variant === 'light' ? 'text-slate-300' : 'text-slate-500'
            )}
          >
            Skip the Queue. Grab Your Meal.
          </p>
        )}
      </div>
    </div>
  );
};
