import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, AlertCircle, Info, Sparkles } from 'lucide-react';

interface SuccessToastProps {
  show: boolean;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  onClose?: () => void;
  duration?: number;
}

export const SuccessToast: React.FC<SuccessToastProps> = ({
  show,
  message,
  type = 'success',
  onClose,
  duration = 3000,
}) => {
  React.useEffect(() => {
    if (show && duration > 0) {
      const timer = setTimeout(() => {
        onClose?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [show, duration, onClose]);

  const icons = {
    success: Check,
    error: X,
    warning: AlertCircle,
    info: Info,
  };

  const colors = {
    success: 'from-emerald-500 to-emerald-600 text-white',
    error: 'from-red-500 to-red-600 text-white',
    warning: 'from-amber-500 to-amber-600 text-white',
    info: 'from-blue-500 to-blue-600 text-white',
  };

  const Icon = icons[type];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed top-4 right-4 z-50"
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <motion.div
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg shadow-lg bg-gradient-to-r ${colors[type]} backdrop-blur-sm`}
            whileHover={{ scale: 1.02 }}
            layout
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            >
              <Icon className="w-5 h-5" />
            </motion.div>
            <span className="font-medium">{message}</span>
            {onClose && (
              <motion.button
                onClick={onClose}
                className="ml-2 opacity-70 hover:opacity-100 transition-opacity"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-4 h-4" />
              </motion.button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Confetti animation for major successes
export const ConfettiAnimation: React.FC<{ show: boolean; onComplete?: () => void }> = ({
  show,
  onComplete,
}) => {
  React.useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onComplete?.();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {Array.from({ length: 50 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                backgroundColor: [
                  '#ef4444', '#f97316', '#eab308', '#22c55e', 
                  '#3b82f6', '#8b5cf6', '#ec4899'
                ][i % 7],
                left: `${Math.random() * 100}%`,
                top: '-10px',
              }}
              animate={{
                y: window.innerHeight + 100,
                x: [0, Math.random() * 200 - 100],
                rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
                scale: [1, 0.5, 1],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                ease: 'easeOut',
                delay: Math.random() * 0.5,
              }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Success checkmark with expanding circle
export const SuccessCheckmark: React.FC<{
  show: boolean;
  size?: 'sm' | 'md' | 'lg';
  onComplete?: () => void;
}> = ({ show, size = 'md', onComplete }) => {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  React.useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onComplete?.();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Background circle */}
          <motion.div
            className={`${sizes[size]} rounded-full bg-emerald-500 flex items-center justify-center`}
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ duration: 0.6, times: [0, 0.6, 1] }}
          >
            {/* Checkmark */}
            <motion.svg
              className="w-1/2 h-1/2 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <motion.path
                d="M20 6L9 17l-5-5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              />
            </motion.svg>
          </motion.div>

          {/* Expanding ring */}
          <motion.div
            className="absolute rounded-full border-4 border-emerald-500"
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 3, opacity: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            style={{ width: sizes[size].split(' ')[0], height: sizes[size].split(' ')[1] }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Floating success message
export const FloatingSuccessMessage: React.FC<{
  show: boolean;
  message: string;
  icon?: React.ReactNode;
  onComplete?: () => void;
}> = ({ show, message, icon, onComplete }) => {
  React.useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onComplete?.();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 flex items-center space-x-4 border border-emerald-200 dark:border-emerald-800"
            initial={{ scale: 0, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: -50 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <motion.div
              className="text-emerald-500"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              {icon || <Sparkles className="w-8 h-8" />}
            </motion.div>
            <div>
              <motion.p
                className="text-lg font-semibold text-slate-900 dark:text-white"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                {message}
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Pulse animation for buttons after successful actions
export const PulseSuccess: React.FC<{
  children: React.ReactNode;
  trigger: boolean;
  className?: string;
}> = ({ children, trigger, className = '' }) => {
  return (
    <motion.div
      className={className}
      animate={trigger ? {
        scale: [1, 1.05, 1],
        boxShadow: [
          '0 0 0 0 rgba(34, 197, 94, 0)',
          '0 0 0 10px rgba(34, 197, 94, 0.2)',
          '0 0 0 0 rgba(34, 197, 94, 0)',
        ],
      } : {}}
      transition={{ duration: 0.6 }}
    >
      {children}
    </motion.div>
  );
};

// Hook for managing success animations
export const useSuccessAnimation = () => {
  const [showToast, setShowToast] = React.useState(false);
  const [showConfetti, setShowConfetti] = React.useState(false);
  const [showCheckmark, setShowCheckmark] = React.useState(false);
  const [showFloatingMessage, setShowFloatingMessage] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState('');
  const [floatingMessage, setFloatingMessage] = React.useState('');

  const triggerSuccess = (message: string, type: 'toast' | 'confetti' | 'checkmark' | 'floating' = 'toast') => {
    switch (type) {
      case 'toast':
        setToastMessage(message);
        setShowToast(true);
        break;
      case 'confetti':
        setShowConfetti(true);
        break;
      case 'checkmark':
        setShowCheckmark(true);
        break;
      case 'floating':
        setFloatingMessage(message);
        setShowFloatingMessage(true);
        break;
    }
  };

  const resetAnimations = () => {
    setShowToast(false);
    setShowConfetti(false);
    setShowCheckmark(false);
    setShowFloatingMessage(false);
  };

  return {
    showToast,
    showConfetti,
    showCheckmark,
    showFloatingMessage,
    toastMessage,
    floatingMessage,
    triggerSuccess,
    resetAnimations,
    setShowToast,
    setShowConfetti,
    setShowCheckmark,
    setShowFloatingMessage,
  };
};