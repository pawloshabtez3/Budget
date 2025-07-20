import React from 'react';
import { CheckCircle } from 'lucide-react';
import { cn } from '../utils/styling';

interface ProgressStep {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
}

interface ProgressIndicatorProps {
  steps: ProgressStep[];
  currentStep: number;
  variant?: 'horizontal' | 'vertical' | 'circular';
  showLabels?: boolean;
  className?: string;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  steps,
  currentStep,
  variant = 'horizontal',
  showLabels = true,
  className,
}) => {
  const getStepStatus = (index: number) => {
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'current';
    return 'upcoming';
  };

  const getStepClasses = (status: string) => {
    const baseClasses = 'flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-all duration-300';
    
    switch (status) {
      case 'completed':
        return `${baseClasses} bg-emerald-500 text-white shadow-lg`;
      case 'current':
        return `${baseClasses} bg-indigo-600 text-white shadow-lg ring-4 ring-indigo-200`;
      case 'upcoming':
        return `${baseClasses} bg-gray-200 text-gray-500`;
      default:
        return baseClasses;
    }
  };

  const getConnectorClasses = (index: number) => {
    const isCompleted = index < currentStep;
    const baseClasses = 'transition-all duration-300';
    
    if (variant === 'horizontal') {
      return `${baseClasses} flex-1 h-0.5 ${
        isCompleted ? 'bg-emerald-500' : 'bg-gray-200'
      }`;
    } else {
      return `${baseClasses} w-0.5 h-8 ${
        isCompleted ? 'bg-emerald-500' : 'bg-gray-200'
      }`;
    }
  };

  if (variant === 'circular') {
    const progress = ((currentStep + 1) / steps.length) * 100;
    const circumference = 2 * Math.PI * 45; // radius = 45
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <div className={cn('flex flex-col items-center', className)}>
        <div className="relative w-32 h-32">
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-gray-200"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="text-indigo-600 transition-all duration-500 ease-out"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-bold text-indigo-600">
                {Math.round(progress)}%
              </div>
              <div className="text-sm text-gray-500">Complete</div>
            </div>
          </div>
        </div>
        {showLabels && (
          <div className="mt-4 text-center">
            <div className="font-medium text-gray-900">
              Step {currentStep + 1} of {steps.length}
            </div>
            <div className="text-sm text-gray-500">
              {steps[currentStep]?.title}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'vertical') {
    return (
      <div className={cn('flex flex-col space-y-4', className)}>
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="flex items-start">
              <div className="flex flex-col items-center">
                <div className={getStepClasses(status)}>
                  {status === 'completed' ? (
                    <CheckCircle size={16} />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                {!isLast && (
                  <div className={getConnectorClasses(index)} />
                )}
              </div>
              {showLabels && (
                <div className="ml-4 flex-1">
                  <div className={cn(
                    'font-medium',
                    status === 'current' ? 'text-indigo-600' : 'text-gray-900'
                  )}>
                    {step.title}
                  </div>
                  {step.description && (
                    <div className="text-sm text-gray-500 mt-1">
                      {step.description}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Horizontal variant (default)
  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between mb-4">
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          const isLast = index === steps.length - 1;

          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center">
                <div className={getStepClasses(status)}>
                  {status === 'completed' ? (
                    <CheckCircle size={16} />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                {showLabels && (
                  <div className="mt-2 text-center max-w-24">
                    <div className={cn(
                      'text-sm font-medium',
                      status === 'current' ? 'text-indigo-600' : 'text-gray-900'
                    )}>
                      {step.title}
                    </div>
                  </div>
                )}
              </div>
              {!isLast && (
                <div className={getConnectorClasses(index)} />
              )}
            </React.Fragment>
          );
        })}
      </div>
      
      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-indigo-600 h-2 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
        />
      </div>
    </div>
  );
};