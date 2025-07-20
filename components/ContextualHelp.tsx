import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, X, ExternalLink } from 'lucide-react';
import { Tooltip } from './Tooltip';
import { Button } from './Button';
import { cn } from '../utils/styling';

interface ContextualHelpProps {
  title: string;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  trigger?: 'hover' | 'click';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning';
  showIcon?: boolean;
  className?: string;
  onLearnMore?: () => void;
  learnMoreText?: string;
}

export const ContextualHelp: React.FC<ContextualHelpProps> = ({
  title,
  content,
  position = 'top',
  trigger = 'hover',
  size = 'md',
  variant = 'default',
  showIcon = true,
  className,
  onLearnMore,
  learnMoreText = 'Learn more'
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const variantClasses = {
    default: 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
    primary: 'text-indigo-500 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-200',
    success: 'text-emerald-500 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-200',
    warning: 'text-amber-500 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-200'
  };

  const tooltipContent = (
    <div className="max-w-xs">
      <div className="font-semibold text-white mb-2">{title}</div>
      <div className="text-sm text-gray-200 mb-3 leading-relaxed">{content}</div>
      {onLearnMore && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onLearnMore}
          className="text-white hover:text-gray-200 p-0 h-auto font-normal"
        >
          <span className="flex items-center space-x-1">
            <span>{learnMoreText}</span>
            <ExternalLink className="w-3 h-3" />
          </span>
        </Button>
      )}
    </div>
  );

  if (trigger === 'click') {
    return (
      <div className="relative inline-block">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'transition-colors duration-200',
            variantClasses[variant],
            className
          )}
        >
          {showIcon && <HelpCircle className={sizeClasses[size]} />}
        </button>

        <AnimatePresence>
          {isOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsOpen(false)}
              />
              
              {/* Tooltip */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: position === 'top' ? 10 : -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: position === 'top' ? 10 : -10 }}
                className={cn(
                  'absolute z-50 bg-gray-900 text-white p-4 rounded-lg shadow-xl border border-gray-700',
                  position === 'top' && 'bottom-full mb-2 left-1/2 transform -translate-x-1/2',
                  position === 'bottom' && 'top-full mt-2 left-1/2 transform -translate-x-1/2',
                  position === 'left' && 'right-full mr-2 top-1/2 transform -translate-y-1/2',
                  position === 'right' && 'left-full ml-2 top-1/2 transform -translate-y-1/2'
                )}
              >
                {/* Close button */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Content */}
                <div className="pr-6">
                  <div className="font-semibold text-white mb-2">{title}</div>
                  <div className="text-sm text-gray-200 mb-3 leading-relaxed">{content}</div>
                  {onLearnMore && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onLearnMore}
                      className="text-white hover:text-gray-200 p-0 h-auto font-normal"
                    >
                      <span className="flex items-center space-x-1">
                        <span>{learnMoreText}</span>
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </Button>
                  )}
                </div>

                {/* Arrow */}
                <div
                  className={cn(
                    'absolute w-2 h-2 bg-gray-900 transform rotate-45',
                    position === 'top' && 'top-full left-1/2 -translate-x-1/2 -mt-1',
                    position === 'bottom' && 'bottom-full left-1/2 -translate-x-1/2 -mb-1',
                    position === 'left' && 'left-full top-1/2 -translate-y-1/2 -ml-1',
                    position === 'right' && 'right-full top-1/2 -translate-y-1/2 -mr-1'
                  )}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <Tooltip
      content={tooltipContent}
      position={position}
      trigger={trigger}
      className="bg-gray-900 text-white border-gray-700"
    >
      <button
        className={cn(
          'transition-colors duration-200',
          variantClasses[variant],
          className
        )}
      >
        {showIcon && <HelpCircle className={sizeClasses[size]} />}
      </button>
    </Tooltip>
  );
};

// Predefined contextual help items for common use cases
export const HelpItems = {
  addTransaction: {
    title: 'Adding Transactions',
    content: 'Record your income and expenses to track your financial activity. Use descriptive names and select appropriate categories for better insights.',
  },
  aiAdvice: {
    title: 'AI Financial Advice',
    content: 'Get personalized financial insights based on your spending patterns. The more transactions you add, the better the advice becomes.',
  },
  budgetChart: {
    title: 'Budget Visualization',
    content: 'Interactive charts show your spending by category. Hover over sections for detailed information and click legend items to hide/show categories.',
  },
  achievements: {
    title: 'Achievements & Progress',
    content: 'Earn badges and track streaks to stay motivated. Complete financial milestones to unlock rewards and build healthy money habits.',
  },
  categories: {
    title: 'Expense Categories',
    content: 'Organize your expenses into categories like Food, Transport, and Housing. This helps you understand where your money goes and get better AI advice.',
  },
  balance: {
    title: 'Current Balance',
    content: 'Your balance is calculated as total income minus total expenses. A positive balance means you have money available, while negative indicates overspending.',
  },
  streaks: {
    title: 'Daily Streaks',
    content: 'Maintain daily transaction logging streaks to build consistent financial tracking habits. Longer streaks unlock special achievements.',
  },
  preferences: {
    title: 'User Preferences',
    content: 'Customize your experience by setting your monthly income, budget goals, and personal information for more accurate AI advice.',
  }
};

// Quick help component for specific features
interface QuickHelpProps {
  helpKey: keyof typeof HelpItems;
  position?: 'top' | 'bottom' | 'left' | 'right';
  variant?: 'default' | 'primary' | 'success' | 'warning';
  size?: 'sm' | 'md' | 'lg';
  onLearnMore?: () => void;
}

export const QuickHelp: React.FC<QuickHelpProps> = ({
  helpKey,
  position = 'top',
  variant = 'default',
  size = 'sm',
  onLearnMore
}) => {
  const helpItem = HelpItems[helpKey];
  
  return (
    <ContextualHelp
      title={helpItem.title}
      content={helpItem.content}
      position={position}
      variant={variant}
      size={size}
      onLearnMore={onLearnMore}
    />
  );
};