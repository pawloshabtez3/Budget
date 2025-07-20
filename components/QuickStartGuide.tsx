import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  CheckCircle, 
  ArrowRight, 
  Plus, 
  Sparkles, 
  BarChart3, 
  Target,
  Trophy,
  Lightbulb
} from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';
import { ProgressIndicator } from './ProgressIndicator';
import { cn } from '../utils/styling';

interface QuickStartStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  completed: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface QuickStartGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onStepComplete: (stepId: string) => void;
  completedSteps: string[];
}

export const QuickStartGuide: React.FC<QuickStartGuideProps> = ({
  isOpen,
  onClose,
  onStepComplete,
  completedSteps
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: QuickStartStep[] = [
    {
      id: 'add-first-transaction',
      title: 'Add Your First Transaction',
      description: 'Start tracking your finances by adding an income or expense transaction. This helps the AI understand your spending patterns.',
      icon: <Plus className="w-6 h-6" />,
      completed: completedSteps.includes('add-first-transaction'),
      action: {
        label: 'Add Transaction',
        onClick: () => {
          onStepComplete('add-first-transaction');
          // Scroll to transaction form
          const transactionForm = document.querySelector('[data-testid="transaction-form"]');
          if (transactionForm) {
            transactionForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }
    },
    {
      id: 'get-ai-advice',
      title: 'Get Your First AI Advice',
      description: 'Click "Get Smart Advice" to receive personalized financial insights based on your data. The more transactions you add, the better the advice.',
      icon: <Sparkles className="w-6 h-6" />,
      completed: completedSteps.includes('get-ai-advice'),
      action: {
        label: 'Get AI Advice',
        onClick: () => {
          onStepComplete('get-ai-advice');
          // Scroll to AI advice section
          const aiSection = document.querySelector('[data-testid="ai-advice-section"]');
          if (aiSection) {
            aiSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }
    },
    {
      id: 'explore-charts',
      title: 'Explore Your Financial Charts',
      description: 'View your spending patterns with interactive charts. Hover over chart elements to see detailed information.',
      icon: <BarChart3 className="w-6 h-6" />,
      completed: completedSteps.includes('explore-charts'),
      action: {
        label: 'View Charts',
        onClick: () => {
          onStepComplete('explore-charts');
          // Scroll to charts section
          const chartsSection = document.querySelector('[data-testid="budget-chart"]');
          if (chartsSection) {
            chartsSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }
    },
    {
      id: 'check-achievements',
      title: 'Check Your Achievements',
      description: 'View your progress and achievements in the gamification section. Earn badges and maintain streaks to stay motivated.',
      icon: <Trophy className="w-6 h-6" />,
      completed: completedSteps.includes('check-achievements'),
      action: {
        label: 'View Progress',
        onClick: () => {
          onStepComplete('check-achievements');
          // Scroll to gamification section
          const gamificationSection = document.querySelector('[data-testid="gamification-section"]');
          if (gamificationSection) {
            gamificationSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }
    }
  ];

  const completedCount = steps.filter(step => step.completed).length;
  const progressPercentage = Math.round((completedCount / steps.length) * 100);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleStepClick = (index: number) => {
    setCurrentStep(index);
  };

  if (!isOpen) return null;

  const currentStepData = steps[currentStep];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Quick Start Guide</h2>
                <p className="text-indigo-100">Get the most out of your budget tracker</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-white/20 p-2"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Progress Overview */}
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm font-bold">{completedCount}/{steps.length} completed</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <motion.div
                className="bg-white rounded-full h-2"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Step Navigation */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
                Step {currentStep + 1} of {steps.length}
              </h3>
              <div className="flex space-x-1">
                {steps.map((step, index) => (
                  <button
                    key={step.id}
                    onClick={() => handleStepClick(index)}
                    className={cn(
                      'w-3 h-3 rounded-full transition-colors',
                      index === currentStep
                        ? 'bg-indigo-500'
                        : step.completed
                        ? 'bg-emerald-500'
                        : 'bg-slate-300 dark:bg-slate-600'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Current Step */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="mb-6"
            >
              <Card className="p-6">
                <div className="flex items-start space-x-4">
                  <div className={cn(
                    'p-3 rounded-lg flex-shrink-0',
                    currentStepData.completed
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                      : 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                  )}>
                    {currentStepData.completed ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      currentStepData.icon
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="text-lg font-semibold text-slate-800 dark:text-white">
                        {currentStepData.title}
                      </h4>
                      {currentStepData.completed && (
                        <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium rounded-full">
                          Completed
                        </span>
                      )}
                    </div>
                    
                    <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                      {currentStepData.description}
                    </p>
                    
                    {currentStepData.action && !currentStepData.completed && (
                      <Button
                        onClick={currentStepData.action.onClick}
                        variant="primary"
                        size="sm"
                        className="flex items-center space-x-2"
                      >
                        <span>{currentStepData.action.label}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="flex items-center space-x-2"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              <span>Previous</span>
            </Button>

            <div className="flex items-center space-x-2">
              {completedCount === steps.length && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400"
                >
                  <Trophy className="w-5 h-5" />
                  <span className="font-medium">All steps completed!</span>
                </motion.div>
              )}
            </div>

            <Button
              variant="primary"
              onClick={currentStep === steps.length - 1 ? onClose : handleNext}
              className="flex items-center space-x-2"
            >
              <span>{currentStep === steps.length - 1 ? 'Finish' : 'Next'}</span>
              {currentStep !== steps.length - 1 && <ArrowRight className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 dark:bg-slate-700/50 p-4">
          <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
            <Lightbulb className="w-4 h-4" />
            <span>
              Need help? Click the help icon (?) next to any feature for contextual guidance.
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};