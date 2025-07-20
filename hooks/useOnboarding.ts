import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userPreferencesService, UserPreferences } from '../services/userPreferencesService';
import { OnboardingData } from '../components/OnboardingModal';
import toast from 'react-hot-toast';

interface OnboardingProgress {
  currentStep: number;
  completedSteps: string[];
  totalSteps: number;
  progressPercentage: number;
}

export const useOnboarding = () => {
  const { user } = useAuth();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean | null>(null);
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQuickStart, setShowQuickStart] = useState(false);
  const [onboardingProgress, setOnboardingProgress] = useState<OnboardingProgress>({
    currentStep: 0,
    completedSteps: [],
    totalSteps: 6,
    progressPercentage: 0
  });
  const [showCompletionReward, setShowCompletionReward] = useState(false);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const preferences = await userPreferencesService.getUserPreferences(user.uid);
        setUserPreferences(preferences);
        
        const completed = preferences?.hasCompletedOnboarding || false;
        setHasCompletedOnboarding(completed);
        
        // Show onboarding for new users
        if (!completed) {
          setIsOnboardingOpen(true);
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        setHasCompletedOnboarding(false);
      } finally {
        setLoading(false);
      }
    };

    checkOnboardingStatus();
  }, [user]);

  const updateOnboardingProgress = (step: number, stepId: string) => {
    setOnboardingProgress(prev => {
      const completedSteps = [...prev.completedSteps];
      if (!completedSteps.includes(stepId)) {
        completedSteps.push(stepId);
      }
      
      const progressPercentage = Math.round((completedSteps.length / prev.totalSteps) * 100);
      
      return {
        ...prev,
        currentStep: step,
        completedSteps,
        progressPercentage
      };
    });
  };

  const completeOnboarding = async (onboardingData: OnboardingData) => {
    if (!user) return;

    try {
      await userPreferencesService.saveUserPreferences(user.uid, onboardingData);
      setHasCompletedOnboarding(true);
      setIsOnboardingOpen(false);
      
      // Update local state
      const updatedPreferences: UserPreferences = {
        ...onboardingData,
        hasCompletedOnboarding: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setUserPreferences(updatedPreferences);
      
      // Show completion reward
      setShowCompletionReward(true);
      
      // Show quick start guide after onboarding
      setTimeout(() => {
        setShowQuickStart(true);
        setShowCompletionReward(false);
      }, 3000);
      
      toast.success(`🎉 Welcome ${onboardingData.name}! You've earned your first achievement!`, {
        duration: 4000,
        icon: '🏆'
      });
    } catch (error) {
      console.error('Error completing onboarding:', error);
      toast.error('Failed to save your preferences. Please try again.');
    }
  };

  const reopenOnboarding = () => {
    setIsOnboardingOpen(true);
  };

  const closeOnboarding = () => {
    setIsOnboardingOpen(false);
  };

  const updatePreferences = async (updates: Partial<OnboardingData>) => {
    if (!user) return;

    try {
      await userPreferencesService.updateUserPreferences(user.uid, updates);
      
      // Update local state
      if (userPreferences) {
        setUserPreferences({
          ...userPreferences,
          ...updates,
          updatedAt: new Date(),
        });
      }
      
      toast.success('Preferences updated successfully!');
    } catch (error) {
      console.error('Error updating preferences:', error);
      toast.error('Failed to update preferences. Please try again.');
    }
  };

  return {
    isOnboardingOpen,
    hasCompletedOnboarding,
    userPreferences,
    loading,
    showQuickStart,
    onboardingProgress,
    showCompletionReward,
    completeOnboarding,
    reopenOnboarding,
    closeOnboarding,
    updatePreferences,
    updateOnboardingProgress,
    setShowQuickStart,
  };
};