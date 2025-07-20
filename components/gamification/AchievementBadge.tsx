import React, { useEffect, useState } from 'react';
import { cn } from '../../utils/styling';
import { colors, animation } from '../../design-tokens';

interface AchievementBadgeProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  earned?: boolean;
  earnedDate?: Date;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  size?: 'sm' | 'md' | 'lg';
  showAnimation?: boolean;
  onClick?: () => void;
  className?: string;
}

const rarityConfig = {
  common: {
    gradient: `linear-gradient(135deg, ${colors.neutral[400]} 0%, ${colors.neutral[500]} 100%)`,
    glow: colors.neutral[400],
    border: colors.neutral[300],
    textColor: colors.neutral[700],
  },
  rare: {
    gradient: `linear-gradient(135deg, ${colors.primary[400]} 0%, ${colors.primary[600]} 100%)`,
    glow: colors.primary[400],
    border: colors.primary[300],
    textColor: colors.primary[700],
  },
  epic: {
    gradient: `linear-gradient(135deg, ${colors.secondary[400]} 0%, ${colors.secondary[600]} 100%)`,
    glow: colors.secondary[400],
    border: colors.secondary[300],
    textColor: colors.secondary[700],
  },
  legendary: {
    gradient: `linear-gradient(135deg, ${colors.warning[400]} 0%, ${colors.warning[600]} 100%)`,
    glow: colors.warning[400],
    border: colors.warning[300],
    textColor: colors.warning[700],
  },
};

const sizeConfig = {
  sm: {
    container: 'w-16 h-16',
    icon: 'w-6 h-6',
    title: 'text-xs',
    description: 'text-xs',
    padding: 'p-2',
  },
  md: {
    container: 'w-20 h-20',
    icon: 'w-8 h-8',
    title: 'text-sm',
    description: 'text-xs',
    padding: 'p-3',
  },
  lg: {
    container: 'w-24 h-24',
    icon: 'w-10 h-10',
    title: 'text-base',
    description: 'text-sm',
    padding: 'p-4',
  },
};

export function AchievementBadge({
  title,
  description,
  icon,
  earned = false,
  earnedDate,
  rarity = 'common',
  size = 'md',
  showAnimation = true,
  onClick,
  className,
}: AchievementBadgeProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showEarnedAnimation, setShowEarnedAnimation] = useState(false);
  
  const rarityStyle = rarityConfig[rarity];
  const sizeStyle = sizeConfig[size];
  
  // Trigger earned animation
  useEffect(() => {
    if (earned && showAnimation) {
      setShowEarnedAnimation(true);
      const timer = setTimeout(() => setShowEarnedAnimation(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [earned, showAnimation]);
  
  const handleClick = () => {
    if (onClick) {
      setIsAnimating(true);
      onClick();
      setTimeout(() => setIsAnimating(false), 300);
    }
  };
  
  const formatEarnedDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  };
  
  return (
    <div
      className={cn(
        'relative group cursor-pointer transition-all duration-300',
        'hover:scale-105 hover:z-10',
        isAnimating && 'scale-95',
        className
      )}
      onClick={handleClick}
      role="button"
      tabIndex={0}
    >
      {/* Main badge container */}
      <div
        className={cn(
          'relative rounded-full border-2 transition-all duration-300',
          'flex items-center justify-center',
          sizeStyle.container,
          sizeStyle.padding,
          earned ? 'opacity-100' : 'opacity-40 grayscale',
          showEarnedAnimation && 'animate-bounce',
          'hover:shadow-lg'
        )}
        style={{
          background: earned ? rarityStyle.gradient : colors.neutral[200],
          borderColor: earned ? rarityStyle.border : colors.neutral[300],
          boxShadow: earned && showEarnedAnimation 
            ? `0 0 20px ${rarityStyle.glow}40` 
            : undefined,
        }}
      >
        {/* Icon */}
        {icon && (
          <div
            className={cn(
              'flex items-center justify-center',
              sizeStyle.icon,
              earned ? 'text-white' : 'text-gray-400'
            )}
          >
            {icon}
          </div>
        )}
        
        {/* Rarity indicator */}
        {earned && rarity !== 'common' && (
          <div
            className="absolute -top-1 -right-1 w-3 h-3 rounded-full border border-white"
            style={{ backgroundColor: rarityStyle.glow }}
          />
        )}
        
        {/* Earned animation overlay */}
        {showEarnedAnimation && (
          <div
            className="absolute inset-0 rounded-full animate-ping"
            style={{
              background: rarityStyle.gradient,
              opacity: 0.6,
            }}
          />
        )}
      </div>
      
      {/* Tooltip/Hover content */}
      <div
        className={cn(
          'absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2',
          'bg-white dark:bg-gray-800 rounded-lg shadow-lg border',
          'px-3 py-2 min-w-max max-w-xs',
          'opacity-0 group-hover:opacity-100 transition-opacity duration-200',
          'pointer-events-none z-20'
        )}
      >
        <div className="text-center">
          <h4 className={cn('font-semibold', sizeStyle.title)}>
            {title}
          </h4>
          {description && (
            <p className={cn('text-gray-600 dark:text-gray-300 mt-1', sizeStyle.description)}>
              {description}
            </p>
          )}
          {earned && earnedDate && (
            <p className="text-xs text-gray-500 mt-1">
              Earned {formatEarnedDate(earnedDate)}
            </p>
          )}
          {!earned && (
            <p className="text-xs text-gray-500 mt-1">
              Not earned yet
            </p>
          )}
        </div>
        
        {/* Tooltip arrow */}
        <div
          className="absolute top-full left-1/2 transform -translate-x-1/2"
          style={{
            width: 0,
            height: 0,
            borderLeft: '6px solid transparent',
            borderRight: '6px solid transparent',
            borderTop: '6px solid white',
          }}
        />
      </div>
    </div>
  );
}

// Achievement icons (you can expand this or use a proper icon library)
export const AchievementIcons = {
  FirstTransaction: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
    </svg>
  ),
  
  SavingsGoal: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
      <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>
    </svg>
  ),
  
  BudgetMaster: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
      <path d="M9 11H7v6h2v-6zm4 0h-2v6h2v-6zm4 0h-2v6h2v-6zm2.5-9H19v2h-1.5v17.5c0 .83-.67 1.5-1.5 1.5h-9c-.83 0-1.5-.67-1.5-1.5V4H4V2h4.5l1-1h5l1 1H19v2h-1.5V4z"/>
    </svg>
  ),
  
  Streak: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
      <path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/>
    </svg>
  ),
  
  MoneyWise: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
  ),
};