import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StreakCounter, calculateStreak } from '../gamification/StreakCounter';

describe('StreakCounter', () => {
  it('renders current streak correctly', () => {
    render(
      <StreakCounter 
        currentStreak={5}
        longestStreak={10}
        streakType="daily"
        animated={false}
      />
    );
    
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('Day Streak')).toBeInTheDocument();
  });
  
  it('shows progress towards target', () => {
    render(
      <StreakCounter 
        currentStreak={7}
        longestStreak={15}
        streakType="daily"
        targetDays={30}
        showProgress={true}
      />
    );
    
    expect(screen.getByText('7 / 30 days')).toBeInTheDocument();
  });
  
  it('displays longest streak when current is lower', () => {
    render(
      <StreakCounter 
        currentStreak={3}
        longestStreak={12}
        streakType="daily"
      />
    );
    
    expect(screen.getByText('Best: 12 days')).toBeInTheDocument();
  });
  
  it('shows different streak types correctly', () => {
    const { rerender } = render(
      <StreakCounter 
        currentStreak={2}
        longestStreak={5}
        streakType="weekly"
      />
    );
    
    expect(screen.getByText('Week Streak')).toBeInTheDocument();
    
    rerender(
      <StreakCounter 
        currentStreak={1}
        longestStreak={3}
        streakType="monthly"
      />
    );
    
    expect(screen.getByText('Month Streak')).toBeInTheDocument();
  });
  
  it('shows appropriate message for streak status', () => {
    const { rerender } = render(
      <StreakCounter 
        currentStreak={0}
        longestStreak={0}
        streakType="daily"
      />
    );
    
    expect(screen.getByText('Start your streak!')).toBeInTheDocument();
    
    rerender(
      <StreakCounter 
        currentStreak={1}
        longestStreak={1}
        streakType="daily"
      />
    );
    
    expect(screen.getByText('First dai!')).toBeInTheDocument();
  });
});

describe('calculateStreak', () => {
  it('calculates daily streak correctly', () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(today.getDate() - 2);
    
    const activityDates = [today, yesterday, twoDaysAgo];
    const result = calculateStreak(activityDates, 'daily');
    
    expect(result.currentStreak).toBe(1); // Only today counts as current streak
    expect(result.longestStreak).toBe(3);
    expect(result.lastActivityDate).toEqual(today);
  });
  
  it('handles empty activity dates', () => {
    const result = calculateStreak([], 'daily');
    
    expect(result.currentStreak).toBe(0);
    expect(result.longestStreak).toBe(0);
    expect(result.lastActivityDate).toBeUndefined();
  });
  
  it('calculates broken streaks correctly', () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const threeDaysAgo = new Date(today);
    threeDaysAgo.setDate(today.getDate() - 3);
    const fourDaysAgo = new Date(today);
    fourDaysAgo.setDate(today.getDate() - 4);
    
    // Gap between yesterday and three days ago breaks the streak
    const activityDates = [today, yesterday, threeDaysAgo, fourDaysAgo];
    const result = calculateStreak(activityDates, 'daily');
    
    expect(result.currentStreak).toBe(2); // today and yesterday
    expect(result.longestStreak).toBe(2);
  });
});