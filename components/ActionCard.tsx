import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './Card';
import { Button } from './Button';
import { cn } from '../utils/styling';

// ActionCard component props
export interface ActionCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Card title */
  title: string;
  /** Card description */
  description?: string;
  /** Icon component */
  icon?: LucideIcon;
  /** Primary action button */
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'outline';
    loading?: boolean;
  };
  /** Secondary action button */
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  /** Color variant */
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  /** Whether to show gradient background */
  gradient?: boolean;
  /** Badge text */
  badge?: string;
  /** Whether the card is disabled */
  disabled?: boolean;
}

// Color variants for ActionCard
const variantStyles = {
  default: {
    gradient: 'from-slate-500 to-slate-600',
    icon: 'text-slate-600 bg-slate-100',
    badge: 'bg-slate-100 text-slate-700',
  },
  primary: {
    gradient: 'from-indigo-500 to-indigo-600',
    icon: 'text-indigo-600 bg-indigo-100',
    badge: 'bg-indigo-100 text-indigo-700',
  },
  success: {
    gradient: 'from-emerald-500 to-emerald-600',
    icon: 'text-emerald-600 bg-emerald-100',
    badge: 'bg-emerald-100 text-emerald-700',
  },
  warning: {
    gradient: 'from-amber-500 to-amber-600',
    icon: 'text-amber-600 bg-amber-100',
    badge: 'bg-amber-100 text-amber-700',
  },
  error: {
    gradient: 'from-red-500 to-red-600',
    icon: 'text-red-600 bg-red-100',
    badge: 'bg-red-100 text-red-700',
  },
};

// Animation variants
const cardVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' }
  },
  hover: {
    y: -4,
    transition: { duration: 0.2, ease: 'easeOut' }
  },
};

const iconVariants = {
  initial: { scale: 0, rotate: -90 },
  animate: { 
    scale: 1, 
    rotate: 0,
    transition: { delay: 0.2, duration: 0.5, ease: 'easeOut' }
  },
};

/**
 * ActionCard component for displaying actionable content with buttons
 */
export const ActionCard = forwardRef<HTMLDivElement, ActionCardProps>(
  (
    {
      className,
      title,
      description,
      icon: Icon,
      action,
      secondaryAction,
      variant = 'default',
      gradient = false,
      badge,
      disabled = false,
      ...props
    },
    ref
  ) => {
    const styles = variantStyles[variant];

    return (
      <motion.div
        variants={cardVariants}
        initial="initial"
        animate="animate"
        whileHover={!disabled ? "hover" : undefined}
      >
        <Card
          ref={ref}
          variant={gradient ? 'gradient' : 'elevated'}
          animated
          interactive={!disabled}
          className={cn(
            'relative overflow-hidden',
            gradient && `bg-gradient-to-br ${styles.gradient} text-white`,
            disabled && 'opacity-60 cursor-not-allowed',
            className
          )}
          {...props}
        >
          {/* Background decoration */}
          {gradient && (
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
          )}

          <div className="relative">
            <CardHeader className={cn(
              gradient ? 'border-white/20' : undefined
            )}>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  {/* Icon */}
                  {Icon && (
                    <motion.div
                      variants={iconVariants}
                      initial="initial"
                      animate="animate"
                      className={cn(
                        'p-2 rounded-lg flex-shrink-0',
                        gradient 
                          ? 'bg-white/20 text-white' 
                          : `${styles.icon} dark:bg-slate-700 dark:text-slate-300`
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </motion.div>
                  )}

                  <div className="flex-1 min-w-0">
                    <CardTitle className={cn(
                      gradient ? 'text-white' : undefined
                    )}>
                      {title}
                    </CardTitle>
                    {description && (
                      <CardDescription className={cn(
                        'mt-1',
                        gradient ? 'text-white/80' : undefined
                      )}>
                        {description}
                      </CardDescription>
                    )}
                  </div>
                </div>

                {/* Badge */}
                {badge && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, duration: 0.3 }}
                    className={cn(
                      'px-2 py-1 text-xs font-medium rounded-full',
                      gradient 
                        ? 'bg-white/20 text-white' 
                        : `${styles.badge} dark:bg-slate-700 dark:text-slate-300`
                    )}
                  >
                    {badge}
                  </motion.span>
                )}
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex items-center justify-between gap-3">
                {/* Actions */}
                <div className="flex items-center gap-2 flex-1">
                  {action && (
                    <Button
                      variant={gradient ? 'secondary' : (action.variant || 'primary')}
                      size="sm"
                      onClick={action.onClick}
                      loading={action.loading}
                      disabled={disabled}
                      className={cn(
                        gradient && 'bg-white/20 text-white border-white/30 hover:bg-white/30'
                      )}
                    >
                      {action.label}
                    </Button>
                  )}

                  {secondaryAction && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={secondaryAction.onClick}
                      disabled={disabled}
                      className={cn(
                        gradient && 'text-white/80 hover:text-white hover:bg-white/10'
                      )}
                    >
                      {secondaryAction.label}
                    </Button>
                  )}
                </div>

                {/* Arrow indicator */}
                <motion.div
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className={cn(
                    'flex-shrink-0',
                    gradient ? 'text-white/60' : 'text-slate-400'
                  )}
                >
                  <ArrowRight className="h-4 w-4" />
                </motion.div>
              </div>
            </CardContent>
          </div>
        </Card>
      </motion.div>
    );
  }
);

ActionCard.displayName = 'ActionCard';