import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

interface ThemeTransitionProps {
  children: React.ReactNode;
}

export const ThemeTransition: React.FC<ThemeTransitionProps> = ({ children }) => {
  const { resolvedTheme } = useTheme();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(resolvedTheme);

  useEffect(() => {
    if (resolvedTheme !== currentTheme) {
      setIsTransitioning(true);
      
      // Brief delay to show transition effect
      const timer = setTimeout(() => {
        setCurrentTheme(resolvedTheme);
        setIsTransitioning(false);
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [resolvedTheme, currentTheme]);

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {isTransitioning && (
          <motion.div
            key="theme-overlay"
            className="fixed inset-0 z-50 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {/* Smooth gradient overlay for theme transition */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-slate-900/20 backdrop-blur-sm" />
            
            {/* Animated theme icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                className="w-16 h-16 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 200, 
                  damping: 20 
                }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ 
                    duration: 0.8, 
                    ease: "easeInOut" 
                  }}
                  className="text-white text-2xl"
                >
                  {resolvedTheme === 'dark' ? '🌙' : '☀️'}
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {children}
    </div>
  );
};

// Hook for smooth theme transitions
export const useThemeTransition = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [isTransitioning, setIsTransitioning] = useState(false);

  const switchTheme = (newTheme: 'light' | 'dark' | 'system') => {
    if (newTheme === theme) return;
    
    setIsTransitioning(true);
    
    // Add a brief transition effect
    document.documentElement.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    
    setTimeout(() => {
      setTheme(newTheme);
      setIsTransitioning(false);
      
      // Remove transition after theme change
      setTimeout(() => {
        document.documentElement.style.transition = '';
      }, 300);
    }, 50);
  };

  return {
    theme,
    resolvedTheme,
    switchTheme,
    isTransitioning,
  };
};