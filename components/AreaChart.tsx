import React, { useMemo, memo } from 'react';
import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { useFinance } from '../context/FinanceContext';
import { TransactionType } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { colors } from '../design-tokens';
import { useResponsive } from '../hooks/useResponsive';

interface AreaChartProps {
  title?: string;
  height?: number;
  period?: 'week' | 'month' | 'year';
  showGrid?: boolean;
}

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700"
      >
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">
          {label}
        </p>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-slate-500 dark:text-slate-400">Balance:</span>
            <span className={`font-bold ${data.value >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {formatCurrency(data.value)}
            </span>
          </div>
          {data.payload.income > 0 && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500 dark:text-slate-400">Income:</span>
              <span className="font-medium text-emerald-600">
                +{formatCurrency(data.payload.income)}
              </span>
            </div>
          )}
          {data.payload.expenses > 0 && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500 dark:text-slate-400">Expenses:</span>
              <span className="font-medium text-red-500">
                -{formatCurrency(data.payload.expenses)}
              </span>
            </div>
          )}
        </div>
      </motion.div>
    );
  }
  return null;
};

// Custom dot component for data points
const CustomDot = (props: any) => {
  const { cx, cy, payload } = props;
  const isPositive = payload.balance >= 0;
  
  return (
    <circle
      cx={cx}
      cy={cy}
      r={4}
      fill={isPositive ? colors.success[500] : colors.error[500]}
      stroke="white"
      strokeWidth={2}
      className="drop-shadow-sm"
    />
  );
};

export const AreaChart: React.FC<AreaChartProps> = memo(({
  title = "Balance Trend",
  height = 300,
  period = 'month',
  showGrid = true
}) => {
  const { transactions } = useFinance();
  const { isMobile } = useResponsive();

  const chartData = useMemo(() => {
    if (transactions.length === 0) return [];

    // Sort transactions by date
    const sortedTransactions = [...transactions].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Group transactions by date and calculate running balance
    const dailyData = new Map<string, { income: number; expenses: number; balance: number }>();
    let runningBalance = 0;

    // Initialize with first transaction date
    const startDate = new Date(sortedTransactions[0].date);
    const endDate = new Date();
    
    // Fill in all dates between start and end
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      dailyData.set(dateStr, { income: 0, expenses: 0, balance: 0 });
    }

    // Process transactions
    sortedTransactions.forEach(transaction => {
      const dateStr = transaction.date.split('T')[0];
      const dayData = dailyData.get(dateStr) || { income: 0, expenses: 0, balance: 0 };
      
      if (transaction.type === TransactionType.INCOME) {
        dayData.income += transaction.amount;
        runningBalance += transaction.amount;
      } else {
        dayData.expenses += transaction.amount;
        runningBalance -= transaction.amount;
      }
      
      dayData.balance = runningBalance;
      dailyData.set(dateStr, dayData);
    });

    // Convert to array and format dates
    const data = Array.from(dailyData.entries())
      .map(([date, values]) => ({
        date: new Date(date).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        }),
        fullDate: date,
        balance: values.balance,
        income: values.income,
        expenses: values.expenses
      }))
      .filter((_, index, array) => {
        // Filter based on period
        if (period === 'week') {
          return index >= array.length - 7;
        } else if (period === 'month') {
          return index >= array.length - 30;
        }
        return true; // year - show all
      });

    return data;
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
          No balance data available
        </p>
      </motion.div>
    );
  }

  const hasPositiveBalance = chartData.some(d => d.balance >= 0);
  const hasNegativeBalance = chartData.some(d => d.balance < 0);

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
        <div className="flex items-center gap-4 text-sm">
          {hasPositiveBalance && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-slate-600 dark:text-slate-300">Positive</span>
            </div>
          )}
          {hasNegativeBalance && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-slate-600 dark:text-slate-300">Negative</span>
            </div>
          )}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={height} className="min-h-[200px]">
        <RechartsAreaChart 
          data={chartData} 
          margin={{ 
            top: 10, 
            right: isMobile ? 10 : 30, 
            left: isMobile ? 0 : 10, 
            bottom: isMobile ? 20 : 0 
          }}
        >
          <defs>
            <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors.primary[500]} stopOpacity={0.3} />
              <stop offset="95%" stopColor={colors.primary[500]} stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="positiveGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors.success[500]} stopOpacity={0.3} />
              <stop offset="95%" stopColor={colors.success[500]} stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="negativeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors.error[500]} stopOpacity={0.3} />
              <stop offset="95%" stopColor={colors.error[500]} stopOpacity={0.05} />
            </linearGradient>
          </defs>
          
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={colors.neutral[200]}
              opacity={0.5}
            />
          )}
          
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: isMobile ? 10 : 12, fill: colors.neutral[500] }}
            angle={isMobile ? -45 : 0}
            textAnchor={isMobile ? 'end' : 'middle'}
            height={isMobile ? 60 : 30}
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
          
          <Area
            type="monotone"
            dataKey="balance"
            stroke={colors.primary[500]}
            strokeWidth={isMobile ? 2 : 3}
            fill="url(#balanceGradient)"
            dot={isMobile ? false : <CustomDot />}
            activeDot={{ 
              r: isMobile ? 4 : 6, 
              stroke: colors.primary[500], 
              strokeWidth: 2, 
              fill: 'white' 
            }}
            animationDuration={1000}
            animationEasing="ease-out"
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
});