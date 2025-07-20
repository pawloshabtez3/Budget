import React, { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/styling';
import { cardHover } from '../utils/transitions';

// Card variants using class-variance-authority
const cardVariants = cva(
  // Base styles
  [
    'rounded-xl transition-all duration-300 ease-out',
    'border border-slate-200/50',
    'dark:border-slate-700/50',
  ],
  {
    variants: {
      variant: {
        default: [
          'bg-white shadow-md',
          'dark:bg-slate-800',
          'hover:shadow-lg',
        ],
        elevated: [
          'bg-white shadow-lg shadow-slate-900/10',
          'dark:bg-slate-800 dark:shadow-slate-900/20',
          'hover:shadow-xl hover:shadow-slate-900/15',
          'hover:-translate-y-1',
        ],
        outlined: [
          'bg-white border-2 shadow-sm',
          'dark:bg-slate-800',
          'hover:border-slate-300 hover:shadow-md',
          'dark:hover:border-slate-600',
        ],
        glass: [
          'bg-white/80 backdrop-blur-md shadow-lg',
          'border-white/20',
          'dark:bg-slate-800/80 dark:border-slate-700/20',
          'hover:bg-white/90 hover:shadow-xl',
          'dark:hover:bg-slate-800/90',
        ],
        gradient: [
          'bg-gradient-to-br from-white to-slate-50',
          'shadow-lg border-0',
          'dark:from-slate-800 dark:to-slate-900',
          'hover:from-slate-50 hover:to-slate-100',
          'dark:hover:from-slate-700 dark:hover:to-slate-800',
        ],
      },
      size: {
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
        xl: 'p-10',
      },
      interactive: {
        true: 'cursor-pointer transform-gpu active:scale-[0.98]',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
      interactive: false,
    },
  }
);

// Base Card component props
export interface CardProps
  extends Omit<HTMLMotionProps<'div'>, 'size'>,
    VariantProps<typeof cardVariants> {
  /** Card content */
  children?: React.ReactNode;
  /** Whether the card should have hover animations */
  animated?: boolean;
}

// Use enhanced motion variants from transitions utility
const motionVariants = cardHover;

/**
 * Base Card component with variants and animations
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant,
      size,
      interactive,
      animated = false,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <motion.div
        ref={ref}
        className={cn(cardVariants({ variant, size, interactive }), className)}
        variants={animated ? motionVariants : undefined}
        initial={animated ? "initial" : undefined}
        whileHover={animated && interactive ? "hover" : undefined}
        whileTap={animated && interactive ? "tap" : undefined}
        whileFocus={animated && interactive ? "focus" : undefined}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

// Card Header component
export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex flex-col space-y-1.5 pb-4 border-b border-slate-200/50',
        'dark:border-slate-700/50',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);

CardHeader.displayName = 'CardHeader';

// Card Title component
export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children?: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, children, as: Component = 'h3', ...props }, ref) => (
    <Component
      ref={ref}
      className={cn(
        'text-lg font-semibold leading-none tracking-tight',
        'text-slate-900 dark:text-slate-100',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  )
);

CardTitle.displayName = 'CardTitle';

// Card Description component
export interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children?: React.ReactNode;
}

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className, children, ...props }, ref) => (
    <p
      ref={ref}
      className={cn(
        'text-sm text-slate-600 dark:text-slate-400',
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
);

CardDescription.displayName = 'CardDescription';

// Card Content component
export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('pt-4', className)}
      {...props}
    >
      {children}
    </div>
  )
);

CardContent.displayName = 'CardContent';

// Card Footer component
export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex items-center pt-4 border-t border-slate-200/50',
        'dark:border-slate-700/50',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);

CardFooter.displayName = 'CardFooter';

// Export card variants for external use
export { cardVariants };