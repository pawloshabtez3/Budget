import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Sparkles, Gift } from 'lucide-react';
import { Button } from './Button';

interface OnboardingCompletionRewardProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
}

export const OnboardingCompletionReward: React.FC<OnboardingCompletionRewardProps> = ({
  isOpen,
  onClose,
  userName = 'there'
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 50 }}
          transition={{ 
            type: 'spring',
            stiffness: 300,
            damping: 20
          }}
          className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden max-w-md w-full"
        >
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute"
                initial={{ 
                  opacity: 0,
                  scale: 0,
                  x: Math.random() * 400,
                  y: Math.random() * 600
                }}
                animate={{ 
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                  y: [Math.random() * 600, -50]
                }}
                transition={{
                  duration: 3,
                  delay: Math.random() * 2,
                  repeat: Infinity,
                  repeatDelay: Math.random() * 3
                }}
              >
                {i % 3 === 0 ? (
                  <Star className="w-4 h-4 text-yellow-400" />
                ) : i % 3 === 1 ? (
                  <Sparkles className="w-3 h-3 text-purple-400" />
                ) : (
                  <div className="w-2 h-2 bg-indigo-400 rounded-full" />
                )}
              </motion.div>
            ))}
          </div>

          {/* Content */}
          <div className="relative z-10 p-8 text-center">
            {/* Trophy animation */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                type: 'spring',
                stiffness: 200,
                damping: 15,
                delay: 0.2
              }}
              className="mb-6"
            >
              <div className="relative inline-block">
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <Trophy className="w-10 h-10 text-white" />
                </div>
                
                {/* Pulsing rings */}
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 border-4 border-yellow-400 rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.8, 1], opacity: [0.3, 0, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                  className="absolute inset-0 border-4 border-orange-400 rounded-full"
                />
              </div>
            </motion.div>

            {/* Text content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
                🎉 Congratulations, {userName}!
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                You've completed the onboarding and earned your first achievement!
              </p>
            </motion.div>

            {/* Achievement badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, duration: 0.4 }}
              className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-slate-700 dark:to-slate-600 p-4 rounded-xl border border-indigo-100 dark:border-slate-600 mb-6"
            >
              <div className="flex items-center justify-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg">
                  <Gift className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-slate-800 dark:text-white">
                    Welcome Aboard Badge
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Completed onboarding successfully
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Rewards list */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.4 }}
              className="text-left mb-6"
            >
              <h4 className="font-semibold text-slate-800 dark:text-white mb-3">
                You've unlocked:
              </h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  <span>Personalized AI financial advice</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <span>Achievement tracking system</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                  <span>Quick start guide access</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                  <span>Contextual help throughout the app</span>
                </div>
              </div>
            </motion.div>

            {/* Action button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.4 }}
            >
              <Button
                onClick={onClose}
                variant="primary"
                size="lg"
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
              >
                Start Your Financial Journey
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};