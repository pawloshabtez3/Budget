import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { Transaction, TransactionType } from '../types';
import { useAuth } from './AuthContext';
import { db } from '../firebase/config';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { 
  Achievement, 
  StreakData, 
  GamificationState, 
  ACHIEVEMENT_DEFINITIONS,
  calculateStreak 
} from '../components/gamification';

interface GamificationContextType extends GamificationState {
  updateAchievements: (transactions: Transaction[], totalIncome: number, totalExpenses: number, balance: number) => void;
  updateStreaks: (transactions: Transaction[]) => void;
  celebrateAchievement: (achievementId: string) => void;
  onAchievementEarned?: (achievement: Achievement) => void;
  onStreakMilestone?: (streak: StreakData) => void;
  loading: boolean;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

const initialGamificationState: GamificationState = {
  achievements: ACHIEVEMENT_DEFINITIONS.map(def => ({
    ...def,
    earned: false,
    criteria: {
      type: 'transaction_count',
      target: 1,
      current: 0,
    },
  })),
  streaks: {
    daily: { type: 'daily', current: 0, longest: 0, target: 30 },
    weekly: { type: 'weekly', current: 0, longest: 0, target: 12 },
    monthly: { type: 'monthly', current: 0, longest: 0, target: 6 },
  },
  level: 1,
  experience: 0,
  experienceToNext: 100,
  totalPoints: 0,
};

export const GamificationProvider = ({ children }: { children: ReactNode }): React.ReactElement => {
  const { user } = useAuth();
  const [gamificationState, setGamificationState] = useState<GamificationState>(initialGamificationState);
  const [loading, setLoading] = useState(true);
  const [onAchievementEarned, setOnAchievementEarned] = useState<((achievement: Achievement) => void) | undefined>();
  const [onStreakMilestone, setOnStreakMilestone] = useState<((streak: StreakData) => void) | undefined>();

  // Load gamification data from Firestore
  useEffect(() => {
    if (!user) {
      setGamificationState(initialGamificationState);
      setLoading(false);
      return;
    }

    setLoading(true);
    const gamificationDoc = doc(db, 'users', user.uid, 'gamification', 'data');

    const unsubscribe = onSnapshot(gamificationDoc, (docSnapshot) => {
      if (docSnapshot.exists()) {
        const data = docSnapshot.data();
        // Ensure achievements have the latest definitions with icons restored
        const updatedAchievements = ACHIEVEMENT_DEFINITIONS.map(def => {
          const existing = data.achievements?.find((a: any) => a.id === def.id);
          if (existing) {
            return {
              ...def, // This includes the icon from the definition
              earned: existing.earned || false,
              earnedDate: existing.earnedDate ? (existing.earnedDate.seconds ? new Date(existing.earnedDate.seconds * 1000) : new Date(existing.earnedDate)) : null,
              criteria: existing.criteria || { type: 'transaction_count', target: 1, current: 0 },
            };
          }
          return { 
            ...def, 
            earned: false, 
            earnedDate: null,
            criteria: { type: 'transaction_count', target: 1, current: 0 } 
          };
        });
        
        setGamificationState({
          achievements: updatedAchievements,
          streaks: data.streaks || initialGamificationState.streaks,
          level: data.level || 1,
          experience: data.experience || 0,
          experienceToNext: data.experienceToNext || 100,
          totalPoints: data.totalPoints || 0,
        });
      } else {
        setGamificationState(initialGamificationState);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching gamification data: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Save gamification data to Firestore
  const saveGamificationData = useCallback(async (data: GamificationState) => {
    if (!user) return;
    
    try {
      // Clean the data to remove undefined values and non-serializable data before saving to Firestore
      const cleanData = {
        ...data,
        achievements: data.achievements.map(achievement => ({
          id: achievement.id,
          title: achievement.title,
          description: achievement.description,
          rarity: achievement.rarity,
          earned: achievement.earned,
          earnedDate: achievement.earnedDate || null,
          criteria: {
            type: achievement.criteria.type,
            target: achievement.criteria.target,
            current: achievement.criteria.current,
          },
        })),
        streaks: {
          daily: {
            type: data.streaks.daily.type,
            current: data.streaks.daily.current,
            longest: data.streaks.daily.longest,
            target: data.streaks.daily.target,
            lastActivity: data.streaks.daily.lastActivity || null,
          },
          weekly: {
            type: data.streaks.weekly.type,
            current: data.streaks.weekly.current,
            longest: data.streaks.weekly.longest,
            target: data.streaks.weekly.target,
            lastActivity: data.streaks.weekly.lastActivity || null,
          },
          monthly: {
            type: data.streaks.monthly.type,
            current: data.streaks.monthly.current,
            longest: data.streaks.monthly.longest,
            target: data.streaks.monthly.target,
            lastActivity: data.streaks.monthly.lastActivity || null,
          },
        },
        level: data.level,
        experience: data.experience,
        experienceToNext: data.experienceToNext,
        totalPoints: data.totalPoints,
      };

      const gamificationDoc = doc(db, 'users', user.uid, 'gamification', 'data');
      await setDoc(gamificationDoc, cleanData);
    } catch (error) {
      console.error("Error saving gamification data: ", error);
    }
  }, [user]);

  // Update achievements based on user activity
  const updateAchievements = useCallback((
    transactions: Transaction[], 
    totalIncome: number, 
    totalExpenses: number, 
    balance: number
  ) => {
    setGamificationState(prevState => {
      const updatedAchievements = prevState.achievements.map(achievement => {
        if (achievement.earned) return achievement;

        let current = 0;
        let target = 0;
        let shouldEarn = false;

        switch (achievement.id) {
          case 'first_transaction':
            current = transactions.length;
            target = 1;
            shouldEarn = current >= target;
            break;

          case 'transaction_100':
            current = transactions.length;
            target = 100;
            shouldEarn = current >= target;
            break;

          case 'transaction_500':
            current = transactions.length;
            target = 500;
            shouldEarn = current >= target;
            break;

          case 'savings_goal_100':
            current = Math.max(0, balance);
            target = 100;
            shouldEarn = current >= target;
            break;

          case 'savings_goal_500':
            current = Math.max(0, balance);
            target = 500;
            shouldEarn = current >= target;
            break;

          case 'week_streak':
            current = prevState.streaks.daily.current;
            target = 7;
            shouldEarn = current >= target;
            break;

          case 'month_streak':
            current = prevState.streaks.daily.current;
            target = 30;
            shouldEarn = current >= target;
            break;

          case 'category_balance':
            // Check if spending is balanced across categories
            const categoryTotals = transactions
              .filter(t => t.type === TransactionType.EXPENSE)
              .reduce((acc, t) => {
                const category = t.category || 'Other';
                acc[category] = (acc[category] || 0) + t.amount;
                return acc;
              }, {} as Record<string, number>);
            
            const categories = Object.keys(categoryTotals);
            if (categories.length >= 3) {
              const values = Object.values(categoryTotals);
              const avg = values.reduce((a, b) => a + b, 0) / values.length;
              const variance = values.reduce((acc, val) => acc + Math.pow(val - avg, 2), 0) / values.length;
              const stdDev = Math.sqrt(variance);
              const coefficientOfVariation = stdDev / avg;
              
              current = Math.round((1 - coefficientOfVariation) * 100);
              target = 70; // 70% balance score
              shouldEarn = current >= target;
            }
            break;

          default:
            return achievement;
        }

        const updatedAchievement = {
          ...achievement,
          criteria: { ...achievement.criteria, current, target },
          earned: shouldEarn,
          earnedDate: shouldEarn && !achievement.earned ? new Date() : (achievement.earnedDate || null),
        };

        // Trigger celebration if newly earned
        if (shouldEarn && !achievement.earned && onAchievementEarned) {
          setTimeout(() => onAchievementEarned(updatedAchievement), 100);
        }

        return updatedAchievement;
      });

      const newState = { ...prevState, achievements: updatedAchievements };
      saveGamificationData(newState);
      return newState;
    });
  }, [onAchievementEarned, saveGamificationData]);

  // Update streaks based on transaction dates
  const updateStreaks = useCallback((transactions: Transaction[]) => {
    const transactionDates = transactions.map(t => new Date(t.date));
    
    const dailyStreak = calculateStreak(transactionDates, 'daily');
    const weeklyStreak = calculateStreak(transactionDates, 'weekly');
    const monthlyStreak = calculateStreak(transactionDates, 'monthly');

    setGamificationState(prevState => {
      const newStreaks = {
        daily: { ...prevState.streaks.daily, ...dailyStreak },
        weekly: { ...prevState.streaks.weekly, ...weeklyStreak },
        monthly: { ...prevState.streaks.monthly, ...monthlyStreak },
      };

      // Check for streak milestones
      Object.values(newStreaks).forEach(streak => {
        const prevStreak = prevState.streaks[streak.type];
        if (streak.current > prevStreak.current && streak.current % 7 === 0 && onStreakMilestone) {
          setTimeout(() => onStreakMilestone(streak), 100);
        }
      });

      const newState = { ...prevState, streaks: newStreaks };
      saveGamificationData(newState);
      return newState;
    });
  }, [onStreakMilestone, saveGamificationData]);

  // Celebrate achievement
  const celebrateAchievement = useCallback((achievementId: string) => {
    const achievement = gamificationState.achievements.find(a => a.id === achievementId);
    if (achievement && achievement.earned) {
      toast.success(`🎉 Achievement Unlocked: ${achievement.title}!`, {
        duration: 4000,
        style: {
          background: '#10b981',
          color: 'white',
        },
      });
    }
  }, [gamificationState.achievements]);

  const value: GamificationContextType = {
    ...gamificationState,
    updateAchievements,
    updateStreaks,
    celebrateAchievement,
    onAchievementEarned,
    onStreakMilestone,
    loading,
  };

  return (
    <GamificationContext.Provider value={value}>
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = (): GamificationContextType => {
  const context = useContext(GamificationContext);
  if (context === undefined) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
};

// Hook to set up achievement celebration callbacks
export const useAchievementCallbacks = (
  onAchievementEarned?: (achievement: Achievement) => void,
  onStreakMilestone?: (streak: StreakData) => void
) => {
  const context = useContext(GamificationContext);
  
  useEffect(() => {
    if (context) {
      // This is a simplified approach - in a real implementation you'd want a more robust callback system
      (context as any).setOnAchievementEarned?.(onAchievementEarned);
      (context as any).setOnStreakMilestone?.(onStreakMilestone);
    }
  }, [context, onAchievementEarned, onStreakMilestone]);
};