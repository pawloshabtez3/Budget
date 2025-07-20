import React from 'react';
import { motion } from 'framer-motion';

// Typing indicator animation for AI responses
export const TypingIndicator: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 bg-indigo-500 rounded-full"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.2,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

// Pulsing dots for general loading states
export const PulsingDots: React.FC<{ 
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
}> = ({ 
  className = '', 
  size = 'md',
  color = 'bg-indigo-500'
}) => {
  const sizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-3 h-3',
  };

  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className={`${sizeClasses[size]} ${color} rounded-full`}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.15,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

// Spinning loader
export const SpinningLoader: React.FC<{ 
  className?: string;
  size?: number;
  color?: string;
}> = ({ 
  className = '', 
  size = 24,
  color = 'text-indigo-500'
}) => {
  return (
    <motion.div
      className={`${color} ${className}`}
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: 'linear',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12a9 9 0 11-6.219-8.56" />
      </svg>
    </motion.div>
  );
};

// Progress bar animation
export const ProgressBar: React.FC<{
  progress: number;
  className?: string;
  animated?: boolean;
  color?: string;
}> = ({
  progress,
  className = '',
  animated = true,
  color = 'bg-indigo-500',
}) => {
  return (
    <div className={`w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden ${className}`}>
      <motion.div
        className={`h-full ${color} rounded-full`}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        transition={{
          duration: animated ? 0.5 : 0,
          ease: 'easeOut',
        }}
      />
    </div>
  );
};

// Skeleton loader for content
export const SkeletonLoader: React.FC<{
  lines?: number;
  className?: string;
  animated?: boolean;
}> = ({
  lines = 3,
  className = '',
  animated = true,
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <motion.div
          key={i}
          className="h-4 bg-slate-200 dark:bg-slate-700 rounded"
          style={{ width: `${Math.random() * 40 + 60}%` }}
          animate={animated ? {
            opacity: [0.5, 1, 0.5],
          } : undefined}
          transition={animated ? {
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.1,
          } : undefined}
        />
      ))}
    </div>
  );
};

// Shimmer effect for loading cards
export const ShimmerCard: React.FC<{
  className?: string;
  height?: string;
}> = ({
  className = '',
  height = 'h-32',
}) => {
  return (
    <div className={`${height} bg-slate-200 dark:bg-slate-700 rounded-xl overflow-hidden relative ${className}`}>
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
};

// Success checkmark animation
export const SuccessCheckmark: React.FC<{
  size?: number;
  className?: string;
  color?: string;
}> = ({
  size = 24,
  className = '',
  color = 'text-emerald-500',
}) => {
  return (
    <motion.div
      className={`${color} ${className}`}
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{
        type: 'spring',
        stiffness: 200,
        damping: 15,
      }}
    >
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path
          d="M20 6L9 17l-5-5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 0.5,
            delay: 0.2,
            ease: 'easeOut',
          }}
        />
      </motion.svg>
    </motion.div>
  );
};

// Error X animation
export const ErrorX: React.FC<{
  size?: number;
  className?: string;
  color?: string;
}> = ({
  size = 24,
  className = '',
  color = 'text-red-500',
}) => {
  return (
    <motion.div
      className={`${color} ${className}`}
      initial={{ scale: 0, rotate: 180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{
        type: 'spring',
        stiffness: 200,
        damping: 15,
      }}
    >
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path
          d="M18 6L6 18"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 0.3,
            delay: 0.1,
            ease: 'easeOut',
          }}
        />
        <motion.path
          d="M6 6l12 12"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 0.3,
            delay: 0.2,
            ease: 'easeOut',
          }}
        />
      </motion.svg>
    </motion.div>
  );
};

// Floating action button with pulse
export const FloatingActionButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  pulse?: boolean;
}> = ({
  children,
  onClick,
  className = '',
  pulse = true,
}) => {
  return (
    <motion.button
      onClick={onClick}
      className={`fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full shadow-lg flex items-center justify-center z-50 ${className}`}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      animate={pulse ? {
        boxShadow: [
          '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        ],
      } : undefined}
      transition={pulse ? {
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut',
      } : undefined}
    >
      {children}
    </motion.button>
  );
};