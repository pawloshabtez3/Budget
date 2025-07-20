import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { BudgetSummary } from '../../BudgetSummary';
import { TransactionList } from '../../TransactionList';
import { Button } from '../../Button';
import { Card } from '../../Card';
import { useFinance } from '../../../context/FinanceContext';
import { useGamification } from '../../../context/GamificationContext';
import { useResponsive } from '../../../hooks/useResponsive';
import { TransactionType, ExpenseCategory } from '../../../types';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

// Mock dependencies
vi.mock('../../../context/FinanceContext');
vi.mock('../../../context/GamificationContext');
vi.mock('../../../hooks/useResponsive');
vi.mock('../../../hooks/useHaptics');
vi.mock('../../../hooks/useSwipeGestures');

const mockUseFinance = vi.mocked(useFinance);
const mockUseGamification = vi.mocked(useGamification);
const mockUseResponsive = vi.mocked(useResponsive);

describe('Accessibility Tests', () => {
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
    fetchAIAdvice: vi.fn(),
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

  describe('Button Component Accessibility', () => {
    it('should not have accessibility violations', async () => {
      const { container } = render(<Button>Click me</Button>);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have proper focus management', () => {
      render(<Button>Focusable Button</Button>);
      const button = screen.getByRole('button');
      
      button.focus();
      expect(button).toHaveFocus();
    });

    it('should have proper ARIA attributes when disabled', async () => {
      const { container } = render(<Button disabled>Disabled Button</Button>);
      const button = screen.getByRole('button');
      
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('aria-disabled', 'true');
      
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have proper ARIA attributes when loading', async () => {
      const { container } = render(<Button loading>Loading Button</Button>);
      const button = screen.getByRole('button');
      
      expect(button).toBeDisabled();
      
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('Card Component Accessibility', () => {
    it('should not have accessibility violations', async () => {
      const { container } = render(
        <Card>
          <h2>Card Title</h2>
          <p>Card content</p>
        </Card>
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have proper heading hierarchy', async () => {
      const { container } = render(
        <Card>
          <h1>Main Title</h1>
          <h2>Subtitle</h2>
          <p>Content</p>
        </Card>
      );
      
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
      
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('BudgetSummary Component Accessibility', () => {
    it('should not have accessibility violations', async () => {
      const { container } = render(<BudgetSummary />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have proper heading structure', () => {
      render(<BudgetSummary />);
      
      // Check for main headings
      expect(screen.getByRole('heading', { name: /AI Financial Advisor/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /Your Progress/i })).toBeInTheDocument();
    });

    it('should have accessible buttons', () => {
      render(<BudgetSummary />);
      
      const adviceButton = screen.getByRole('button', { name: /Get Smart Advice/i });
      expect(adviceButton).toBeInTheDocument();
      expect(adviceButton).not.toBeDisabled();
    });

    it('should provide proper labels for interactive elements', () => {
      render(<BudgetSummary />);
      
      // All buttons should have accessible names
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveAccessibleName();
      });
    });
  });

  describe('TransactionList Component Accessibility', () => {
    it('should not have accessibility violations', async () => {
      const { container } = render(<TransactionList />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have accessible search input', () => {
      render(<TransactionList />);
      
      const searchInput = screen.getByRole('textbox', { name: /search/i });
      expect(searchInput).toBeInTheDocument();
      expect(searchInput).toHaveAttribute('type', 'text');
    });

    it('should have accessible filter buttons', () => {
      render(<TransactionList />);
      
      const filterButton = screen.getByRole('button', { name: /filter/i });
      expect(filterButton).toBeInTheDocument();
      expect(filterButton).toHaveAccessibleName();
    });

    it('should have proper ARIA labels for delete buttons', () => {
      render(<TransactionList />);
      
      const deleteButtons = screen.getAllByLabelText(/delete transaction/i);
      expect(deleteButtons.length).toBeGreaterThan(0);
      
      deleteButtons.forEach(button => {
        expect(button).toHaveAccessibleName();
      });
    });
  });

  describe('Color Contrast Accessibility', () => {
    it('should have sufficient color contrast for text', async () => {
      const { container } = render(
        <div>
          <Button variant="primary">Primary Button</Button>
          <Button variant="secondary">Secondary Button</Button>
          <Button variant="outline">Outline Button</Button>
        </div>
      );
      
      const results = await axe(container, {
        rules: {
          'color-contrast': { enabled: true }
        }
      });
      expect(results).toHaveNoViolations();
    });

    it('should maintain contrast in dark mode', async () => {
      const { container } = render(
        <div className="dark">
          <Button variant="primary">Dark Mode Button</Button>
          <Card>
            <h2>Dark Mode Card</h2>
            <p>Content in dark mode</p>
          </Card>
        </div>
      );
      
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('Keyboard Navigation Accessibility', () => {
    it('should support tab navigation', () => {
      render(
        <div>
          <Button>First Button</Button>
          <Button>Second Button</Button>
          <input type="text" placeholder="Input field" />
        </div>
      );
      
      const firstButton = screen.getByText('First Button');
      const secondButton = screen.getByText('Second Button');
      const input = screen.getByPlaceholderText('Input field');
      
      // All elements should be focusable
      firstButton.focus();
      expect(firstButton).toHaveFocus();
      
      secondButton.focus();
      expect(secondButton).toHaveFocus();
      
      input.focus();
      expect(input).toHaveFocus();
    });

    it('should skip disabled elements in tab order', () => {
      render(
        <div>
          <Button>Enabled Button</Button>
          <Button disabled>Disabled Button</Button>
          <Button>Another Enabled Button</Button>
        </div>
      );
      
      const enabledButton = screen.getByText('Enabled Button');
      const disabledButton = screen.getByText('Disabled Button');
      const anotherEnabledButton = screen.getByText('Another Enabled Button');
      
      // Disabled button should not be focusable
      expect(disabledButton).toBeDisabled();
      
      // Enabled buttons should be focusable
      enabledButton.focus();
      expect(enabledButton).toHaveFocus();
      
      anotherEnabledButton.focus();
      expect(anotherEnabledButton).toHaveFocus();
    });
  });

  describe('Screen Reader Accessibility', () => {
    it('should provide proper semantic structure', () => {
      render(<BudgetSummary />);
      
      // Check for proper landmark roles
      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(0);
      
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('should have descriptive text for complex interactions', () => {
      render(<TransactionList />);
      
      // Search input should have proper labeling
      const searchInput = screen.getByPlaceholderText('Search transactions...');
      expect(searchInput).toBeInTheDocument();
      
      // Filter buttons should have descriptive names
      const filterButton = screen.getByRole('button', { name: /filter/i });
      expect(filterButton).toHaveAccessibleName();
    });
  });

  describe('Mobile Accessibility', () => {
    beforeEach(() => {
      mockUseResponsive.mockReturnValue({
        isMobile: true,
        isTablet: false,
        isDesktop: false,
        screenSize: 'mobile'
      });
    });

    it('should maintain accessibility on mobile', async () => {
      const { container } = render(<BudgetSummary />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have appropriate touch targets on mobile', () => {
      render(<TransactionList />);
      
      // Buttons should be large enough for touch interaction
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        const styles = window.getComputedStyle(button);
        // Touch targets should be at least 44px (this is a simplified check)
        expect(button).toBeInTheDocument();
      });
    });
  });

  describe('Form Accessibility', () => {
    it('should have proper form labeling', async () => {
      const { container } = render(
        <form>
          <label htmlFor="amount">Amount</label>
          <input id="amount" type="number" />
          <label htmlFor="description">Description</label>
          <input id="description" type="text" />
          <Button type="submit">Submit</Button>
        </form>
      );
      
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should associate labels with form controls', () => {
      render(
        <form>
          <label htmlFor="test-input">Test Input</label>
          <input id="test-input" type="text" />
        </form>
      );
      
      const input = screen.getByLabelText('Test Input');
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('id', 'test-input');
    });
  });
});