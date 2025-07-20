import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BudgetSummary } from '../../BudgetSummary';
import { TransactionList } from '../../TransactionList';
import { TransactionForm } from '../../TransactionForm';
import { useFinance } from '../../../context/FinanceContext';
import { useGamification } from '../../../context/GamificationContext';
import { useResponsive } from '../../../hooks/useResponsive';
import { TransactionType, ExpenseCategory } from '../../../types';

// Mock all dependencies
vi.mock('../../../context/FinanceContext');
vi.mock('../../../context/GamificationContext');
vi.mock('../../../hooks/useResponsive');
vi.mock('../../../hooks/useHaptics');
vi.mock('../../../hooks/useSwipeGestures');

const mockUseFinance = vi.mocked(useFinance);
const mockUseGamification = vi.mocked(useGamification);
const mockUseResponsive = vi.mocked(useResponsive);

describe('User Workflows Integration Tests', () => {
  const mockTransactions = [
    {
      id: '1',
      description: 'Grocery Shopping',
      amount: 150,
      type: TransactionType.EXPENSE,
      category: ExpenseCategory.FOOD,
      date: new Date().toISOString(),
    },
    {
      id: '2',
      description: 'Salary',
      amount: 3000,
      type: TransactionType.INCOME,
      category: null,
      date: new Date().toISOString(),
    }
  ];

  const mockFinanceData = {
    transactions: mockTransactions,
    totalIncome: 3000,
    totalExpenses: 150,
    balance: 2850,
    loading: false,
    aiAdvice: '',
    isGeneratingAdvice: false,
    fetchAIAdvice: vi.fn().mockResolvedValue('Great job managing your budget!'),
    addTransaction: vi.fn().mockResolvedValue(undefined),
    deleteTransaction: vi.fn().mockResolvedValue(undefined),
    updateTransaction: vi.fn().mockResolvedValue(undefined),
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

    vi.stubGlobal('confirm', vi.fn(() => true));
  });

  describe('Budget Overview Workflow', () => {
    it('displays complete budget overview with all components', () => {
      render(<BudgetSummary />);

      // Financial summary should be visible
      expect(screen.getByText('Total Income')).toBeInTheDocument();
      expect(screen.getByText('Total Expenses')).toBeInTheDocument();
      expect(screen.getByText('Current Balance')).toBeInTheDocument();

      // Values should be displayed
      expect(screen.getByText(/\$3,000/)).toBeInTheDocument();
      expect(screen.getByText(/\$150/)).toBeInTheDocument();
      expect(screen.getByText(/\$2,850/)).toBeInTheDocument();

      // AI advice section should be present
      expect(screen.getByText('AI Financial Advisor')).toBeInTheDocument();
      expect(screen.getByText('Get Smart Advice')).toBeInTheDocument();

      // Gamification section should be present
      expect(screen.getByText('Your Progress')).toBeInTheDocument();
      expect(screen.getByText('First Transaction')).toBeInTheDocument();
    });

    it('handles AI advice generation workflow', async () => {
      const user = userEvent.setup();
      render(<BudgetSummary />);

      // Click AI advice button
      const adviceButton = screen.getByText('Get Smart Advice');
      await user.click(adviceButton);

      // Should call the AI service
      expect(mockFinanceData.fetchAIAdvice).toHaveBeenCalledTimes(1);
    });

    it('shows loading state during AI advice generation', () => {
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
        aiAdvice: 'Consider setting aside 20% of your income for savings.'
      });

      render(<BudgetSummary />);

      expect(screen.getByText(/Consider setting aside 20% of your income/)).toBeInTheDocument();
    });
  });

  describe('Transaction Management Workflow', () => {
    it('displays transaction list with filtering capabilities', async () => {
      const user = userEvent.setup();
      render(<TransactionList />);

      // Should show all transactions initially
      expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
      expect(screen.getByText('Salary')).toBeInTheDocument();

      // Test search functionality
      const searchInput = screen.getByPlaceholderText('Search transactions...');
      await user.type(searchInput, 'Grocery');

      expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
      expect(screen.queryByText('Salary')).not.toBeInTheDocument();
    });

    it('handles transaction deletion workflow', async () => {
      const user = userEvent.setup();
      render(<TransactionList />);

      // Find and click delete button
      const deleteButtons = screen.getAllByLabelText(/delete transaction/i);
      await user.click(deleteButtons[0]);

      // Should call delete function
      expect(mockFinanceData.deleteTransaction).toHaveBeenCalledWith('1');
    });

    it('handles category filtering workflow', async () => {
      const user = userEvent.setup();
      render(<TransactionList />);

      // Open filters
      const filterButton = screen.getByRole('button', { name: /filter/i });
      await user.click(filterButton);

      // Select Food category
      const foodFilter = screen.getByText('FOOD');
      await user.click(foodFilter);

      // Should show only food transactions
      expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
      expect(screen.queryByText('Salary')).not.toBeInTheDocument();
    });
  });

  describe('Mobile Responsive Workflow', () => {
    beforeEach(() => {
      mockUseResponsive.mockReturnValue({
        isMobile: true,
        isTablet: false,
        isDesktop: false,
        screenSize: 'mobile'
      });
    });

    it('adapts budget summary for mobile', () => {
      render(<BudgetSummary />);

      // All main components should still be present
      expect(screen.getByText('Total Income')).toBeInTheDocument();
      expect(screen.getByText('AI Financial Advisor')).toBeInTheDocument();
      expect(screen.getByText('Your Progress')).toBeInTheDocument();
    });

    it('adapts transaction list for mobile', () => {
      render(<TransactionList />);

      // Should show mobile-optimized button text
      expect(screen.getByText('Group')).toBeInTheDocument();
      
      // Transactions should still be visible
      expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
      expect(screen.getByText('Salary')).toBeInTheDocument();
    });
  });

  describe('Error Handling Workflow', () => {
    it('handles API errors gracefully', async () => {
      const user = userEvent.setup();
      
      // Mock API error
      mockUseFinance.mockReturnValue({
        ...mockFinanceData,
        fetchAIAdvice: vi.fn().mockRejectedValue(new Error('API Error'))
      });

      render(<BudgetSummary />);

      const adviceButton = screen.getByText('Get Smart Advice');
      await user.click(adviceButton);

      // Should handle error gracefully (component should still render)
      expect(screen.getByText('AI Financial Advisor')).toBeInTheDocument();
    });

    it('handles empty data states', () => {
      mockUseFinance.mockReturnValue({
        ...mockFinanceData,
        transactions: [],
        totalIncome: 0,
        totalExpenses: 0,
        balance: 0
      });

      render(<TransactionList />);

      expect(screen.getByText('No transactions yet. Add one to get started!')).toBeInTheDocument();
    });
  });

  describe('Accessibility Workflow', () => {
    it('supports keyboard navigation', async () => {
      const user = userEvent.setup();
      render(<BudgetSummary />);

      const adviceButton = screen.getByText('Get Smart Advice');
      
      // Should be focusable
      adviceButton.focus();
      expect(adviceButton).toHaveFocus();

      // Should be activatable with keyboard
      await user.keyboard('{Enter}');
      expect(mockFinanceData.fetchAIAdvice).toHaveBeenCalled();
    });

    it('has proper ARIA labels and roles', () => {
      render(<BudgetSummary />);

      // Check for proper headings
      expect(screen.getByRole('heading', { name: /AI Financial Advisor/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /Your Progress/i })).toBeInTheDocument();
    });

    it('provides screen reader friendly content', () => {
      render(<TransactionList />);

      // Search input should have proper labeling
      const searchInput = screen.getByPlaceholderText('Search transactions...');
      expect(searchInput).toHaveAttribute('type', 'text');

      // Buttons should have accessible names
      const filterButton = screen.getByRole('button', { name: /filter/i });
      expect(filterButton).toBeInTheDocument();
    });
  });

  describe('Performance Workflow', () => {
    it('handles large transaction lists efficiently', () => {
      const largeTransactionList = Array.from({ length: 1000 }, (_, i) => ({
        id: `${i}`,
        description: `Transaction ${i}`,
        amount: Math.random() * 1000,
        type: i % 2 === 0 ? TransactionType.EXPENSE : TransactionType.INCOME,
        category: ExpenseCategory.FOOD,
        date: new Date().toISOString(),
      }));

      mockUseFinance.mockReturnValue({
        ...mockFinanceData,
        transactions: largeTransactionList
      });

      const startTime = performance.now();
      render(<TransactionList />);
      const endTime = performance.now();

      // Should render quickly even with large dataset
      expect(endTime - startTime).toBeLessThan(1000); // Less than 1 second

      // Should show some transactions
      expect(screen.getByText('Recent Transactions')).toBeInTheDocument();
    });
  });
});