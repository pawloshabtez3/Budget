import React, { useState } from 'react';
import { X, Settings, TrendingUp } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';
import { useOnboarding } from '../hooks/useOnboarding';

export const WelcomeBanner: React.FC = () => {
  const { userPreferences, reopenOnboarding } = useOnboarding();
  const [isVisible, setIsVisible] = useState(true);

  if (!userPreferences || !isVisible) return null;

  const totalBudget = Object.values(userPreferences.budgetGoals).reduce((sum, amount) => sum + amount, 0);

  return (
    <Card className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
      <div className="p-6">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="text-blue-600" size={24} />
              <h2 className="text-xl font-bold text-gray-900">
                Welcome back, {userPreferences.name}! 👋
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="text-sm text-gray-600">Monthly Income</div>
                <div className="text-lg font-semibold text-gray-900">
                  ${userPreferences.monthlyIncome.toLocaleString()}
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="text-sm text-gray-600">Total Budget</div>
                <div className="text-lg font-semibold text-gray-900">
                  ${totalBudget.toLocaleString()}
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="text-sm text-gray-600">Active Goals</div>
                <div className="text-lg font-semibold text-gray-900">
                  {userPreferences.financialGoals.length}
                </div>
              </div>
            </div>

            {userPreferences.financialGoals.length > 0 && (
              <div className="mt-4">
                <div className="text-sm text-gray-600 mb-2">Your Financial Goals:</div>
                <div className="flex flex-wrap gap-2">
                  {userPreferences.financialGoals.slice(0, 3).map((goal, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                    >
                      {goal}
                    </span>
                  ))}
                  {userPreferences.financialGoals.length > 3 && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                      +{userPreferences.financialGoals.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={reopenOnboarding}
                className="flex items-center space-x-2"
              >
                <Settings size={16} />
                <span>Update Preferences</span>
              </Button>
            </div>
          </div>

          <button
            onClick={() => setIsVisible(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors ml-4"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    </Card>
  );
};