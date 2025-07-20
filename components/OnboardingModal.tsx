import React, { useState, useEffect } from 'react';
import { X, ArrowRight, ArrowLeft, CheckCircle, Sparkles, Target, TrendingUp, Shield } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';
import { ProgressIndicator } from './ProgressIndicator';
import { Tooltip } from './Tooltip';
import { cn } from '../utils/styling';
import { colors, animation } from '../design-tokens';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (userData: OnboardingData) => void;
}

export interface OnboardingData {
  name: string;
  monthlyIncome: number;
  budgetGoals: {
    food: number;
    transport: number;
    housing: number;
    entertainment: number;
    other: number;
  };
  financialGoals: string[];
}

const ONBOARDING_STEPS = [
  { 
    id: 'welcome', 
    title: 'Welcome', 
    description: 'Let\'s set up your personalized financial dashboard',
    completed: false
  },
  { 
    id: 'profile', 
    title: 'Profile', 
    description: 'Basic information to personalize your experience',
    completed: false
  },
  { 
    id: 'income', 
    title: 'Income', 
    description: 'Help us understand your financial situation',
    completed: false
  },
  { 
    id: 'budget', 
    title: 'Budget', 
    description: 'Set spending limits for different categories',
    completed: false
  },
  { 
    id: 'goals', 
    title: 'Goals', 
    description: 'What do you want to achieve?',
    completed: false
  },
  { 
    id: 'complete', 
    title: 'Complete', 
    description: 'Start tracking your finances with AI insights',
    completed: false
  }
];

const FINANCIAL_GOAL_OPTIONS = [
  { 
    id: 'emergency', 
    title: 'Save for emergency fund', 
    description: 'Build a safety net for unexpected expenses',
    icon: Shield 
  },
  { 
    id: 'reduce-spending', 
    title: 'Reduce unnecessary spending', 
    description: 'Identify and cut wasteful expenses',
    icon: TrendingUp 
  },
  { 
    id: 'track-expenses', 
    title: 'Track daily expenses', 
    description: 'Monitor where your money goes',
    icon: Target 
  },
  { 
    id: 'major-purchases', 
    title: 'Plan for major purchases', 
    description: 'Save strategically for big-ticket items',
    icon: Sparkles 
  },
  { 
    id: 'improve-habits', 
    title: 'Improve spending habits', 
    description: 'Develop better financial behaviors',
    icon: TrendingUp 
  },
  { 
    id: 'long-term-savings', 
    title: 'Build long-term savings', 
    description: 'Grow wealth for your future',
    icon: Target 
  }
];

