import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from './Card';
import { AnimatedCurrency, AnimatedNumber } from './AnimatedNumber';
import { cn } from '../utils/styling';

// StatCard component props
export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Card title */
  title: string;
  /** Main value to display */
  value: string | number;
  /** Whether the value is a currency amount */
  isCurrency?: boolean;
  /** Optional subtitle or description */
  subtitle?: string;
  /** Icon component */
  icon?: LucideIcon;
  /** Trend indicator */
  trend?: {
    value: number;
    label?: string;
    isPositive?: boolean;
  };
  /** Color variant */
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  /** Whether to show gradient background */
  gradient?: boolean;
  /** Whether to animate the value */
  animated?: boolean;
}

// Color variants for StatCard
const variantStyles = {
  default: {
    gradient: 'from-slate-500 to-slate-600',
    icon: 'text-slate-600',
    trend: 'text-slate-600',
  },
  success: {
    gradient: 'from-emerald-500 to-emerald-600',
    icon: 'text-emerald-600',
    trend: 'text-emerald-600',
  },
  warning: {
    gradient: 'from-amber-500 to-amber-600',
    icon: 'text-amber-600',
    trend: 'text-amber-600',
  },
  error: {
    gradient: 'from-red-500 to-red-600',
    icon: 'text-red-600',
    trend: 'text-red-600',
  },
  info: {
    gradient: 'from-blue-500 to-blue-600',
    icon: 'text-blue-600',
    trend: 'text-blue-600',
  },
};

// Animation variants for value counter
const counterVariants = {
  initial: { scale: 0.8, opacity: 0 },
  animate: { 
    scale: 1, 
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut' }
  },
};

// Trend arrow component
const TrendArrow: React.FC<{ isPositive: boolean }> = ({ isPositive }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    className={cn(
      'inline-block ml-1',
      isPositive ? 'text-emerald-500' : 'text-red-500'
    )}
  >
    <path
      d={isPositive ? 'M8 3l3 3H9v4H7V6H5l3-3z' : 'M8 13l-3-3h2V6h2v4h2l-3 3z'}
      fill="currentColor"
    />
  </svg>
);

/**
 * StatCard component for displaying statistics with optional trends and animations
 */
export const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  (
    {
      className,
      title,
      value,
      isCurrency = false,
      subtitle,
      icon: Icon,
      trend,
      variant = 'default',
      gradient = false,
      animated = true,
      ...props
    },
    ref
  ) => {
    const styles = variantStyles[variant];

    return (
      <Card
        ref={ref}
        variant={gradient ? 'elevated' : 'elevated'}
        animated={animated}
        interactive
        className={cn(
          'relative overflow-hidden',
          gradient && [
            `bg-gradient-to-br ${styles.gradient}`,
            'text-white border-0 shadow-lg'
          ],
          className
        )}
        {...props}
      >
        {/* Background decoration */}
        {gradient && (
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
        )}
        
        <CardContent className="relative">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {/* Title */}
              <p className={cn(
                'text-sm font-medium',
                gradient ? 'text-white/80' : 'text-slate-600 dark:text-slate-400'
              )}>
                {title}
              </p>

              {/* Value */}
              <motion.div
                variants={animated ? counterVariants : undefined}
                initial={animated ? "initial" : undefined}
                animate={animated ? "animate" : undefined}
                className="mt-2"
              >
                {isCurrency && typeof value === 'number' ? (
                  <AnimatedCurrency
                    value={value}
                    className={cn(
                      'text-2xl font-bold tracking-tight',
                      gradient ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                    )}
                    animateOnMount={animated}
                  />
                ) : (
                  <p className={cn(
                    'text-2xl font-bold tracking-tight',
                    gradient ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                  )}>
                    {value}
                  </p>
                )}
              </motion.div>

              {/* Subtitle */}
              {subtitle && (
                <p className={cn(
                  'text-xs mt-1',
                  gradient ? 'text-white/70' : 'text-slate-500 dark:text-slate-400'
                )}>
                  {subtitle}
                </p>
              )}

              {/* Trend */}
              {trend && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="flex items-center mt-2"
                >
                  <span className={cn(
                    'text-sm font-medium',
                    gradient 
                      ? trend.isPositive ? 'text-emerald-200' : 'text-red-200'
                      : trend.isPositive ? 'text-emerald-600' : 'text-red-600'
                  )}>
                    {trend.isPositive ? '+' : ''}{trend.value}%
                  </span>
                  <TrendArrow isPositive={trend.isPositive ?? true} />
                  {trend.label && (
                    <span className={cn(
                      'text-xs ml-2',
                      gradient ? 'text-white/70' : 'text-slate-500 dark:text-slate-400'
                    )}>
                      {trend.label}
                    </span>
                  )}
                </motion.div>
              )}
            </div>

            {/* Icon */}
            {Icon && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.1, duration: 0.5, ease: 'easeOut' }}
                className={cn(
                  'p-2 rounded-lg',
                  gradient 
                    ? 'bg-white/20 text-white' 
                    : {
                        'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300': variant === 'default',
                        'bg-emerald-100 text-emerald-600 dark:bg-slate-700 dark:text-emerald-400': variant === 'success',
                        'bg-amber-100 text-amber-600 dark:bg-slate-700 dark:text-amber-400': variant === 'warning',
                        'bg-red-100 text-red-600 dark:bg-slate-700 dark:text-red-400': variant === 'error',
                        'bg-blue-100 text-blue-600 dark:bg-slate-700 dark:text-blue-400': variant === 'info',
                      }
                )}
              >
                <Icon className="h-5 w-5" />
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }
);

StatCard.displayName = 'StatCard';