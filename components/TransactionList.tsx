import React, { useState, useMemo, memo, useCallback } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { useFinance } from '../context/FinanceContext';
import { Transaction, TransactionType, ExpenseCategory } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { useResponsive } from '../hooks/useResponsive';
import { useHaptics } from '../hooks/useHaptics';
import { useSwipeGestures } from '../hooks/useSwipeGestures';
import {
  TrashIcon,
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
import { Search, Edit3, ChevronDown, ChevronRight, Filter, X } from 'lucide-react';

// Helper function to get category icon and color
const getCategoryIcon = (category: ExpenseCategory | null, type: TransactionType) => {
  if (type === TransactionType.INCOME) {
    return {
      icon: IncomeIcon,
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-900/20'
    };
  }

  const iconMap = {
    [ExpenseCategory.FOOD]: {
      icon: FoodIcon,
      color: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 dark:text-orange-400',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20'
    },
    [ExpenseCategory.TRANSPORT]: {
      icon: TransportIcon,
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    [ExpenseCategory.HOUSING]: {
      icon: HousingIcon,
      color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    [ExpenseCategory.UTILITIES]: {
      icon: UtilitiesIcon,
      color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20'
    },
    [ExpenseCategory.ENTERTAINMENT]: {
      icon: EntertainmentIcon,
      color: 'text-pink-600 bg-pink-50 dark:bg-pink-900/20 dark:text-pink-400',
      bgColor: 'bg-pink-50 dark:bg-pink-900/20'
    },
    [ExpenseCategory.HEALTH]: {
      icon: HealthIcon,
      color: 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-900/20'
    },
    [ExpenseCategory.EDUCATION]: {
      icon: EducationIcon,
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 dark:text-indigo-400',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20'
    },
    [ExpenseCategory.OTHER]: {
      icon: OtherIcon,
      color: 'text-slate-600 bg-slate-50 dark:bg-slate-900/20 dark:text-slate-400',
      bgColor: 'bg-slate-50 dark:bg-slate-900/20'
    },
  };

  return category ? iconMap[category] : {
    icon: ExpenseIcon,
    color: 'text-slate-600 bg-slate-50 dark:bg-slate-900/20 dark:text-slate-400',
    bgColor: 'bg-slate-50 dark:bg-slate-900/20'
  };
};

const TransactionItem = React.memo(({
  transaction,
  index,
  onEdit
}: {
  transaction: Transaction;
  index: number;
  onEdit?: (transaction: Transaction) => void;
}): React.ReactElement => {
  const { deleteTransaction } = useFinance();
  const { isMobile } = useResponsive();
  const { warning, error: hapticError, selection } = useHaptics();
  const [isDeleting, setIsDeleting] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [showActions, setShowActions] = useState(false);
  const isIncome = transaction.type === TransactionType.INCOME;
  const amountColor = isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400';
  const { icon: CategoryIcon, color: iconColor, bgColor } = getCategoryIcon(transaction.category, transaction.type);

  const handleDelete = async () => {
    warning(); // Warning haptic before confirmation
    if (window.confirm(`Are you sure you want to delete this transaction: "${transaction.description}"?`)) {
      setIsDeleting(true);
      selection(); // Selection haptic on confirm
      try {
        await deleteTransaction(transaction.id);
      } catch (error) {
        hapticError(); // Error haptic on failure
        setIsDeleting(false);
      }
    }
  };

  const handleEdit = () => {
    selection(); // Selection haptic on edit
    onEdit?.(transaction);
    setShowActions(false);
    setDragX(0);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleDragEnd = (event: any, info: PanInfo) => {
    const threshold = isMobile ? 80 : 100; // Lower threshold for mobile
    if (Math.abs(info.offset.x) > threshold) {
      setShowActions(true);
      setDragX(info.offset.x > 0 ? threshold : -threshold);
    } else {
      setShowActions(false);
      setDragX(0);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: isDeleting ? 0.5 : 1,
        y: 0,
        scale: isDeleting ? 0.95 : 1
      }}
      exit={{ opacity: 0, x: -100, scale: 0.95 }}
      transition={{
        duration: 0.2,
        delay: index * 0.05,
        layout: { duration: 0.3 }
      }}
      className="group relative overflow-hidden"
    >
      {/* Swipe Actions Background */}
      <AnimatePresence>
        {showActions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-between px-4 bg-slate-100 dark:bg-slate-700 rounded-xl"
          >
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleEdit}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleDelete}
              className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg"
            >
              <TrashIcon className="w-4 h-4" />
              <span>Delete</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Transaction Card */}
      <motion.div
        drag="x"
        dragConstraints={{ left: isMobile ? -120 : -150, right: isMobile ? 120 : 150 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        animate={{ x: dragX }}
        className="bg-white dark:bg-slate-800 rounded-xl p-3 sm:p-4 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md hover:border-slate-200 dark:hover:border-slate-600 transition-all duration-200 cursor-grab active:cursor-grabbing touch-manipulation"
      >
        <div className="flex items-center space-x-4">
          {/* Category Icon */}
          <div className={`flex-shrink-0 w-12 h-12 rounded-xl ${bgColor} flex items-center justify-center`}>
            <CategoryIcon className={`w-6 h-6 ${iconColor.split(' ')[0]} ${iconColor.split(' ')[3] || ''}`} />
          </div>

          {/* Transaction Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <h4 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                  {transaction.description}
                </h4>
                <div className="flex items-center space-x-2 mt-1">
                  {transaction.category && (
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      {transaction.category}
                    </span>
                  )}
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    {formatDate(transaction.date)}
                  </span>
                </div>
              </div>

              {/* Amount */}
              <div className="flex items-center space-x-3 ml-4">
                <div className="text-right">
                  <div className={`text-lg font-bold ${amountColor}`}>
                    {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    {transaction.type}
                  </div>
                </div>

                {/* Desktop Actions */}
                <div className="hidden md:flex items-center space-x-1">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleEdit}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
                    aria-label={`Edit transaction ${transaction.description}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 disabled:opacity-50"
                    aria-label={`Delete transaction ${transaction.description}`}
                  >
                    <TrashIcon className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
});

const SkeletonLoader = () => (
  <div className="space-y-4">
    {[...Array(3)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: i * 0.1 }}
        className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700"
      >
        <div className="flex items-center space-x-4 animate-pulse">
          {/* Icon skeleton */}
          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700"></div>

          {/* Content skeleton */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-2"></div>
                <div className="flex items-center space-x-2">
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
                </div>
              </div>

              {/* Amount skeleton */}
              <div className="flex items-center space-x-3 ml-4">
                <div className="text-right">
                  <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-20 mb-1"></div>
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    ))}
  </div>
);

// Helper function to group transactions by date
const groupTransactionsByDate = (transactions: Transaction[]) => {
  const groups: { [key: string]: Transaction[] } = {};

  transactions.forEach(transaction => {
    const date = new Date(transaction.date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let groupKey: string;
    if (date.toDateString() === today.toDateString()) {
      groupKey = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      groupKey = 'Yesterday';
    } else {
      groupKey = date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }

    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(transaction);
  });

  return groups;
};

// Date Group Component
const DateGroup = memo(({
  date,
  transactions,
  onEdit
}: {
  date: string;
  transactions: Transaction[];
  onEdit?: (transaction: Transaction) => void;
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Memoize expensive calculations
  const { totalAmount, isPositive } = useMemo(() => {
    const total = transactions.reduce((sum, t) => {
      return sum + (t.type === TransactionType.INCOME ? t.amount : -t.amount);
    }, 0);
    return { totalAmount: total, isPositive: total >= 0 };
  }, [transactions]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      {/* Date Header */}
      <motion.button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors duration-200"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <div className="flex items-center space-x-3">
          <motion.div
            animate={{ rotate: isCollapsed ? -90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5 text-slate-500" />
          </motion.div>
          <div className="text-left">
            <h4 className="font-semibold text-slate-900 dark:text-white">{date}</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className={`text-right font-bold ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
          {isPositive ? '+' : ''}{formatCurrency(Math.abs(totalAmount))}
        </div>
      </motion.button>

      {/* Transactions */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-3 pl-8"
          >
            <AnimatePresence mode="popLayout">
              {transactions.map((transaction, index) => (
                <TransactionItem
                  key={transaction.id}
                  transaction={transaction}
                  index={index}
                  onEdit={onEdit}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

export const TransactionList = memo((): React.ReactElement => {
  const { transactions, loading } = useFinance();
  const { isMobile } = useResponsive();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | TransactionType | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [groupByDate, setGroupByDate] = useState(true);

  // Filter and search transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(transaction => {
      const matchesSearch = transaction.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (transaction.category && transaction.category.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = selectedCategory === 'all' ||
        transaction.category === selectedCategory ||
        transaction.type === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [transactions, searchQuery, selectedCategory]);

  // Group transactions by date if enabled
  const groupedTransactions = useMemo(() => {
    if (!groupByDate) return null;
    return groupTransactionsByDate(filteredTransactions);
  }, [filteredTransactions, groupByDate]);

  const handleEdit = useCallback((transaction: Transaction) => {
    // This would typically open an edit modal or form
    console.log('Edit transaction:', transaction);
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('all');
  }, []);

  const hasActiveFilters = useMemo(() =>
    searchQuery !== '' || selectedCategory !== 'all',
    [searchQuery, selectedCategory]
  );

  return (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-xl shadow-sm min-h-[200px]">
      {/* Header with Search and Filters */}
      <div className="mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
            Recent Transactions
          </h3>
          <div className="flex items-center space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setGroupByDate(!groupByDate)}
              className={`px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-200 touch-manipulation ${groupByDate
                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                }`}
            >
              {isMobile ? 'Group' : 'Group by Date'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 dark:hover:text-slate-300 transition-colors duration-200 touch-manipulation"
              aria-label="Toggle filters"
              title="Toggle filters"
            >
              <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
          />
          {searchQuery && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-600"
            >
              <X className="w-4 h-4" />
            </motion.button>
          )}
        </div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
            >
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 ${selectedCategory === 'all'
                    ? 'bg-indigo-500 text-white'
                    : 'bg-white dark:bg-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-500'
                    }`}
                >
                  All
                </button>
                <button
                  onClick={() => setSelectedCategory(TransactionType.INCOME)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 ${selectedCategory === TransactionType.INCOME
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white dark:bg-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-500'
                    }`}
                >
                  Income
                </button>
                <button
                  onClick={() => setSelectedCategory(TransactionType.EXPENSE)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 ${selectedCategory === TransactionType.EXPENSE
                    ? 'bg-red-500 text-white'
                    : 'bg-white dark:bg-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-500'
                    }`}
                >
                  Expenses
                </button>
                {Object.values(ExpenseCategory).map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 ${selectedCategory === category
                      ? 'bg-indigo-500 text-white'
                      : 'bg-white dark:bg-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-500'
                      }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filters */}
        {hasActiveFilters && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center space-x-2 mb-4"
          >
            <span className="text-sm text-slate-500 dark:text-slate-400">Active filters:</span>
            {searchQuery && (
              <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded text-sm">
                Search: "{searchQuery}"
              </span>
            )}
            {selectedCategory !== 'all' && (
              <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded text-sm">
                Category: {selectedCategory}
              </span>
            )}
            <button
              onClick={clearFilters}
              className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline"
            >
              Clear all
            </button>
          </motion.div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <SkeletonLoader />
      ) : (
        <>
          {filteredTransactions.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="h-full flex flex-col items-center justify-center py-12"
            >
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
                {hasActiveFilters ? (
                  <Search className="w-8 h-8 text-slate-400" />
                ) : (
                  <ExpenseIcon className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-center">
                {hasActiveFilters
                  ? 'No transactions match your filters.'
                  : 'No transactions yet. Add one to get started!'
                }
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-2 text-indigo-500 hover:text-indigo-600 text-sm underline"
                >
                  Clear filters
                </button>
              )}
            </motion.div>
          ) : (
            <div className="space-y-4">
              {groupByDate && groupedTransactions ? (
                // Grouped by date view
                <AnimatePresence mode="popLayout">
                  {Object.entries(groupedTransactions)
                    .sort(([a], [b]) => {
                      // Sort by date, with Today and Yesterday first
                      if (a === 'Today') return -1;
                      if (b === 'Today') return 1;
                      if (a === 'Yesterday') return -1;
                      if (b === 'Yesterday') return 1;
                      return new Date(b).getTime() - new Date(a).getTime();
                    })
                    .map(([date, dateTransactions]) => (
                      <DateGroup
                        key={date}
                        date={date}
                        transactions={dateTransactions}
                        onEdit={handleEdit}
                      />
                    ))}
                </AnimatePresence>
              ) : (
                // Simple list view
                <div className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {filteredTransactions.map((transaction, index) => (
                      <TransactionItem
                        key={transaction.id}
                        transaction={transaction}
                        index={index}
                        onEdit={handleEdit}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
});