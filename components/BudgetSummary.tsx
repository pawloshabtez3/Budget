
import React, { useState, useEffect, memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, Trophy, Target } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useGamification } from '../context/GamificationContext';
import { LightBulbIcon, SparklesIcon } from './icons';
import { StatCard } from './StatCard';
import { useResponsive } from '../hooks/useResponsive';
import { 
  ProgressRing, 
  AchievementBadge, 
  StreakCounter, 
  AchievementIcons,
  GoalAchievedCelebration,
  StreakMilestoneCelebration,
  FirstTransactionCelebration,
  SavingsTargetCelebration,
  Achievement,
  StreakData
} from './gamification';

const AdviceRenderer = memo(({ advice }: { advice: string }): React.ReactElement => {
    const renderLine = (line: string, index: number) => {
        // Handle bold text (e.g., **some text**)
        const parts = line.split(/(\*\*.*?\*\*)/g);
        return (
            <React.Fragment key={index}>
                {parts.map((part, i) =>
                    part.startsWith('**') && part.endsWith('**') ? (
                        <strong key={i}>{part.slice(2, -2)}</strong>
                    ) : (
                        part
                    )
                )}
            </React.Fragment>
        );
    };

    return (
        <div className="space-y-2">
            {advice.split('\n').map((line, index) => {
                if (line.trim() === '') return null; // Ignore empty lines

                // Handle bullet points (e.g., "* some text")
                const bulletMatch = line.match(/^\s*\*\s+(.*)/);
                if (bulletMatch) {
                    const content = bulletMatch[1];
                    return (
                        <div key={index} className="flex items-start">
                            <span className="mr-2 mt-1 text-indigo-500">•</span>
                            <p>{renderLine(content, index)}</p>
                        </div>
                    );
                }

                return <p key={index}>{renderLine(line, index)}</p>;
            })}
        </div>
    );
});


const TypingAnimation = memo(({ text }: { text: string }): React.ReactElement => {
    const [displayedText, setDisplayedText] = React.useState('');
    const [currentIndex, setCurrentIndex] = React.useState(0);

    React.useEffect(() => {
        if (currentIndex < text.length) {
            const timeout = setTimeout(() => {
                setDisplayedText(prev => prev + text[currentIndex]);
                setCurrentIndex(prev => prev + 1);
            }, 20);
            return () => clearTimeout(timeout);
        }
    }, [currentIndex, text]);

    React.useEffect(() => {
        setDisplayedText('');
        setCurrentIndex(0);
    }, [text]);

    return (
        <span>
            {displayedText}
            {currentIndex < text.length && (
                <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="inline-block w-0.5 h-4 bg-indigo-500 ml-1"
                />
            )}
        </span>
    );
});

const LoadingDots = (): React.ReactElement => (
    <div className="flex items-center space-x-1">
        {[0, 1, 2].map((i) => (
            <motion.div
                key={i}
                className="w-2 h-2 bg-indigo-500 rounded-full"
                animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    delay: i * 0.2,
                }}
            />
        ))}
    </div>
);

