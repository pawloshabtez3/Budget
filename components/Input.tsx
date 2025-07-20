import React, { forwardRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cva, type VariantProps } from 'class-variance-authority';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '../utils/styling';
import { createAriaAttributes, generateId, createScreenReaderText } from '../utils/accessibility';

// Input variants using class-variance-authority
const inputVariants = cva(
  // Base styles
  [
    'w-full transition-all duration-300 ease-out',
    'border rounded-lg outline-none',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'placeholder:text-transparent',
  ],
  {
    variants: {
      variant: {
        default: [
          'bg-white border-slate-300',
          'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
          'dark:bg-slate-800 dark:border-slate-600',
          'dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20',
        ],
        filled: [
          'bg-slate-100 border-transparent',
          'focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
          'dark:bg-slate-700 dark:border-transparent',
          'dark:focus:bg-slate-800 dark:focus:border-indigo-400',
        ],
        outlined: [
          'bg-transparent border-2 border-slate-300',
          'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
          'dark:border-slate-600 dark:focus:border-indigo-400',
        ],
      },
      size: {
        sm: 'h-9 px-3 text-sm',
        md: 'h-11 px-4 text-base',
        lg: 'h-13 px-5 text-lg',
      },
      state: {
        default: '',
        error: [
          'border-red-300 focus:border-red-500 focus:ring-red-500/20',
          'dark:border-red-500 dark:focus:border-red-400',
        ],
        success: [
          'border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/20',
          'dark:border-emerald-500 dark:focus:border-emerald-400',
        ],
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
      state: 'default',
    },
  }
);

// Label variants
const labelVariants = cva(
  [
    'absolute left-4 transition-all duration-300 ease-out',
    'pointer-events-none select-none',
    'text-slate-600 dark:text-slate-400',
  ],
  {
    variants: {
      floating: {
        true: [
          'top-2 text-xs font-medium',
          'text-indigo-600 dark:text-indigo-400',
        ],
        false: 'top-1/2 -translate-y-1/2 text-base',
      },
      state: {
        default: '',
        error: 'text-red-600 dark:text-red-400',
        success: 'text-emerald-600 dark:text-emerald-400',
      },
    },
    defaultVariants: {
      floating: false,
      state: 'default',
    },
  }
);

// Input component props
export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  /** Input label */
  label?: string;
  /** Helper text */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Success message */
  success?: string;
  /** Left icon */
  leftIcon?: React.ReactNode;
  /** Right icon */
  rightIcon?: React.ReactNode;
  /** Whether to show password toggle for password inputs */
  showPasswordToggle?: boolean;
  /** Accessible label for screen readers */
  ariaLabel?: string;
  /** ID of element that describes this input */
  ariaDescribedBy?: string;
}

// Animation variants
const containerVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
};

const iconVariants = {
  initial: { scale: 0, opacity: 0 },
  animate: { 
    scale: 1, 
    opacity: 1,
    transition: { duration: 0.2, ease: 'easeOut' }
  },
};