const CATEGORY_INFO = {
  food: { icon: '🍕', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  transport: { icon: '🚗', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  housing: { icon: '🏠', color: 'bg-green-100 text-green-700 border-green-200' },
  entertainment: { icon: '🎬', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  other: { icon: '📦', color: 'bg-gray-100 text-gray-700 border-gray-200' }
};

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onComplete
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<OnboardingData>({
    name: '',
    monthlyIncome: 0,
    budgetGoals: {
      food: 0,
      transport: 0,
      housing: 0,
      entertainment: 0,
      other: 0
    },
    financialGoals: []
  });

  if (!isOpen) return null;

  const currentStepData = ONBOARDING_STEPS[currentStep];
  const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;
  const isFirstStep = currentStep === 0;

  const handleNext = () => {
    if (isLastStep) {
      onComplete(formData);
      onClose();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const updateFormData = (updates: Partial<OnboardingData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const toggleFinancialGoal = (goal: string) => {
    setFormData(prev => ({
      ...prev,
      financialGoals: prev.financialGoals.includes(goal)
        ? prev.financialGoals.filter(g => g !== goal)
        : [...prev.financialGoals, goal]
    }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return true; // Welcome step
      case 1: return formData.name.trim().length > 0;
      case 2: return formData.monthlyIncome > 0;
      case 3: return Object.values(formData.budgetGoals).some(val => val > 0);
      case 4: return formData.financialGoals.length > 0;
      case 5: return true; // Complete step
      default: return false;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-bold text-blue-600">
                Step {currentStep + 1} of {ONBOARDING_STEPS.length}
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="mb-8">
            <ProgressIndicator
              steps={ONBOARDING_STEPS.map((step, index) => ({
                ...step,
                completed: index < currentStep
              }))}
              currentStep={currentStep}
              variant="horizontal"
              showLabels={true}
            />
          </div>

          {/* Step Content */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {currentStepData.title}
            </h2>
            <p className="text-gray-600 mb-6">
              {currentStepData.description}
            </p>

            {/* Step-specific content */}
            {currentStep === 0 && (
              <div className="text-center py-8">
                <div className="relative mb-6">
                  <div className="text-6xl mb-4 animate-pulse">💰</div>
                  <div className="absolute -top-2 -right-2 text-2xl animate-bounce">✨</div>
                </div>
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100 mb-6">
                  <p className="text-lg font-semibold text-gray-800 mb-2">
                    Welcome to your personal AI-powered budget tracker!
                  </p>
                  <p className="text-gray-600">
                    We'll help you take control of your finances with smart insights and personalized advice.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="flex flex-col items-center p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                    <Target className="w-6 h-6 text-emerald-600 mb-2" />
                    <span className="font-medium text-emerald-700">Track Expenses</span>
                  </div>
                  <div className="flex flex-col items-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <Sparkles className="w-6 h-6 text-blue-600 mb-2" />
                    <span className="font-medium text-blue-700">AI Insights</span>
                  </div>
                  <div className="flex flex-col items-center p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <TrendingUp className="w-6 h-6 text-purple-600 mb-2" />
                    <span className="font-medium text-purple-700">Reach Goals</span>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl text-white">👋</span>
                  </div>
                  <p className="text-gray-600">Let's personalize your experience</p>
                </div>
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    What should we call you?
                  </label>
                  <Tooltip content="We'll use this to personalize your experience and AI advice">
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => updateFormData({ name: e.target.value })}
                      placeholder="Enter your name"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    />
                  </Tooltip>
                  {formData.name && (
                    <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <p className="text-sm text-emerald-700">
                        ✨ Great! We'll personalize your AI advice for you, {formData.name}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl text-white">💵</span>
                  </div>
                  <p className="text-gray-600">This helps us provide better budgeting advice</p>
                </div>
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    What's your monthly income? 
                    <span className="text-gray-500 font-normal">(Optional but recommended)</span>
                  </label>
                  <Tooltip content="We use this to calculate budget percentages and provide personalized advice">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        value={formData.monthlyIncome || ''}
                        onChange={(e) => updateFormData({ monthlyIncome: Number(e.target.value) })}
                        placeholder="0.00"
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                  </Tooltip>
                  {formData.monthlyIncome > 0 && (
                    <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <p className="text-sm text-emerald-700">
                        💡 Great! We can now suggest budget allocations based on the 50/30/20 rule
                      </p>
                    </div>
                  )}
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-700">
                    <Shield className="w-4 h-4 inline mr-1" />
                    Your financial information is private and secure
                  </p>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl text-white">📊</span>
                  </div>
                  <p className="text-gray-600">Set spending limits to stay on track</p>
                </div>
                <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 mb-4">
                  <p className="text-sm text-amber-700">
                    💡 Don't worry about getting these perfect - you can adjust them anytime!
                  </p>
                </div>
                <div className="space-y-4">
                  {Object.entries(formData.budgetGoals).map(([category, amount]) => {
                    const categoryInfo = CATEGORY_INFO[category as keyof typeof CATEGORY_INFO];
                    const suggestedAmount = formData.monthlyIncome > 0 ? 
                      Math.round(formData.monthlyIncome * (category === 'housing' ? 0.3 : category === 'food' ? 0.15 : 0.1)) : 0;
                    
                    return (
                      <div key={category} className="relative">
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                          <span className="text-lg mr-2">{categoryInfo.icon}</span>
                          <span className="capitalize">{category}</span>
                          {suggestedAmount > 0 && (
                            <Tooltip content={`Suggested: $${suggestedAmount} based on your income`}>
                              <button
                                type="button"
                                onClick={() => updateFormData({
                                  budgetGoals: {
                                    ...formData.budgetGoals,
                                    [category]: suggestedAmount
                                  }
                                })}
                                className="ml-2 text-xs text-indigo-600 hover:text-indigo-800 underline"
                              >
                                Use suggested
                              </button>
                            </Tooltip>
                          )}
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                          <input
                            type="number"
                            value={amount || ''}
                            onChange={(e) => updateFormData({
                              budgetGoals: {
                                ...formData.budgetGoals,
                                [category]: Number(e.target.value)
                              }
                            })}
                            placeholder="0.00"
                            className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                          />
                        </div>
                        {amount > 0 && (
                          <div className={`mt-2 px-3 py-1 rounded-full text-xs inline-block ${categoryInfo.color}`}>
                            ${amount}/month budgeted
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {Object.values(formData.budgetGoals).some(val => val > 0) && (
                  <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <p className="text-sm text-emerald-700">
                      ✅ Total monthly budget: ${Object.values(formData.budgetGoals).reduce((sum, val) => sum + val, 0)}
                    </p>
                  </div>
                )}
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl text-white">🎯</span>
                  </div>
                  <p className="text-gray-600">Choose what you want to achieve</p>
                </div>
                <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200 mb-4">
                  <p className="text-sm text-indigo-700">
                    💡 Select all that apply - we'll tailor your AI advice to help you reach these goals
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {FINANCIAL_GOAL_OPTIONS.map((goal) => {
                    const IconComponent = goal.icon;
                    const isSelected = formData.financialGoals.includes(goal.title);
                    
                    return (
                      <Tooltip key={goal.id} content={goal.description}>
                        <button
                          onClick={() => toggleFinancialGoal(goal.title)}
                          className={cn(
                            'p-4 text-left border rounded-lg transition-all duration-200 hover:shadow-md',
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                              : 'border-gray-300 hover:border-gray-400 bg-white'
                          )}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3">
                              <div className={cn(
                                'p-2 rounded-lg',
                                isSelected ? 'bg-indigo-100' : 'bg-gray-100'
                              )}>
                                <IconComponent 
                                  size={20} 
                                  className={isSelected ? 'text-indigo-600' : 'text-gray-600'} 
                                />
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-sm mb-1">{goal.title}</div>
                                <div className="text-xs text-gray-500">{goal.description}</div>
                              </div>
                            </div>
                            {isSelected && (
                              <CheckCircle size={20} className="text-indigo-600 flex-shrink-0" />
                            )}
                          </div>
                        </button>
                      </Tooltip>
                    );
                  })}
                </div>
                {formData.financialGoals.length > 0 && (
                  <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <p className="text-sm text-emerald-700">
                      ✅ Selected {formData.financialGoals.length} goal{formData.financialGoals.length > 1 ? 's' : ''} - we'll help you achieve them!
                    </p>
                  </div>
                )}
              </div>
            )}

            {currentStep === 5 && (
              <div className="text-center py-8">
                <div className="relative mb-6">
                  <div className="text-6xl mb-4 animate-bounce">🎉</div>
                  <div className="absolute -top-2 -left-2 text-2xl animate-pulse">✨</div>
                  <div className="absolute -top-2 -right-2 text-2xl animate-pulse delay-300">🌟</div>
                </div>
                <div className="bg-gradient-to-r from-emerald-50 to-blue-50 p-6 rounded-xl border border-emerald-100 mb-6">
                  <p className="text-xl font-bold text-gray-800 mb-2">
                    Congratulations, {formData.name}! 🎊
                  </p>
                  <p className="text-gray-600 mb-4">
                    Your personalized budget tracker is ready to help you achieve your financial goals.
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                    <div className="bg-white p-3 rounded-lg border border-emerald-200">
                      <div className="font-medium text-emerald-700">Monthly Income</div>
                      <div className="text-emerald-600">${formData.monthlyIncome || 'Not set'}</div>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-blue-200">
                      <div className="font-medium text-blue-700">Goals Selected</div>
                      <div className="text-blue-600">{formData.financialGoals.length} goals</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg border border-indigo-200">
                    <div className="flex items-center justify-center mb-2">
                      <Sparkles className="w-5 h-5 text-indigo-600 mr-2" />
                      <span className="font-medium text-indigo-700">Next Steps</span>
                    </div>
                    <div className="text-sm text-indigo-600 space-y-1">
                      <div>• Add your first transaction to get started</div>
                      <div>• Explore AI-powered insights on your dashboard</div>
                      <div>• Set up notifications for budget alerts</div>
                    </div>
                  </div>
                  <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                    <p className="text-sm text-amber-700">
                      💡 Pro tip: The more transactions you add, the better our AI advice becomes!
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={isFirstStep}
              className="flex items-center space-x-2"
            >
              <ArrowLeft size={16} />
              <span>Previous</span>
            </Button>

            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex items-center space-x-2"
            >
              <span>{isLastStep ? 'Get Started' : 'Next'}</span>
              {!isLastStep && <ArrowRight size={16} />}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};