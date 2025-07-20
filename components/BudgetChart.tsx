
import React, { useMemo, memo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import { useFinance } from '../context/FinanceContext';
import { TransactionType, ExpenseCategory } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { colors } from '../design-tokens';

// Modern color palette with gradients for different expense categories
const CATEGORY_COLORS = {
  [ExpenseCategory.FOOD]: colors.warning[500],
  [ExpenseCategory.TRANSPORT]: colors.primary[500],
  [ExpenseCategory.HOUSING]: colors.success[500],
  [ExpenseCategory.UTILITIES]: colors.accent.cyan,
  [ExpenseCategory.ENTERTAINMENT]: colors.secondary[500],
  [ExpenseCategory.HEALTH]: colors.error[500],
  [ExpenseCategory.EDUCATION]: colors.accent.violet,
  [ExpenseCategory.OTHER]: colors.neutral[500],
};

// Gradient definitions for enhanced visual appeal
const CATEGORY_GRADIENTS = {
  [ExpenseCategory.FOOD]: 'url(#foodGradient)',
  [ExpenseCategory.TRANSPORT]: 'url(#transportGradient)',
  [ExpenseCategory.HOUSING]: 'url(#housingGradient)',
  [ExpenseCategory.UTILITIES]: 'url(#utilitiesGradient)',
  [ExpenseCategory.ENTERTAINMENT]: 'url(#entertainmentGradient)',
  [ExpenseCategory.HEALTH]: 'url(#healthGradient)',
  [ExpenseCategory.EDUCATION]: 'url(#educationGradient)',
  [ExpenseCategory.OTHER]: 'url(#otherGradient)',
};

// Custom tooltip component with enhanced styling
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700"
      >
        <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">
          {data.name}
        </p>
        <p className="text-lg font-bold text-slate-900 dark:text-white">
          {formatCurrency(data.value)}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {((data.value / payload.reduce((sum: number, item: any) => sum + item.value, 0)) * 100).toFixed(1)}% of total
        </p>
      </motion.div>
    );
  }
  return null;
};

// Custom legend component with modern styling
const CustomLegend = ({ payload }: any) => {
  return (
    <div className="flex flex-wrap justify-center gap-3 mt-4">
      {payload.map((entry: any, index: number) => (
        <motion.div
          key={`legend-${index}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="flex items-center gap-2"
        >
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-sm text-slate-600 dark:text-slate-300 font-medium">
            {entry.value}
          </span>
        </motion.div>
      ))}
    </div>
  );
};

export const BudgetChart = memo((): React.ReactElement => {
  const { transactions } = useFinance();

  const { chartData, totalExpenses } = useMemo(() => {
    const expenseData = transactions
      .filter(t => t.type === TransactionType.EXPENSE && t.category)
      .reduce((acc, transaction) => {
        const category = transaction.category as ExpenseCategory;
        if (!acc[category]) {
          acc[category] = 0;
        }
        acc[category] += transaction.amount;
        return acc;
      }, {} as Record<ExpenseCategory, number>);

    const data = Object.entries(expenseData).map(([name, value]) => ({ 
      name, 
      value,
      color: CATEGORY_COLORS[name as ExpenseCategory] || colors.neutral[500]
    }));
    
    const total = data.reduce((sum, item) => sum + item.value, 0);

    return { chartData: data, totalExpenses: total };
  }, [transactions]);

  if (chartData.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 h-full flex flex-col items-center justify-center"
      >
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-center">
          No expense data to display.
        </p>
        <p className="text-sm text-slate-400 dark:text-slate-500 text-center mt-2">
          Add some transactions to see your spending breakdown.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 h-full"
    >
      {/* Header with total */}
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Expense Breakdown
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Total Expenses: <span className="font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(totalExpenses)}</span>
        </p>
      </div>

      {/* Chart container with responsive sizing */}
      <div className="relative">
        <ResponsiveContainer width="100%" height={280} className="min-h-[200px]">
          <PieChart>
            {/* Gradient definitions */}
            <defs>
              <linearGradient id="foodGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={colors.warning[400]} />
                <stop offset="100%" stopColor={colors.warning[600]} />
              </linearGradient>
              <linearGradient id="transportGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={colors.primary[400]} />
                <stop offset="100%" stopColor={colors.primary[600]} />
              </linearGradient>
              <linearGradient id="housingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={colors.success[400]} />
                <stop offset="100%" stopColor={colors.success[600]} />
              </linearGradient>
              <linearGradient id="utilitiesGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#0891b2" />
              </linearGradient>
              <linearGradient id="entertainmentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={colors.secondary[400]} />
                <stop offset="100%" stopColor={colors.secondary[600]} />
              </linearGradient>
              <linearGradient id="healthGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={colors.error[400]} />
                <stop offset="100%" stopColor={colors.error[600]} />
              </linearGradient>
              <linearGradient id="educationGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>
              <linearGradient id="otherGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={colors.neutral[400]} />
                <stop offset="100%" stopColor={colors.neutral[600]} />
              </linearGradient>
            </defs>
            
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius="35%"
              innerRadius="18%"
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                if (percent < 0.08) return null; // Hide labels for slices smaller than 8% on mobile
                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                return (
                  <text 
                    x={x} 
                    y={y} 
                    fill="white" 
                    textAnchor={x > cx ? 'start' : 'end'} 
                    dominantBaseline="central"
                    className="text-xs sm:text-sm font-semibold drop-shadow-sm"
                  >
                    {`${(percent * 100).toFixed(0)}%`}
                  </text>
                );
              }}
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={CATEGORY_GRADIENTS[entry.name as ExpenseCategory] || entry.color}
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
});
