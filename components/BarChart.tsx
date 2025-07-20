import React, { useMemo } from 'react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';
import { useFinance } from '../context/FinanceContext';
import { TransactionType } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { colors } from '../design-tokens';
import { useResponsive } from '../hooks/useResponsive';

interface BarChartProps {
  title?: string;
  height?: number;
  period?: 'month' | 'quarter' | 'year';
  showGrid?: boolean;
  showLegend?: boolean;
}

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700"
      >
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-3">
          {label}
        </p>
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-sm"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {entry.name}:
                </span>
              </div>
              <span className="font-bold text-slate-900 dark:text-white">
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
          {payload.length === 2 && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-600">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Net:
                </span>
                <span className={`font-bold ${
                  (payload[0].value - payload[1].value) >= 0 
                    ? 'text-emerald-600' 
                    : 'text-red-500'
                }`}>
                  {formatCurrency(payload[0].value - payload[1].value)}
                </span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    );
  }
  return null;
};

export const BarChart: React.FC<BarChartProps> = ({
  title = "Monthly Spending Comparison",
  height = 300,
  period = 'month',
  showGrid = true,
  showLegend = true
}) => {
  const { transactions } = useFinance();
  const { isMobile } = useResponsive();

  const chartData = useMemo(() => {
    if (transactions.length === 0) return [];

    // Group transactions by month/quarter/year
    const groupedData = new Map<string, { income: number; expenses: number }>();

    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      let key: string;

      switch (period) {
        case 'quarter':
          const quarter = Math.floor(date.getMonth() / 3) + 1;
          key = `Q${quarter} ${date.getFullYear()}`;
          break;
        case 'year':
          key = date.getFullYear().toString();
          break;
        default: // month
          key = date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short' 
          });
      }

      if (!groupedData.has(key)) {
        groupedData.set(key, { income: 0, expenses: 0 });
      }

      const data = groupedData.get(key)!;
      if (transaction.type === TransactionType.INCOME) {
        data.income += transaction.amount;
      } else {
        data.expenses += transaction.amount;
      }
    });

    // Convert to array and sort by date
    const data = Array.from(groupedData.entries())
      .map(([period, values]) => ({
        period,
        Income: values.income,
        Expenses: values.expenses,
        net: values.income - values.expenses
      }))
      .sort((a, b) => {
        // Simple sorting - in a real app you'd want more sophisticated date sorting
        return a.period.localeCompare(b.period);
      });

    // Limit to recent periods
    const maxPeriods = period === 'year' ? 5 : period === 'quarter' ? 8 : 12;
    return data.slice(-maxPeriods);
  }, [transactions, period]);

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
          No spending data available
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
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          {title}
        </h3>
        <div className="text-sm text-slate-500 dark:text-slate-400 capitalize">
          By {period}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={height} className="min-h-[200px]">
        <RechartsBarChart
          data={chartData}
          margin={{ 
            top: 20, 
            right: isMobile ? 10 : 30, 
            left: isMobile ? 10 : 20, 
            bottom: isMobile ? 40 : 5 
          }}
          barCategoryGap={isMobile ? "10%" : "20%"}
        >
          <defs>
            <linearGradient id="incomeBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors.success[400]} stopOpacity={0.9} />
              <stop offset="95%" stopColor={colors.success[600]} stopOpacity={1} />
            </linearGradient>
            <linearGradient id="expenseBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors.error[400]} stopOpacity={0.9} />
              <stop offset="95%" stopColor={colors.error[600]} stopOpacity={1} />
            </linearGradient>
          </defs>

          {showGrid && !isMobile && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={colors.neutral[200]}
              opacity={0.5}
            />
          )}
          
          <XAxis
            dataKey="period"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: isMobile ? 10 : 12, fill: colors.neutral[500] }}
            angle={isMobile ? -45 : -45}
            textAnchor="end"
            height={isMobile ? 80 : 60}
            interval={isMobile ? 'preserveStartEnd' : 0}
          />
          
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: isMobile ? 10 : 12, fill: colors.neutral[500] }}
            tickFormatter={(value) => formatCurrency(value, true)}
            width={isMobile ? 50 : 60}
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          {showLegend && !isMobile && (
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="rect"
            />
          )}
          
          <Bar
            dataKey="Income"
            fill="url(#incomeBarGradient)"
            radius={[4, 4, 0, 0]}
            animationDuration={1000}
            animationEasing="ease-out"
          />
          
          <Bar
            dataKey="Expenses"
            fill="url(#expenseBarGradient)"
            radius={[4, 4, 0, 0]}
            animationDuration={1000}
            animationEasing="ease-out"
            animationBegin={200}
          />
        </RechartsBarChart>
      </ResponsiveContainer>

      {/* Summary stats */}
      <div className="mt-4 grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg Income</p>
          <p className="font-semibold text-emerald-600">
            {formatCurrency(chartData.reduce((sum, d) => sum + d.Income, 0) / chartData.length)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg Expenses</p>
          <p className="font-semibold text-red-500">
            {formatCurrency(chartData.reduce((sum, d) => sum + d.Expenses, 0) / chartData.length)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg Net</p>
          <p className={`font-semibold ${
            chartData.reduce((sum, d) => sum + d.net, 0) / chartData.length >= 0 
              ? 'text-emerald-600' 
              : 'text-red-500'
          }`}>
            {formatCurrency(chartData.reduce((sum, d) => sum + d.net, 0) / chartData.length)}
          </p>
        </div>
      </div>
    </motion.div>
  );
};