import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AchievementBadge, AchievementIcons } from '../gamification/AchievementBadge';

describe('AchievementBadge', () => {
  it('renders achievement title', () => {
    render(
      <AchievementBadge 
        title="First Transaction" 
        description="Complete your first transaction"
      />
    );
    
    // Title should be visible on hover, but let's check it exists
    expect(screen.getByText('First Transaction')).toBeInTheDocument();
  });
  
  it('shows earned state correctly', () => {
    const earnedDate = new Date('2024-01-15');
    render(
      <AchievementBadge 
        title="Savings Master"
        earned={true}
        earnedDate={earnedDate}
        rarity="epic"
      />
    );
    
    // Check if the badge appears earned (not grayed out)
    const badge = screen.getByRole('button');
    expect(badge).not.toHaveClass('opacity-40', 'grayscale');
  });
  
  it('shows unearned state correctly', () => {
    const { container } = render(
      <AchievementBadge 
        title="Budget Master"
        earned={false}
      />
    );
    
    const badgeInner = container.querySelector('.relative.rounded-full');
    expect(badgeInner).toHaveClass('opacity-40', 'grayscale');
  });
  
  it('handles click events', () => {
    const handleClick = vi.fn();
    render(
      <AchievementBadge 
        title="Test Achievement"
        onClick={handleClick}
      />
    );
    
    const badge = screen.getByRole('button');
    fireEvent.click(badge);
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
  
  it('renders different sizes correctly', () => {
    const { container } = render(
      <AchievementBadge 
        title="Test"
        size="lg"
      />
    );
    
    const badge = container.querySelector('.w-24');
    expect(badge).toBeInTheDocument();
  });
  
  it('displays rarity indicator for non-common achievements', () => {
    const { container } = render(
      <AchievementBadge 
        title="Rare Achievement"
        earned={true}
        rarity="rare"
      />
    );
    
    // Check for rarity indicator dot
    const rarityIndicator = container.querySelector('.absolute.-top-1.-right-1');
    expect(rarityIndicator).toBeInTheDocument();
  });
  
  it('renders with custom icon', () => {
    render(
      <AchievementBadge 
        title="Custom Icon"
        icon={<AchievementIcons.FirstTransaction />}
      />
    );
    
    // Icon should be rendered
    const iconContainer = screen.getByRole('button').querySelector('svg');
    expect(iconContainer).toBeInTheDocument();
  });
});