
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFinance } from '../context/FinanceContext';
import { TransactionType, ExpenseCategory } from '../types';
import { Input } from './Input';
import { Select, type SelectOption } from './Select';
import { Button } from './Button';
import { useResponsive } from '../hooks/useResponsive';
import { useHaptics } from '../hooks/useHaptics';
import { 
  PlusIcon, 
  FoodIcon, 
  TransportIcon, 
  HousingIcon, 
  UtilitiesIcon, 
  EntertainmentIcon, 
  HealthIcon, 
  EducationIcon, 
  OtherIcon,
  IncomeIcon,
  ExpenseIcon
} from './icons';
import { DollarSign, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

// Category icon mapping
const categoryIcons = {
  [ExpenseCategory.FOOD]: <FoodIcon className="w-4 h-4" />,
  [ExpenseCategory.TRANSPORT]: <TransportIcon className="w-4 h-4" />,
  [ExpenseCategory.HOUSING]: <HousingIcon className="w-4 h-4" />,
  [ExpenseCategory.UTILITIES]: <UtilitiesIcon className="w-4 h-4" />,
  [ExpenseCategory.ENTERTAINMENT]: <EntertainmentIcon className="w-4 h-4" />,
  [ExpenseCategory.HEALTH]: <HealthIcon className="w-4 h-4" />,
  [ExpenseCategory.EDUCATION]: <EducationIcon className="w-4 h-4" />,
  [ExpenseCategory.OTHER]: <OtherIcon className="w-4 h-4" />,
};

// Transaction type options
const transactionTypeOptions: SelectOption[] = [
  {
    value: TransactionType.INCOME,
    label: TransactionType.INCOME,
    icon: <IncomeIcon className="w-4 h-4 text-emerald-500" />
  },
  {
    value: TransactionType.EXPENSE,
    label: TransactionType.EXPENSE,
    icon: <ExpenseIcon className="w-4 h-4 text-red-500" />
  }
];

// Category options with icons
const categoryOptions: SelectOption[] = Object.values(ExpenseCategory).map(category => ({
  value: category,
  label: category,
  icon: categoryIcons[category]
}));

// Form validation
interface FormErrors {
  description?: string;
  amount?: string;
}

// Animation variants
const containerVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: 0.4, 
      ease: 'easeOut',
      staggerChildren: 0.1
    }
  },
};

const itemVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
};

const successVariants = {
  initial: { scale: 0, opacity: 0 },
  animate: { 
    scale: 1, 
    opacity: 1,
    transition: { 
      type: 'spring',
      stiffness: 300,
      damping: 20
    }
  },
  exit: { 
    scale: 0, 
    opacity: 0,
    transition: { duration: 0.2 }
  },
};

export const TransactionForm = (): React.ReactElement => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [category, setCategory] = useState<ExpenseCategory>(ExpenseCategory.FOOD);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { addTransaction } = useFinance();
  const { isMobile } = useResponsive();
  const { success: hapticSuccess, error: hapticError, selection: hapticSelection } = useHaptics();

  // Form validation
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    } else if (description.trim().length < 2) {
      newErrors.description = 'Description must be at least 2 characters';
    }

    if (!amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else {
      const numericAmount = parseFloat(amount);
      if (isNaN(numericAmount)) {
        newErrors.amount = 'Please enter a valid number';
      } else if (numericAmount <= 0) {
        newErrors.amount = 'Amount must be greater than 0';
      } else if (numericAmount > 999999) {
        newErrors.amount = 'Amount is too large';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    if (!validateForm()) {
      hapticError();
      return;
    }

    setIsSubmitting(true);
    hapticSelection(); // Haptic feedback on form submission

    try {
      const numericAmount = parseFloat(amount);
      
      await addTransaction({
        description: description.trim(),
        amount: numericAmount,
        type,
        category: type === TransactionType.EXPENSE ? category : null,
      });

      // Show success animation
      setShowSuccess(true);
      hapticSuccess(); // Success haptic feedback
      
      // Success toast
      toast.success(
        `${type} of $${numericAmount.toFixed(2)} added successfully!`,
        {
          icon: type === TransactionType.INCOME ? '💰' : '💸',
          duration: 3000,
        }
      );

      // Reset form after short delay
      setTimeout(() => {
        setDescription('');
        setAmount('');
        setType(TransactionType.EXPENSE);
        setCategory(ExpenseCategory.FOOD);
        setErrors({});
        setShowSuccess(false);
      }, 1500);

    } catch (error) {
      hapticError(); // Error haptic feedback
      toast.error('Failed to add transaction. Please try again.');
      console.error('Error adding transaction:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle input changes with validation
  const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setDescription(value);
    
    // Clear error when user starts typing
    if (errors.description && value.trim()) {
      setErrors(prev => ({ ...prev, description: undefined }));
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAmount(value);
    
    // Clear error when user starts typing
    if (errors.amount && value.trim()) {
      setErrors(prev => ({ ...prev, amount: undefined }));
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className="relative bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700"
    >
      {/* Success overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            variants={successVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute inset-0 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center z-10"
          >
            <div className="text-center">
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ 
                  duration: 0.6,
                  times: [0, 0.3, 0.7, 1]
                }}
                className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-800 rounded-full mb-4"
              >
                <CheckCircle className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </motion.div>
              <p className="text-lg font-semibold text-emerald-800 dark:text-emerald-200">
                Transaction Added!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form header */}
      <motion.div variants={itemVariants} className="mb-6">
        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
          Add New Transaction
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Track your income and expenses with detailed categorization
        </p>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Description field */}
        <motion.div variants={itemVariants}>
          <Input
            label="Description"
            placeholder="e.g., Coffee at Starbucks"
            value={description}
            onChange={handleDescriptionChange}
            error={errors.description}
            disabled={isSubmitting}
            leftIcon={<PlusIcon className="w-4 h-4" />}
          />
        </motion.div>

        {/* Amount field */}
        <motion.div variants={itemVariants}>
          <Input
            label="Amount"
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={handleAmountChange}
            error={errors.amount}
            disabled={isSubmitting}
            leftIcon={<DollarSign className="w-4 h-4" />}
            step="0.01"
            min="0"
            max="999999"
          />
        </motion.div>

        {/* Transaction type */}
        <motion.div variants={itemVariants}>
          <Select
            label="Transaction Type"
            options={transactionTypeOptions}
            value={type}
            onChange={(value) => setType(value as TransactionType)}
            disabled={isSubmitting}
          />
        </motion.div>

        {/* Category selection (only for expenses) */}
        <AnimatePresence>
          {type === TransactionType.EXPENSE && (
            <motion.div
              variants={itemVariants}
              initial="initial"
              animate="animate"
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <Select
                label="Category"
                options={categoryOptions}
                value={category}
                onChange={(value) => setCategory(value as ExpenseCategory)}
                disabled={isSubmitting}
                placeholder="Select a category..."
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit button */}
        <motion.div variants={itemVariants}>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting}
            leftIcon={!isSubmitting ? <PlusIcon className="w-5 h-5" /> : undefined}
          >
            {isSubmitting ? 'Adding Transaction...' : 'Add Transaction'}
          </Button>
        </motion.div>
      </form>

      {/* Form hints */}
      <motion.div 
        variants={itemVariants}
        className="mt-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
      >
        <p className="text-xs text-slate-600 dark:text-slate-400">
          💡 <strong>Tip:</strong> Use descriptive names for better expense tracking. 
          Categories help you understand your spending patterns.
        </p>
      </motion.div>
    </motion.div>
  );
};