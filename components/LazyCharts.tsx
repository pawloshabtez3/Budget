import React, { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, PieChart, TrendingUp } from 'lucide-react';

// Lazy load chart components for better performance
const BudgetChart = lazy(() => import('./BudgetChart').then(module => ({ default: module.BudgetChart })));
const DonutChart = lazy(() => import('./DonutChart').then(module => ({ default: module.DonutChart })));
const AreaChart = lazy(() => import('./AreaChart').then(module => ({ default: module.AreaChart })));
const BarChart = lazy(() => import('./BarChart').then(module => ({ default: module.BarChart })));

// Loading skeleton for charts
const ChartSkeleton: React.FC<{ icon?: React.ReactNode; title?: string }> = ({ 
  icon = <BarChart3 className="w-6 h-6" />, 
  title = "Loading chart..." 
}) => (
  <motion.div
    className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.3 }}
  >
    <div className="flex items-center justify-center mb-4">
      <motion.div
        className="text-slate-400 dark:text-slate-500"
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        {icon}
      </motion.div>
    </div>
    <div className="text-center">
      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse mb-2"></div>
      <div className="h-3 bg-slate-100 dark:bg-slate-600 rounded animate-pulse w-2/3 mx-auto"></div>
    </div>
    <div className="mt-6 space-y-2">
      <div className="h-32 bg-slate-100 dark:bg-slate-700 rounded animate-pulse"></div>
    </div>
    <div className="text-xs text-slate-500 dark:text-slate-400 text-center mt-4">
      {title}
    </div>
  </motion.div>
);

// Lazy wrapped components with error boundaries
export const LazyBudgetChart: React.FC<any> = (props) => (
  <Suspense fallback={<ChartSkeleton icon={<PieChart className="w-6 h-6" />} title="Loading budget chart..." />}>
    <BudgetChart {...props} />
  </Suspense>
);

export const LazyDonutChart: React.FC<any> = (props) => (
  <Suspense fallback={<ChartSkeleton icon={<PieChart className="w-6 h-6" />} title="Loading expense breakdown..." />}>
    <DonutChart {...props} />
  </Suspense>
);

export const LazyAreaChart: React.FC<any> = (props) => (
  <Suspense fallback={<ChartSkeleton icon={<TrendingUp className="w-6 h-6" />} title="Loading trend chart..." />}>
    <AreaChart {...props} />
  </Suspense>
);

export const LazyBarChart: React.FC<any> = (props) => (
  <Suspense fallback={<ChartSkeleton icon={<BarChart3 className="w-6 h-6" />} title="Loading comparison chart..." />}>
    <BarChart {...props} />
  </Suspense>
);

// Export all lazy components
export {
  LazyBudgetChart as BudgetChart,
  LazyDonutChart as DonutChart,
  LazyAreaChart as AreaChart,
  LazyBarChart as BarChart
};