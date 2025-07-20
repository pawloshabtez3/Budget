import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';
import { useOnboarding } from '../hooks/useOnboarding';
import { OnboardingData } from './OnboardingModal';

interface UserPreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FINANCIAL_GOAL_OPTIONS = [
  'Save for emergency fund',
  'Reduce unnecessary spending',
  'Track daily expenses',
  'Plan for major purchases',
  'Improve spending habits',
  'Build long-term savings'
];

export const UserPreferencesModal: React.FC<UserPreferencesModalProps> = ({
  isOpen,
  onClose
}) => {
  const { userPreferences, updatePreferences } = useOnboarding();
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
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (userPreferences && isOpen) {
      setFormData({
        name: userPreferences.name,
        monthlyIncome: userPreferences.monthlyIncome,
        budgetGoals: userPreferences.budgetGoals,
        financialGoals: userPreferences.financialGoals
      });
    }
  }, [userPreferences, isOpen]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updatePreferences(formData);
      onClose();
    } catch (error) {
      console.error('Error saving preferences:', error);
    } finally {
      setIsSaving(false);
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Update Preferences</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="space-y-6">
            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateFormData({ name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Income */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Income</h3>
              <input
                type="number"
                value={formData.monthlyIncome || ''}
                onChange={(e) => updateFormData({ monthlyIncome: Number(e.target.value) })}
                placeholder="Enter monthly income"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Budget Goals */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Budget Categories</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(formData.budgetGoals).map(([category, amount]) => (
                  <div key={category}>
                    <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                      {category}
                    </label>
                    <input
                      type="number"
                      value={amount || ''}
                      onChange={(e) => updateFormData({
                        budgetGoals: {
                          ...formData.budgetGoals,
                          [category]: Number(e.target.value)
                        }
                      })}
                      placeholder="Monthly budget"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Goals */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Goals</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {FINANCIAL_GOAL_OPTIONS.map((goal) => (
                  <button
                    key={goal}
                    onClick={() => toggleFinancialGoal(goal)}
                    className={`p-4 text-left border rounded-lg transition-all ${
                      formData.financialGoals.includes(goal)
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{goal}</span>
                      {formData.financialGoals.includes(goal) && (
                        <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full" />
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 mt-8">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center space-x-2"
            >
              <Save size={16} />
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};