const AdviceSection = (): React.ReactElement => {
    const { aiAdvice, isGeneratingAdvice, fetchAIAdvice } = useFinance();
    const [isExpanded, setIsExpanded] = React.useState(false);
    const [showTyping, setShowTyping] = React.useState(false);

    React.useEffect(() => {
        if (aiAdvice && !isGeneratingAdvice) {
            setShowTyping(true);
            setIsExpanded(true);
        }
    }, [aiAdvice, isGeneratingAdvice]);

    const handleGetAdvice = () => {
        setShowTyping(false);
        setIsExpanded(false);
        fetchAIAdvice();
    };

    return (
        <motion.div 
            className="mt-6 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            data-testid="ai-advice-section"
        >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <motion.div 
                    className="flex items-center"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5, duration: 0.4 }}
                >
                    <div className="p-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl shadow-md mr-3">
                        <LightBulbIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white">
                            AI Financial Advisor
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            Personalized budgeting insights
                        </p>
                    </div>
                </motion.div>

                <motion.button
                    onClick={handleGetAdvice}
                    disabled={isGeneratingAdvice}
                    className="flex items-center justify-center px-4 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-lg hover:shadow-xl hover:from-indigo-700 hover:to-purple-700 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6, duration: 0.4 }}
                >
                    <SparklesIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                    {isGeneratingAdvice ? 'Analyzing...' : 'Get Smart Advice'}
                </motion.button>
            </div>

            {/* Loading State */}
            {isGeneratingAdvice && (
                <motion.div 
                    className="flex flex-col items-center justify-center py-12 space-y-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <LoadingDots />
                    <div className="text-center">
                        <p className="text-slate-600 dark:text-slate-300 font-medium">
                            Analyzing your financial data...
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            This may take a few moments
                        </p>
                    </div>
                </motion.div>
            )}

            {/* AI Response */}
            {aiAdvice && !isGeneratingAdvice && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="space-y-4"
                >
                    {/* Conversation Bubble */}
                    <div className="relative">
                        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-700 dark:to-slate-600 p-6 rounded-2xl border border-indigo-100 dark:border-slate-600">
                            {/* AI Avatar */}
                            <div className="flex items-start space-x-4">
                                <div className="flex-shrink-0">
                                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                                        <SparklesIcon className="w-5 h-5 text-white" />
                                    </div>
                                </div>
                                
                                {/* Message Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center space-x-2 mb-3">
                                        <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                                            AI Financial Advisor
                                        </span>
                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                            Just now
                                        </span>
                                    </div>
                                    
                                    <div className="prose prose-sm prose-slate dark:prose-invert max-w-none text-slate-700 dark:text-slate-200">
                                        {showTyping ? (
                                            <TypingAnimation text={aiAdvice} />
                                        ) : (
                                            <AdviceRenderer advice={aiAdvice} />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Speech bubble tail */}
                        <div className="absolute left-12 -bottom-2 w-4 h-4 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-700 dark:to-slate-600 border-l border-b border-indigo-100 dark:border-slate-600 transform rotate-45"></div>
                    </div>

                    {/* Action Buttons */}
                    <motion.div 
                        className="flex flex-wrap gap-3 pt-4"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8, duration: 0.4 }}
                    >
                        <button className="flex items-center px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-100 hover:bg-indigo-200 dark:text-indigo-300 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg transition-colors duration-200">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                            Save Advice
                        </button>
                        
                        <button className="flex items-center px-4 py-2 text-sm font-medium text-emerald-700 bg-emerald-100 hover:bg-emerald-200 dark:text-emerald-300 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg transition-colors duration-200">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Mark as Helpful
                        </button>
                        
                        <button className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg transition-colors duration-200">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                            </svg>
                            Share
                        </button>
                    </motion.div>
                </motion.div>
            )}

            {/* Empty State */}
            {!aiAdvice && !isGeneratingAdvice && (
                <motion.div 
                    className="text-center py-12"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                >
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-slate-700 dark:to-slate-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <SparklesIcon className="w-8 h-8 text-indigo-500 dark:text-indigo-400" />
                    </div>
                    <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">
                        Ready to optimize your budget?
                    </h4>
                    <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                        Get personalized financial advice based on your spending patterns and goals. 
                        Click "Get Smart Advice" to start.
                    </p>
                </motion.div>
            )}
        </motion.div>
    );
};