/**
 * Modern Input component with floating labels and validation states
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      variant,
      size,
      state,
      label,
      helperText,
      error,
      success,
      leftIcon,
      rightIcon,
      showPasswordToggle = false,
      type = 'text',
      value,
      defaultValue,
      disabled,
      ariaLabel,
      ariaDescribedBy,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [internalValue, setInternalValue] = useState(defaultValue || '');

    // Generate unique IDs for accessibility
    const inputId = generateId('input');
    const labelId = generateId('label');
    const helperId = generateId('helper');
    const errorId = generateId('error');

    // Determine current value for floating label logic
    const currentValue = value !== undefined ? value : internalValue;
    const hasValue = Boolean(currentValue) || Boolean(props.placeholder);
    const isFloating = isFocused || hasValue;

    // Determine current state
    const currentState = error ? 'error' : success ? 'success' : state || 'default';

    // Determine input type
    const inputType = type === 'password' && showPassword ? 'text' : type;

    // Handle password toggle
    const togglePassword = () => setShowPassword(!showPassword);

    // Handle focus events
    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      props.onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      props.onBlur?.(e);
    };

    // Handle value changes
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (value === undefined) {
        setInternalValue(e.target.value);
      }
      props.onChange?.(e);
    };

    // Create accessibility attributes
    const describedByIds = [
      ariaDescribedBy,
      helperText && helperId,
      error && errorId,
    ].filter(Boolean).join(' ');

    const ariaAttributes = createAriaAttributes({
      label: ariaLabel,
      labelledby: label && labelId,
      describedby: describedByIds || undefined,
      invalid: currentState === 'error',
      required: props.required,
    });

    const { placeholder, ...restProps } = props;

    return (
      <motion.div
        variants={containerVariants}
        initial="initial"
        animate="animate"
        className="relative"
      >
        {/* Input container */}
        <div className="relative">
          {/* Left icon */}
          {leftIcon && (
            <motion.div
              variants={iconVariants}
              initial="initial"
              animate="animate"
              className={cn(
                'absolute left-3 top-1/2 -translate-y-1/2 z-10',
                'text-slate-400 dark:text-slate-500',
                currentState === 'error' && 'text-red-400',
                currentState === 'success' && 'text-emerald-400'
              )}
            >
              {leftIcon}
            </motion.div>
          )}

          {/* Input field */}
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            value={value}
            defaultValue={defaultValue}
            disabled={disabled}
            className={cn(
              inputVariants({ variant, size, state: currentState }),
              leftIcon && 'pl-10',
              (rightIcon || showPasswordToggle || currentState !== 'default') && 'pr-10',
              className
            )}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            {...ariaAttributes}
            {...restProps}
          />

          {/* Floating label */}
          {label && (
            <motion.label
              id={labelId}
              htmlFor={inputId}
              className={cn(
                labelVariants({ 
                  floating: isFloating, 
                  state: currentState 
                }),
                leftIcon && (isFloating ? 'left-4' : 'left-10')
              )}
              animate={{
                scale: isFloating ? 0.85 : 1,
                y: isFloating ? -8 : 0,
              }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {label}
            </motion.label>
          )}

          {/* Right icons */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-1">
            {/* State icon */}
            {currentState === 'error' && (
              <motion.div
                variants={iconVariants}
                initial="initial"
                animate="animate"
                className="text-red-400"
              >
                <AlertCircle className="h-4 w-4" />
              </motion.div>
            )}
            
            {currentState === 'success' && (
              <motion.div
                variants={iconVariants}
                initial="initial"
                animate="animate"
                className="text-emerald-400"
              >
                <CheckCircle className="h-4 w-4" />
              </motion.div>
            )}

            {/* Password toggle */}
            {type === 'password' && showPasswordToggle && (
              <button
                type="button"
                onClick={togglePassword}
                className={cn(
                  'text-slate-400 hover:text-slate-600 transition-colors',
                  'dark:text-slate-500 dark:hover:text-slate-300',
                  'focus:outline-none focus:text-indigo-500'
                )}
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            )}

            {/* Custom right icon */}
            {rightIcon && !showPasswordToggle && currentState === 'default' && (
              <motion.div
                variants={iconVariants}
                initial="initial"
                animate="animate"
                className="text-slate-400 dark:text-slate-500"
              >
                {rightIcon}
              </motion.div>
            )}
          </div>
        </div>

        {/* Helper text, error, or success message */}
        {(helperText || error || success) && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.2 }}
            className="mt-2 flex items-center space-x-1"
          >
            {error && (
              <>
                <AlertCircle className="h-3 w-3 text-red-500 flex-shrink-0" aria-hidden="true" />
                <span id={errorId} className="text-sm text-red-600 dark:text-red-400" role="alert">
                  {error}
                </span>
              </>
            )}
            
            {success && !error && (
              <>
                <CheckCircle className="h-3 w-3 text-emerald-500 flex-shrink-0" aria-hidden="true" />
                <span className="text-sm text-emerald-600 dark:text-emerald-400" role="status">
                  {success}
                </span>
              </>
            )}
            
            {helperText && !error && !success && (
              <span id={helperId} className="text-sm text-slate-500 dark:text-slate-400">
                {helperText}
              </span>
            )}
          </motion.div>
        )}
      </motion.div>
    );
  }
);

Input.displayName = 'Input';

// Export input variants for external use
export { inputVariants };