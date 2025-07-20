// Gamification Components
export { ProgressRing } from './ProgressRing';
export { AchievementBadge, AchievementIcons } from './AchievementBadge';
export { StreakCounter, calculateStreak } from './StreakCounter';
export { 
  CelebrationAnimation,
  GoalAchievedCelebration,
  StreakMilestoneCelebration,
  SavingsTargetCelebration,
  FirstTransactionCelebration,
} from './CelebrationAnimation';

// Types for gamification system
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  earned: boolean;
  earnedDate?: Date;
  criteria: {
    type: 'transaction_count' | 'savings_goal' | 'streak' | 'budget_adherence' | 'category_balance';
    target: number;
    current: number;
  };
}

export interface StreakData {
  type: 'daily' | 'weekly' | 'monthly';
  current: number;
  longest: number;
  lastActivity?: Date;
  target?: number;
}

export interface GamificationState {
  achievements: Achievement[];
  streaks: {
    daily: StreakData;
    weekly: StreakData;
    monthly: StreakData;
  };
  level: number;
  experience: number;
  experienceToNext: number;
  totalPoints: number;
}

// Achievement definitions
export const ACHIEVEMENT_DEFINITIONS: Omit<Achievement, 'earned' | 'earnedDate' | 'criteria'>[] = [
  {
    id: 'first_transaction',
    title: 'Getting Started',
    description: 'Record your first transaction',
    icon: 'FirstTransaction',
    rarity: 'common',
  },
  {
    id: 'week_streak',
    title: 'Week Warrior',
    description: 'Log transactions for 7 days straight',
    icon: 'Streak',
    rarity: 'rare',
  },
  {
    id: 'month_streak',
    title: 'Monthly Master',
    description: 'Log transactions for 30 days straight',
    icon: 'Streak',
    rarity: 'epic',
  },
  {
    id: 'savings_goal_100',
    title: 'Century Saver',
    description: 'Save $100 in a single month',
    icon: 'SavingsGoal',
    rarity: 'rare',
  },
  {
    id: 'savings_goal_500',
    title: 'Savings Champion',
    description: 'Save $500 in a single month',
    icon: 'SavingsGoal',
    rarity: 'epic',
  },
  {
    id: 'budget_master',
    title: 'Budget Master',
    description: 'Stay within budget for 3 months straight',
    icon: 'BudgetMaster',
    rarity: 'legendary',
  },
  {
    id: 'category_balance',
    title: 'Balanced Spender',
    description: 'Maintain balanced spending across all categories',
    icon: 'MoneyWise',
    rarity: 'rare',
  },
  {
    id: 'transaction_100',
    title: 'Century Tracker',
    description: 'Record 100 transactions',
    icon: 'FirstTransaction',
    rarity: 'rare',
  },
  {
    id: 'transaction_500',
    title: 'Transaction Master',
    description: 'Record 500 transactions',
    icon: 'FirstTransaction',
    rarity: 'epic',
  },
  {
    id: 'money_wise',
    title: 'Money Wise',
    description: 'Follow AI advice for 10 consecutive recommendations',
    icon: 'MoneyWise',
    rarity: 'legendary',
  },
];