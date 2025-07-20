import React, { useMemo, memo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { motion } from 'framer-motion';
import { useFinance } from '../context/FinanceContext';
import { TransactionType, ExpenseCategory } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { colors } from '../design-tokens';
import { useResponsive } from '../hooks/useResponsive';

// Category colors and gradients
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

interface DonutChartProps {
  title?: string;
  height?: number;
  showLegend?: boolean;
  showCenter?: boolean;
}

// Custom tooltip for donut chart
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700"
      >
        <p className="text-sm font-medium text-slate-900 dark:text-white">
          {data.name}
        </p>
        <p className="text-lg font-bold text-slate-900 dark:text-white">
          {formatCurrency(data.value)}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {data.payload.percentage}% of expenses
        </p>
      </motion.div>
    );
  }
  return null;
};

// Center label component
const CenterLabel = ({ total }: { total: number }) => (
  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Total</p>
    <p className="text-xl font-bold text-slate-900 dark:text-white">
      {formatCurrency(total)}
    </p>
  </div>
);

export const DonutChart: React.FC<DonutChartProps> = memo(({
  title = "Expense Categories",
  height = 300,
  showLegend = true,
  showCenter = true
}) => {
  const { transactions } = useFinance();
  const { isMobile } = useResponsive();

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

    const total = Object.values(expenseData).reduce((sum, value) => sum + value, 0);
    
    const data = Object.entries(expenseData)
      .map(([name, value]) => ({
        name,
        value,
        percentage: ((value / total) * 100).toFixed(1),
        color: CATEGORY_COLORS[name as ExpenseCategory] || colors.neutral[500]
      }))
      .sort((a, b) => b.value - a.value); // Sort by value descending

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
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-center">
          No expense data available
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
      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 text-center">
        {title}
      </h3>
      
      <div className="relative">
        <ResponsiveContainer width="100%" height={height} className="min-h-[200px]">
          <PieChart>
            <defs>
              {Object.entries(CATEGORY_COLORS).map(([category, color]) => (
                <linearGradient key={category} id={`${category}Gradient`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={color} stopOpacity={0.8} />
                  <stop offset="100%" stopColor={color} stopOpacity={1} />
                </linearGradient>
              ))}
            </defs>
            
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={isMobile ? 40 : 60}
              outerRadius={isMobile ? 80 : 100}
              paddingAngle={2}
              dataKey="value"
              animationBegin={0}
              animationDuration={1000}
              animationEasing="ease-out"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={`url(#${entry.name}Gradient)`}
                  stroke="rgba(255, 255, 255, 0.3)"
                  strokeWidth={1}
                  className="hover:opacity-80 transition-opacity duration-200"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            {showLegend && !isMobile && (
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                wrapperStyle={{
                  paddingTop: '20px',
                  fontSize: '14px'
                }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
        
        {showCenter && <CenterLabel total={totalExpenses} />}
        
        {/* Mobile legend below chart */}
        {showLegend && isMobile && (
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            {chartData.map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-slate-600 dark:text-slate-300 truncate">
                  {entry.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
});