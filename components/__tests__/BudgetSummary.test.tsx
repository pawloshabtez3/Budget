import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BudgetSummary } from '../BudgetSummary';
import { useFinance } from '../../context/FinanceContext';
import { useGamification } from '../../context/GamificationContext';
import { useResponsive } from '../../hooks/useResponsive';

// Mock the contexts and hooks
vi.mock('../../context/FinanceContext');
vi.mock('../../context/GamificationContext');
vi.mock('../../hooks/useResponsive');

const mockUseFinance = vi.mocked(useFinance);
const mockUseGamification = vi.mocked(useGamification);
const mockUseResponsive = vi.mocked(useResponsive);

describe('BudgetSummary Component', () => {
  const mockFinanceData = {
    totalIncome: 5000,
    totalExpenses: 3000,
    balance: 2000,
    transactions: [],
    aiAdvice: '',
    isGeneratingAdvice: false,
    fetchAIAdvice: vi.fn(),
    loading: false,
    addTransaction: vi.fn(),
    deleteTransaction: vi.fn(),
    updateTransaction: vi.fn(),
  };

  const mockGamificationData = {
    achievements: [
      {
        id: 'first_transaction',
        title: 'First Transaction',
        description: 'Added your first transaction',
        earned: true,
        earnedDate: new Date().toISOString(),
        rarity: 'common' as const,
        criteria: { current: 1, target: 1 }
      }
    ],
    streaks: {
      daily: {
        current: 5,
        longest: 10,
        lastActivity: new Date().toISOString(),
        target: 7
      }
    },
    updateAchievements: vi.fn(),
    updateStreaks: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockUseFinance.mockReturnValue(mockFinanceData);
    mockUseGamification.mockReturnValue(mockGamificationData);
    mockUseResponsive.mockReturnValue({
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      screenSize: 'desktop'
    });
  });

  it('renders budget summary cards correctly', () => {
    render(<BudgetSummary />);

    expect(screen.getByText('Total Income')).toBeInTheDocument();
    expect(screen.getByText('Total Expenses')).toBeInTheDocument();
    expect(screen.getByText('Current Balance')).toBeInTheDocument();
  });

  it('displays correct financial values', () => {
    render(<BudgetSummary />);

    // Check if the values are displayed (formatted as currency)
    expect(screen.getByText(/\$5,000/)).toBeInTheDocument();
    expect(screen.getByText(/\$3,000/)).toBeInTheDocument();
    expect(screen.getByText(/\$2,000/)).toBeInTheDocument();
  });

  it('shows AI advice section', () => {
    render(<BudgetSummary />);

    expect(screen.getByText('AI Financial Advisor')).toBeInTheDocument();
    expect(screen.getByText('Get Smart Advice')).toBeInTheDocument();
  });

  it('handles AI advice generation', async () => {
    const user = userEvent.setup();
    render(<BudgetSummary />);

    const adviceButton = screen.getByText('Get Smart Advice');
    await user.click(adviceButton);

    expect(mockFinanceData.fetchAIAdvice).toHaveBeenCalledTimes(1);
  });

  it('shows loading state when generating AI advice', () => {
    mockUseFinance.mockReturnValue({
      ...mockFinanceData,
      isGeneratingAdvice: true
    });

    render(<BudgetSummary />);

    expect(screen.getByText('Analyzing...')).toBeInTheDocument();
    expect(screen.getByText('Analyzing your financial data...')).toBeInTheDocument();
  });

  it('displays AI advice when available', () => {
    mockUseFinance.mockReturnValue({
      ...mockFinanceData,
      aiAdvice: 'Consider reducing your entertainment expenses to save more money.'
    });

    render(<BudgetSummary />);

    expect(screen.getByText(/Consider reducing your entertainment expenses/)).toBeInTheDocument();
  });

  it('shows gamification section', () => {
    render(<BudgetSummary />);

    expect(screen.getByText('Your Progress')).toBeInTheDocument();
    expect(screen.getByText('Achievements and streaks')).toBeInTheDocument();
  });

  it('displays achievements correctly', () => {
    render(<BudgetSummary />);

    expect(screen.getByText('Recent Achievements')).toBeInTheDocument();
    expect(screen.getByText('First Transaction')).toBeInTheDocument();
  });

  it('shows streak information', () => {
    render(<BudgetSummary />);

    // Check for streak counter elements
    expect(screen.getByText(/5/)).toBeInTheDocument(); // Current streak
  });

  it('handles negative balance correctly', () => {
    mockUseFinance.mockReturnValue({
      ...mockFinanceData,
      balance: -500,
      totalExpenses: 5500
    });

    render(<BudgetSummary />);

    expect(screen.getByText('Deficit amount')).toBeInTheDocument();
  });

  it('updates gamification data when financial data changes', () => {
    render(<BudgetSummary />);

    expect(mockGamificationData.updateAchievements).toHaveBeenCalledWith(
      mockFinanceData.transactions,
      mockFinanceData.totalIncome,
      mockFinanceData.totalExpenses,
      mockFinanceData.balance
    );
    expect(mockGamificationData.updateStreaks).toHaveBeenCalledWith(
      mockFinanceData.transactions
    );
  });

  it('renders correctly on mobile', () => {
    mockUseResponsive.mockReturnValue({
      isMobile: true,
      isTablet: false,
      isDesktop: false,
      screenSize: 'mobile'
    });

    render(<BudgetSummary />);

    // Component should still render all main elements
    expect(screen.getByText('Total Income')).toBeInTheDocument();
    expect(screen.getByText('AI Financial Advisor')).toBeInTheDocument();
    expect(screen.getByText('Your Progress')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<BudgetSummary />);

    // Check for test IDs that would be used for accessibility
    expect(screen.getByTestId('ai-advice-section')).toBeInTheDocument();
    expect(screen.getByTestId('gamification-section')).toBeInTheDocument();
  });

  it('handles empty state correctly', () => {
    mockUseFinance.mockReturnValue({
      ...mockFinanceData,
      totalIncome: 0,
      totalExpenses: 0,
      balance: 0,
      transactions: []
    });

    render(<BudgetSummary />);

    expect(screen.getByText(/\$0/)).toBeInTheDocument();
  });
});