// Gamification Section Component
const GamificationSection = memo((): React.ReactElement => {
  const { achievements, streaks } = useGamification();
  const [showAchievements, setShowAchievements] = useState(false);
  
  // Memoize expensive calculations
  const recentAchievements = useMemo(() => 
    achievements.filter(a => 
      a.earned && a.earnedDate && 
      (new Date().getTime() - new Date(a.earnedDate).getTime()) < 7 * 24 * 60 * 60 * 1000
    ), [achievements]
  );
  
  const nextAchievements = useMemo(() => 
    achievements
      .filter(a => !a.earned)
      .sort((a, b) => {
        const aProgress = a.criteria.current / a.criteria.target;
        const bProgress = b.criteria.current / b.criteria.target;
        return bProgress - aProgress; // Sort by progress descending
      })
      .slice(0, 3), [achievements]
  );

  return (
    <motion.div 
      className="mt-6 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
      data-testid="gamification-section"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <motion.div 
          className="flex items-center"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 0.4 }}
        >
          <div className="p-2 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl shadow-md mr-3">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">
              Your Progress
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Achievements and streaks
            </p>
          </div>
        </motion.div>

        <motion.button
          onClick={() => setShowAchievements(!showAchievements)}
          className="flex items-center px-4 py-2 text-sm font-semibold text-purple-700 bg-purple-100 hover:bg-purple-200 dark:text-purple-300 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl transition-all duration-200"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8, duration: 0.4 }}
        >
          <Trophy className="w-4 h-4 mr-2" />
          {showAchievements ? 'Hide' : 'View All'}
        </motion.button>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Daily Streak */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.4 }}
        >
          <StreakCounter
            currentStreak={streaks.daily.current}
            longestStreak={streaks.daily.longest}
            streakType="daily"
            lastActivityDate={streaks.daily.lastActivity}
            targetDays={streaks.daily.target}
            size="sm"
            className="h-full"
          />
        </motion.div>

        {/* Savings Progress */}
        <motion.div
          className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-slate-700 dark:to-slate-600 rounded-xl border border-emerald-100 dark:border-slate-600"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.4 }}
        >
          <ProgressRing
            progress={Math.min(100, Math.max(0, (achievements.find(a => a.id === 'savings_goal_100')?.criteria.current || 0)))}
            size="sm"
            color="success"
            showLabel={true}
            label="Savings Goal"
            animated={true}
          />
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 text-center">
            ${achievements.find(a => a.id === 'savings_goal_100')?.criteria.current || 0} / $100
          </p>
        </motion.div>

        {/* Transaction Progress */}
        <motion.div
          className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-700 dark:to-slate-600 rounded-xl border border-blue-100 dark:border-slate-600"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.4 }}
        >
          <ProgressRing
            progress={Math.min(100, (achievements.find(a => a.id === 'transaction_100')?.criteria.current || 0))}
            size="sm"
            color="primary"
            showLabel={true}
            label="Transactions"
            animated={true}
          />
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 text-center">
            {achievements.find(a => a.id === 'transaction_100')?.criteria.current || 0} / 100
          </p>
        </motion.div>
      </div>

      {/* Recent Achievements */}
      {recentAchievements.length > 0 && (
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.4 }}
        >
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center">
            <SparklesIcon className="w-4 h-4 mr-2 text-yellow-500" />
            Recent Achievements
          </h4>
          <div className="flex flex-wrap gap-3">
            {recentAchievements.map((achievement) => (
              <AchievementBadge
                key={achievement.id}
                title={achievement.title}
                description={achievement.description}
                icon={<AchievementIcons.FirstTransaction />}
                earned={achievement.earned}
                earnedDate={achievement.earnedDate}
                rarity={achievement.rarity}
                size="sm"
                showAnimation={true}
              />
            ))}
          </div>
        </motion.div>
      )}

      {/* Next Achievements */}
      {nextAchievements.length > 0 && (
        <motion.div
          className="mb-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.4 }}
        >
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center">
            <Target className="w-4 h-4 mr-2 text-indigo-500" />
            Next Goals
          </h4>
          <div className="space-y-3">
            {nextAchievements.map((achievement) => {
              const progress = (achievement.criteria.current / achievement.criteria.target) * 100;
              return (
                <div
                  key={achievement.id}
                  className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <AchievementBadge
                      title={achievement.title}
                      description={achievement.description}
                      icon={<AchievementIcons.FirstTransaction />}
                      earned={false}
                      rarity={achievement.rarity}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {achievement.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {achievement.criteria.current} / {achievement.criteria.target}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 h-2 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, progress)}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {Math.round(progress)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* All Achievements (Expandable) */}
      {showAchievements && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="border-t border-slate-200 dark:border-slate-700 pt-4"
        >
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
            All Achievements
          </h4>
          <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {achievements.map((achievement) => (
              <AchievementBadge
                key={achievement.id}
                title={achievement.title}
                description={achievement.description}
                icon={<AchievementIcons.FirstTransaction />}
                earned={achievement.earned}
                earnedDate={achievement.earnedDate}
                rarity={achievement.rarity}
                size="sm"
              />
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
});

export const BudgetSummary = memo((): React.ReactElement => {
  const { totalIncome, totalExpenses, balance, transactions } = useFinance();
  const { updateAchievements, updateStreaks } = useGamification();
  const [showCelebration, setShowCelebration] = useState<{
    type: 'achievement' | 'streak' | 'savings' | 'first';
    show: boolean;
  }>({ type: 'achievement', show: false });

  // Update gamification data when financial data changes
  useEffect(() => {
    updateAchievements(transactions, totalIncome, totalExpenses, balance);
    updateStreaks(transactions);
  }, [transactions, totalIncome, totalExpenses, balance, updateAchievements, updateStreaks]);

  // Set up celebration callbacks
  useEffect(() => {
    const handleAchievementEarned = (achievement: Achievement) => {
      if (achievement.id === 'first_transaction') {
        setShowCelebration({ type: 'first', show: true });
      } else if (achievement.id.includes('savings')) {
        setShowCelebration({ type: 'savings', show: true });
      } else {
        setShowCelebration({ type: 'achievement', show: true });
      }
    };

    const handleStreakMilestone = (streak: StreakData) => {
      setShowCelebration({ type: 'streak', show: true });
    };

    // Note: In a real implementation, you'd set these callbacks through the context
    // This is a simplified version for demonstration
  }, []);

  // Memoize trend calculations
  const trends = useMemo(() => ({
    income: { value: 12.5, label: 'vs last month', isPositive: true },
    expense: { value: -8.2, label: 'vs last month', isPositive: true },
    balance: { value: balance >= 0 ? 15.3 : -5.7, label: 'vs last month', isPositive: balance >= 0 }
  }), [balance]);

  return (
    <div className="w-full">
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, staggerChildren: 0.1 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <StatCard 
            title="Total Income" 
            value={totalIncome}
            isCurrency={true}
            subtitle="Monthly earnings"
            icon={TrendingUp}
            variant="success"
            gradient={false}
            trend={trends.income}
            animated={true}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <StatCard 
            title="Total Expenses" 
            value={totalExpenses}
            isCurrency={true}
            subtitle="Monthly spending"
            icon={Wallet}
            variant="error"
            gradient={false}
            trend={trends.expense}
            animated={true}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <StatCard 
            title="Current Balance" 
            value={balance}
            isCurrency={true}
            subtitle={balance >= 0 ? "Available funds" : "Deficit amount"}
            icon={balance >= 0 ? PiggyBank : TrendingDown}
            variant={balance >= 0 ? "info" : "error"}
            gradient={false}
            trend={trends.balance}
            animated={true}
          />
        </motion.div>
      </motion.div>
      
      {/* Gamification Section */}
      <GamificationSection />
      
      {/* AI Advice Section */}
      <AdviceSection />
      
      {/* Celebration Animations */}
      <GoalAchievedCelebration 
        show={showCelebration.type === 'achievement' && showCelebration.show}
        onComplete={() => setShowCelebration({ type: 'achievement', show: false })}
      />
      <StreakMilestoneCelebration 
        show={showCelebration.type === 'streak' && showCelebration.show}
        onComplete={() => setShowCelebration({ type: 'streak', show: false })}
      />
      <SavingsTargetCelebration 
        show={showCelebration.type === 'savings' && showCelebration.show}
        onComplete={() => setShowCelebration({ type: 'savings', show: false })}
      />
      <FirstTransactionCelebration 
        show={showCelebration.type === 'first' && showCelebration.show}
        onComplete={() => setShowCelebration({ type: 'first', show: false })}
      />
    </div>
  );
});
