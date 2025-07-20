import React, { forwardRef, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronDown, Check, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '../utils/styling';
import { createAriaAttributes, generateId, handleKeyboardNavigation, KEYBOARD_KEYS, focusUtils } from '../utils/accessibility';

// Select variants using class-variance-authority
const selectVariants = cva(
  // Base styles
  [
    'w-full transition-all duration-300 ease-out',
    'border rounded-lg outline-none cursor-pointer',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'flex items-center justify-between',
  ],
  {
    variants: {
      variant: {
        default: [
          'bg-white border-slate-300',
          'hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
          'dark:bg-slate-800 dark:border-slate-600',
          'dark:hover:border-slate-500 dark:focus:border-indigo-400',
        ],
        filled: [
          'bg-slate-100 border-transparent',
          'hover:bg-slate-200 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
          'dark:bg-slate-700 dark:border-transparent',
          'dark:hover:bg-slate-600 dark:focus:bg-slate-800 dark:focus:border-indigo-400',
        ],
        outlined: [
          'bg-transparent border-2 border-slate-300',
          'hover:border-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
          'dark:border-slate-600 dark:hover:border-slate-500 dark:focus:border-indigo-400',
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

// Option interface
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

// Select component props
export interface SelectProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
  VariantProps<typeof selectVariants> {
  /** Select label */
  label?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Helper text */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Success message */
  success?: string;
  /** Options array */
  options: SelectOption[];
  /** Selected value */
  value?: string;
  /** Default value */
  defaultValue?: string;
  /** Change handler */
  onChange?: (value: string) => void;
  /** Whether the select is disabled */
  disabled?: boolean;
  /** Left icon */
  leftIcon?: React.ReactNode;
  /** Whether to show search functionality */
  searchable?: boolean;
  /** Search placeholder */
  searchPlaceholder?: string;
  /** Accessible label for screen readers */
  ariaLabel?: string;
  /** ID of element that describes this select */
  ariaDescribedBy?: string;
}

// Animation variants
const dropdownVariants = {
  initial: {
    opacity: 0,
    y: -10,
    scale: 0.95,
    transformOrigin: 'top'
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.2,
      ease: [0, 0, 0.2, 1], // easeOut cubic-bezier
      staggerChildren: 0.02
    }
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.95,
    transition: {
      duration: 0.15,
      ease: [0.4, 0, 1, 1] // easeIn cubic-bezier
    }
  },
};

const optionVariants = {
  initial: { opacity: 0, x: -10 },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.15,
      ease: [0, 0, 0.2, 1] // easeOut cubic-bezier
    }
  },
};

const chevronVariants = {
  closed: { rotate: 0 },
  open: { rotate: 180 },
};

/**
 * Modern Select component with custom styling and animations
 */
export const Select = forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      className,
      variant,
      size,
      state,
      label,
      placeholder = 'Select an option...',
      helperText,
      error,
      success,
      options,
      value,
      defaultValue,
      onChange,
      disabled = false,
      leftIcon,
      searchable = false,
      searchPlaceholder = 'Search options...',
      ariaLabel,
      ariaDescribedBy,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState(defaultValue || '');
    const [searchTerm, setSearchTerm] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [activeOptionIndex, setActiveOptionIndex] = useState(-1);

    const selectRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const listboxRef = useRef<HTMLDivElement>(null);

    // Generate unique IDs for accessibility
    const selectId = generateId('select');
    const labelId = generateId('select-label');
    const listboxId = generateId('listbox');
    const helperId = generateId('select-helper');
    const errorId = generateId('select-error');

    // Determine current value
    const currentValue = value !== undefined ? value : selectedValue;
    const selectedOption = options.find(option => option.value === currentValue);

    // Determine current state
    const currentState = error ? 'error' : success ? 'success' : state || 'default';

    // Filter options based on search term
    const filteredOptions = searchable
      ? options.filter(option =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
      : options;

    // Handle option selection
    const handleSelect = (optionValue: string) => {
      if (value === undefined) {
        setSelectedValue(optionValue);
      }
      onChange?.(optionValue);
      setIsOpen(false);
      setSearchTerm('');
    };

    // Handle toggle
    const handleToggle = () => {
      if (!disabled) {
        setIsOpen(!isOpen);
        if (!isOpen && searchable) {
          // Focus search input when opening
          setTimeout(() => searchInputRef.current?.focus(), 100);
        }
      }
    };

    // Handle click outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
          setIsOpen(false);
          setSearchTerm('');
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Handle keyboard navigation
    const handleKeyDown = (event: React.KeyboardEvent) => {
      if (disabled) return;

      handleKeyboardNavigation(event, {
        ENTER: () => {
          if (isOpen && activeOptionIndex >= 0) {
            handleSelect(filteredOptions[activeOptionIndex].value);
          } else {
            handleToggle();
          }
        },
        SPACE: () => {
          if (!isOpen) {
            handleToggle();
          }
        },
        ESCAPE: () => {
          setIsOpen(false);
          setSearchTerm('');
          setActiveOptionIndex(-1);
        },
        ARROW_DOWN: () => {
          if (!isOpen) {
            setIsOpen(true);
            setActiveOptionIndex(0);
          } else {
            setActiveOptionIndex(prev =>
              prev < filteredOptions.length - 1 ? prev + 1 : prev
            );
          }
        },
        ARROW_UP: () => {
          if (!isOpen) {
            setIsOpen(true);
            setActiveOptionIndex(filteredOptions.length - 1);
          } else {
            setActiveOptionIndex(prev => prev > 0 ? prev - 1 : prev);
          }
        },
        HOME: () => {
          if (isOpen) {
            setActiveOptionIndex(0);
          }
        },
        END: () => {
          if (isOpen) {
            setActiveOptionIndex(filteredOptions.length - 1);
          }
        },
      });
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
      controls: listboxId,
      activedescendant: activeOptionIndex >= 0 ? `${selectId}-option-${activeOptionIndex}` : undefined,
    });

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative"
      >
        {/* Label */}
        {label && (
          <label
            id={labelId}
            className={cn(
              'block text-sm font-medium mb-2',
              'text-slate-700 dark:text-slate-300',
              currentState === 'error' && 'text-red-600 dark:text-red-400',
              currentState === 'success' && 'text-emerald-600 dark:text-emerald-400'
            )}
          >
            {label}
          </label>
        )}

        {/* Select container */}
        <div
          ref={selectRef}
          className="relative"
        >
          {/* Select trigger */}
          <div
            ref={ref}
            id={selectId}
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            tabIndex={disabled ? -1 : 0}
            className={cn(
              selectVariants({ variant, size, state: currentState }),
              className
            )}
            onClick={handleToggle}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            {...ariaAttributes}
            {...props}
          >
            <div className="flex items-center flex-1 min-w-0">
              {/* Left icon */}
              {leftIcon && (
                <div className={cn(
                  'mr-3 flex-shrink-0',
                  'text-slate-400 dark:text-slate-500',
                  currentState === 'error' && 'text-red-400',
                  currentState === 'success' && 'text-emerald-400'
                )}>
                  {leftIcon}
                </div>
              )}

              {/* Selected option or placeholder */}
              <div className="flex items-center flex-1 min-w-0">
                {selectedOption?.icon && (
                  <div className="mr-2 flex-shrink-0">
                    {selectedOption.icon}
                  </div>
                )}
                <span className={cn(
                  'truncate',
                  selectedOption
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400'
                )}>
                  {selectedOption ? selectedOption.label : placeholder}
                </span>
              </div>
            </div>

            {/* Right icons */}
            <div className="flex items-center space-x-2 ml-2">
              {/* State icon */}
              {currentState === 'error' && (
                <AlertCircle className="h-4 w-4 text-red-400" />
              )}

              {currentState === 'success' && (
                <CheckCircle className="h-4 w-4 text-emerald-400" />
              )}

              {/* Chevron */}
              <motion.div
                variants={chevronVariants}
                animate={isOpen ? 'open' : 'closed'}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className={cn(
                  'text-slate-400 dark:text-slate-500',
                  disabled && 'opacity-50'
                )}
              >
                <ChevronDown className="h-4 w-4" />
              </motion.div>
            </div>
          </div>

          {/* Dropdown */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                variants={dropdownVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className={cn(
                  'absolute z-50 w-full mt-2',
                  'bg-white dark:bg-slate-800',
                  'border border-slate-200 dark:border-slate-700',
                  'rounded-lg shadow-lg',
                  'max-h-60 overflow-hidden'
                )}
              >
                {/* Search input */}
                {searchable && (
                  <div className="p-2 border-b border-slate-200 dark:border-slate-700">
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder={searchPlaceholder}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className={cn(
                        'w-full px-3 py-2 text-sm',
                        'bg-slate-50 dark:bg-slate-700',
                        'border border-slate-200 dark:border-slate-600',
                        'rounded-md outline-none',
                        'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
                      )}
                    />
                  </div>
                )}

                {/* Options list */}
                <div className="max-h-48 overflow-y-auto">
                  {filteredOptions.length > 0 ? (
                    filteredOptions.map((option, index) => (
                      <motion.div
                        key={option.value}
                        variants={optionVariants}
                        initial="initial"
                        animate="animate"
                        transition={{ delay: index * 0.02 }}
                        role="option"
                        aria-selected={option.value === currentValue}
                        className={cn(
                          'flex items-center px-4 py-3 cursor-pointer transition-colors',
                          'hover:bg-slate-50 dark:hover:bg-slate-700',
                          option.value === currentValue && 'bg-indigo-50 dark:bg-indigo-900/20',
                          option.disabled && 'opacity-50 cursor-not-allowed'
                        )}
                        onClick={() => !option.disabled && handleSelect(option.value)}
                      >
                        {/* Option icon */}
                        {option.icon && (
                          <div className="mr-3 flex-shrink-0">
                            {option.icon}
                          </div>
                        )}

                        {/* Option label */}
                        <span className={cn(
                          'flex-1 text-sm',
                          option.value === currentValue
                            ? 'text-indigo-600 dark:text-indigo-400 font-medium'
                            : 'text-slate-900 dark:text-slate-100'
                        )}>
                          {option.label}
                        </span>

                        {/* Check icon for selected option */}
                        {option.value === currentValue && (
                          <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-400 ml-2" />
                        )}
                      </motion.div>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 text-center">
                      No options found
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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

Select.displayName = 'Select';

// Export select variants for external use
export { selectVariants };