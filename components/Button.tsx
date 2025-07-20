import React, { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '../utils/styling';
import { createAriaAttributes, createScreenReaderText } from '../utils/accessibility';

// Button variants using class-variance-authority
const buttonVariants = cva(
  // Base styles
  [
    'inline-flex items-center justify-center gap-2',
    'font-medium transition-all duration-300 ease-out',
    'border-0 cursor-pointer outline-none',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'focus-visible:ring-2 focus-visible:ring-offset-2',
    'active:scale-95 transform-gpu',
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-gradient-to-r from-indigo-500 to-indigo-600',
          'text-white shadow-lg shadow-indigo-500/25',
          'hover:from-indigo-600 hover:to-indigo-700',
          'hover:shadow-xl hover:shadow-indigo-500/30',
          'focus-visible:ring-indigo-500',
        ],
        secondary: [
          'bg-slate-100 text-slate-900',
          'hover:bg-slate-200 shadow-md',
          'focus-visible:ring-slate-500',
          'dark:bg-slate-800 dark:text-slate-100',
          'dark:hover:bg-slate-700',
        ],
        outline: [
          'border border-slate-300 bg-transparent',
          'text-slate-700 hover:bg-slate-50',
          'hover:border-slate-400 shadow-sm',
          'focus-visible:ring-slate-500',
          'dark:border-slate-600 dark:text-slate-300',
          'dark:hover:bg-slate-800 dark:hover:border-slate-500',
        ],
        ghost: [
          'bg-transparent text-slate-600',
          'hover:bg-slate-100 hover:text-slate-900',
          'focus-visible:ring-slate-500',
          'dark:text-slate-400 dark:hover:bg-slate-800',
          'dark:hover:text-slate-100',
        ],
        success: [
          'bg-gradient-to-r from-emerald-500 to-emerald-600',
          'text-white shadow-lg shadow-emerald-500/25',
          'hover:from-emerald-600 hover:to-emerald-700',
          'hover:shadow-xl hover:shadow-emerald-500/30',
          'focus-visible:ring-emerald-500',
        ],
        warning: [
          'bg-gradient-to-r from-amber-500 to-amber-600',
          'text-white shadow-lg shadow-amber-500/25',
          'hover:from-amber-600 hover:to-amber-700',
          'hover:shadow-xl hover:shadow-amber-500/30',
          'focus-visible:ring-amber-500',
        ],
        error: [
          'bg-gradient-to-r from-red-500 to-red-600',
          'text-white shadow-lg shadow-red-500/25',
          'hover:from-red-600 hover:to-red-700',
          'hover:shadow-xl hover:shadow-red-500/30',
          'focus-visible:ring-red-500',
        ],
      },
      size: {
        sm: 'h-8 px-3 text-sm rounded-md',
        md: 'h-10 px-4 text-base rounded-lg',
        lg: 'h-12 px-6 text-lg rounded-xl',
        xl: 'h-14 px-8 text-xl rounded-2xl',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  }
);

// Button component props interface
export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'size'>,
    VariantProps<typeof buttonVariants> {
  /** Loading state */
  loading?: boolean;
  /** Icon to display before text */
  leftIcon?: React.ReactNode;
  /** Icon to display after text */
  rightIcon?: React.ReactNode;
  /** Children content */
  children?: React.ReactNode;
  /** Accessible label for screen readers */
  ariaLabel?: string;
  /** ID of element that describes this button */
  ariaDescribedBy?: string;
  /** Loading text for screen readers */
  loadingText?: string;
}

// Motion animation variants
const motionVariants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.02,
    transition: { duration: 0.2, ease: 'easeOut' }
  },
  tap: { 
    scale: 0.98,
    transition: { duration: 0.1, ease: 'easeInOut' }
  },
};

// Loading spinner animation
const spinnerVariants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

/**
 * Modern Button component with variants, animations, and accessibility features
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      ariaLabel,
      ariaDescribedBy,
      loadingText = 'Loading...',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    // Create accessibility attributes
    const ariaAttributes = createAriaAttributes({
      label: ariaLabel,
      describedby: ariaDescribedBy,
      disabled: isDisabled,
      busy: loading,
    });

    return (
      <motion.button
        ref={ref}
        className={cn(buttonVariants({ variant, size, fullWidth }), className)}
        disabled={isDisabled}
        variants={motionVariants}
        initial="initial"
        whileHover={!isDisabled ? "hover" : undefined}
        whileTap={!isDisabled ? "tap" : undefined}
        {...ariaAttributes}
        {...props}
      >
        {/* Left icon or loading spinner */}
        {loading ? (
          <motion.div variants={spinnerVariants} animate="animate" aria-hidden="true">
            <Loader2 className="h-4 w-4" />
          </motion.div>
        ) : (
          leftIcon && <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>
        )}

        {/* Button text content */}
        {children && (
          <span className={cn(
            'flex-1 text-center',
            loading && 'opacity-70'
          )}>
            {children}
          </span>
        )}

        {/* Right icon */}
        {!loading && rightIcon && (
          <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>
        )}

        {/* Screen reader text for loading state */}
        {loading && createScreenReaderText(loadingText)}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

// Export button variants for external use
export { buttonVariants };
export type { VariantProps };