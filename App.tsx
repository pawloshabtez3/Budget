import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FinanceProvider } from './context/FinanceContext';
import { GamificationProvider } from './context/GamificationContext';
import { ThemeProvider } from './context/ThemeContext';
import { BudgetSummary } from './components/BudgetSummary';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { BudgetChart } from './components/LazyCharts';
import { LoginScreen } from './components/LoginScreen';
import { Header } from './components/Header';
import { OnboardingModal } from './components/OnboardingModal';
import { WelcomeBanner } from './components/WelcomeBanner';
import { HelpSystem } from './components/HelpSystem';
import { QuickStartGuide } from './components/QuickStartGuide';
import { OnboardingCompletionReward } from './components/OnboardingCompletionReward';
import { QuickHelp } from './components/ContextualHelp';
import { SkipToMain, SkipToNavigation } from './components/SkipLink';
import { AccessibilitySettings, AccessibilityTrigger } from './components/AccessibilitySettings';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useOnboarding } from './hooks/useOnboarding';
import { useHelpSystem } from './hooks/useHelpSystem';
import { useAccessibility } from './hooks/useAccessibility';
import { HelpCircle } from 'lucide-react';
import { pageTransitions, staggerContainer, staggerItem, fadeIn } from './utils/transitions';
import { ThemeTransition } from './components/ThemeTransition';
import { initPerformanceMonitoring } from './utils/performance';
import { visualConsistency } from './utils/visualConsistency';

const AppContent: React.FC = () => {
    const { user, loading } = useAuth();
    const {
        isOnboardingOpen,
        hasCompletedOnboarding,
        showQuickStart,
        showCompletionReward,
        userPreferences,
        loading: onboardingLoading,
        completeOnboarding,
        closeOnboarding,
        setShowQuickStart
    } = useOnboarding();
    
    const {
        isHelpOpen,
        initialQuery,
        showContextualHelp,
        openHelp,
        closeHelp
    } = useHelpSystem();

    useAccessibility(); // Initialize accessibility features
    const [quickStartCompletedSteps, setQuickStartCompletedSteps] = useState<string[]>([]);
    const [isAccessibilitySettingsOpen, setIsAccessibilitySettingsOpen] = useState(false);

    const handleQuickStartStepComplete = (stepId: string) => {
        if (!quickStartCompletedSteps.includes(stepId)) {
            setQuickStartCompletedSteps(prev => [...prev, stepId]);
        }
    };

    if (loading || onboardingLoading) {
        return (
            <motion.div 
                className="flex items-center justify-center min-h-screen"
                variants={fadeIn}
                initial="initial"
                animate="animate"
                exit="exit"
            >
                <motion.div 
                    className="w-16 h-16 border-4 border-dashed rounded-full border-indigo-500"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
            </motion.div>
        )
    }

    if (!user) {
        return (
            <motion.div
                variants={pageTransitions}
                initial="initial"
                animate="animate"
                exit="exit"
            >
                <LoginScreen />
            </motion.div>
        );
    }

    return (
        <ErrorBoundary>
            <FinanceProvider>
                <GamificationProvider>
                    <div className="min-h-screen text-slate-800 dark:text-slate-200">
                    {/* Skip Links for keyboard navigation */}
                    <SkipToMain />
                    <SkipToNavigation />
                    
                    <Header />
                    
                    {/* Accessibility Settings Trigger */}
                    <div className="fixed top-20 right-4 z-40">
                        <AccessibilityTrigger 
                            onClick={() => setIsAccessibilitySettingsOpen(true)}
                        />
                    </div>
                    
                    {/* Floating Help Button - Mobile optimized */}
                    <AnimatePresence>
                        {hasCompletedOnboarding && showContextualHelp && (
                            <motion.div 
                                className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40"
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ 
                                    type: "spring", 
                                    stiffness: 260, 
                                    damping: 20,
                                    delay: 1 
                                }}
                            >
                                <motion.button
                                    onClick={() => openHelp()}
                                    className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-full shadow-lg touch-manipulation"
                                    title="Get Help"
                                    aria-label="Get Help"
                                    whileHover={{ 
                                        scale: 1.1, 
                                        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" 
                                    }}
                                    whileTap={{ scale: 0.95 }}
                                    animate={{ 
                                        y: [0, -4, 0],
                                        transition: { 
                                            duration: 2, 
                                            repeat: Infinity, 
                                            ease: "easeInOut" 
                                        }
                                    }}
                                >
                                    <motion.div
                                        animate={{ rotate: [0, 10, -10, 0] }}
                                        transition={{ 
                                            duration: 2, 
                                            repeat: Infinity, 
                                            ease: "easeInOut",
                                            delay: 0.5 
                                        }}
                                    >
                                        <HelpCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                                    </motion.div>
                                </motion.button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    
                    <motion.main 
                        id="main-content"
                        role="main"
                        className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 lg:py-8"
                        variants={pageTransitions}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                    >
                        {hasCompletedOnboarding && (
                            <motion.div
                                variants={staggerItem}
                                initial="initial"
                                animate="animate"
                            >
                                <WelcomeBanner />
                            </motion.div>
                        )}
                        
                        {/* Mobile-first responsive layout */}
                        <motion.div 
                            className="space-y-4 sm:space-y-6 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-8"
                            variants={staggerContainer}
                            initial="initial"
                            animate="animate"
                        >
                            {/* Mobile: Transaction Form first for quick access */}
                            <motion.div 
                                className="lg:hidden"
                                variants={staggerItem}
                            >
                                <div className="relative" data-testid="transaction-form">
                                    <TransactionForm />
                                    {/* Contextual help for transaction form */}
                                    {hasCompletedOnboarding && showContextualHelp && (
                                        <div className="absolute top-4 right-4">
                                            <QuickHelp
                                                helpKey="addTransaction"
                                                position="left"
                                                onLearnMore={() => openHelp('adding transactions')}
                                            />
                                        </div>
                                    )}
                                </div>
                            </motion.div>

                            {/* Main Content Column */}
                            <motion.div 
                                className="lg:col-span-2 space-y-4 sm:space-y-6 lg:space-y-8"
                                variants={staggerItem}
                            >
                                <motion.div 
                                    className="relative"
                                    variants={staggerItem}
                                >
                                    <BudgetSummary />
                                    {/* Contextual help for budget summary */}
                                    {hasCompletedOnboarding && showContextualHelp && (
                                        <div className="absolute top-4 right-4 hidden sm:block">
                                            <QuickHelp
                                                helpKey="balance"
                                                position="left"
                                                onLearnMore={() => openHelp('budget and balance')}
                                            />
                                        </div>
                                    )}
                                </motion.div>
                                
                                {/* Mobile: Chart after budget summary */}
                                <motion.div 
                                    className="lg:hidden"
                                    variants={staggerItem}
                                >
                                    <div className="relative" data-testid="budget-chart">
                                        <BudgetChart />
                                        {/* Contextual help for charts */}
                                        {hasCompletedOnboarding && showContextualHelp && (
                                            <div className="absolute top-4 right-4 hidden sm:block">
                                                <QuickHelp
                                                    helpKey="budgetChart"
                                                    position="left"
                                                    onLearnMore={() => openHelp('charts and visualization')}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                                
                                <motion.div variants={staggerItem}>
                                    <TransactionList />
                                </motion.div>
                            </motion.div>
                            
                            {/* Desktop Right Column */}
                            <motion.div 
                                className="hidden lg:block space-y-8"
                                variants={staggerItem}
                            >
                                <motion.div 
                                    className="relative" 
                                    data-testid="transaction-form"
                                    variants={staggerItem}
                                >
                                    <TransactionForm />
                                    {/* Contextual help for transaction form */}
                                    {hasCompletedOnboarding && showContextualHelp && (
                                        <div className="absolute top-4 right-4">
                                            <QuickHelp
                                                helpKey="addTransaction"
                                                position="left"
                                                onLearnMore={() => openHelp('adding transactions')}
                                            />
                                        </div>
                                    )}
                                </motion.div>
                                <motion.div 
                                    className="relative" 
                                    data-testid="budget-chart"
                                    variants={staggerItem}
                                >
                                    <BudgetChart />
                                    {/* Contextual help for charts */}
                                    {hasCompletedOnboarding && showContextualHelp && (
                                        <div className="absolute top-4 right-4">
                                            <QuickHelp
                                                helpKey="budgetChart"
                                                position="left"
                                                onLearnMore={() => openHelp('charts and visualization')}
                                            />
                                        </div>
                                    )}
                                </motion.div>
                            </motion.div>
                        </motion.div>
                    </motion.main>
                    
                    {/* Onboarding Modal */}
                    <OnboardingModal
                        isOpen={isOnboardingOpen}
                        onClose={closeOnboarding}
                        onComplete={completeOnboarding}
                    />
                    
                    {/* Completion Reward */}
                    <OnboardingCompletionReward
                        isOpen={showCompletionReward}
                        onClose={() => {}}
                        userName={userPreferences?.name || user.displayName || 'there'}
                    />
                    
                    {/* Quick Start Guide */}
                    <QuickStartGuide
                        isOpen={showQuickStart}
                        onClose={() => setShowQuickStart(false)}
                        onStepComplete={handleQuickStartStepComplete}
                        completedSteps={quickStartCompletedSteps}
                    />
                    
                    {/* Help System */}
                    <HelpSystem
                        isOpen={isHelpOpen}
                        onClose={closeHelp}
                        initialQuery={initialQuery}
                    />
                    
                    {/* Accessibility Settings */}
                    <AccessibilitySettings
                        isOpen={isAccessibilitySettingsOpen}
                        onClose={() => setIsAccessibilitySettingsOpen(false)}
                    />
                    </div>
                </GamificationProvider>
            </FinanceProvider>
        </ErrorBoundary>
    );
};

const App: React.FC = () => {
  // Initialize performance monitoring
  React.useEffect(() => {
    initPerformanceMonitoring();
    
    // Run visual consistency checks in development
    if (process.env.NODE_ENV === 'development') {
      setTimeout(() => {
        visualConsistency.runAllChecks();
      }, 2000); // Wait for components to render
    }
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <ThemeTransition>
            <Toaster position="top-center" reverseOrder={false} />
            <AppContent />
          </ThemeTransition>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;