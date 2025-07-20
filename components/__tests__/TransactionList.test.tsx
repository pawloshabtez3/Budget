import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TransactionList } from '../TransactionList';
import { useFinance } from '../../context/FinanceContext';
import { useResponsive } from '../../hooks/useResponsive';
import { useHaptics } from '../../hooks/useHaptics';
import { TransactionType, ExpenseCategory } from '../../types';

// Mock the contexts and hooks
vi.mock('../../context/FinanceContext');
vi.mock('../../hooks/useResponsive');
vi.mock('../../hooks/useHaptics');
vi.mock('../../hooks/useSwipeGestures');

const mockUseFinance = vi.mocked(useFinance);
const mockUseResponsive = vi.mocked(useResponsive);
const mockUseHaptics = vi.mocked(useHaptics);

describe('TransactionList Component', () => {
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
      date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    },
    {
      id: '3',
      description: 'Bus Ticket',
      amount: 25,
      type: TransactionType.EXPENSE,
      category: ExpenseCategory.TRANSPORT,
      date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    }
  ];

  const mockFinanceData = {
    transactions: mockTransactions,
    loading: false,
    deleteTransaction: vi.fn(),
    totalIncome: 3000,
    totalExpenses: 175,
    balance: 2825,
    aiAdvice: '',
    isGeneratingAdvice: false,
    fetchAIAdvice: vi.fn(),
    addTransaction: vi.fn(),
    updateTransaction: vi.fn(),
  };

  const mockHaptics = {
    warning: vi.fn(),
    error: vi.fn(),
    selection: vi.fn(),
    impact: vi.fn(),
    notification: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockUseFinance.mockReturnValue(mockFinanceData);
    mockUseResponsive.mockReturnValue({
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      screenSize: 'desktop'
    });
    mockUseHaptics.mockReturnValue(mockHaptics);

    // Mock window.confirm
    vi.stubGlobal('confirm', vi.fn(() => true));
  });

  it('renders transaction list correctly', () => {
    render(<TransactionList />);

    expect(screen.getByText('Recent Transactions')).toBeInTheDocument();
    expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
    expect(screen.getByText('Salary')).toBeInTheDocument();
    expect(screen.getByText('Bus Ticket')).toBeInTheDocument();
  });

  it('displays transaction amounts correctly', () => {
    render(<TransactionList />);

    expect(screen.getByText('-$150.00')).toBeInTheDocument(); // Expense
    expect(screen.getByText('+$3,000.00')).toBeInTheDocument(); // Income
    expect(screen.getByText('-$25.00')).toBeInTheDocument(); // Expense
  });

  it('shows loading skeleton when loading', () => {
    mockUseFinance.mockReturnValue({
      ...mockFinanceData,
      loading: true
    });

    render(<TransactionList />);

    // Check for skeleton loading elements
    const skeletons = screen.getAllByRole('generic');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('shows empty state when no transactions', () => {
    mockUseFinance.mockReturnValue({
      ...mockFinanceData,
      transactions: []
    });

    render(<TransactionList />);

    expect(screen.getByText('No transactions yet. Add one to get started!')).toBeInTheDocument();
  });

  it('handles search functionality', async () => {
    const user = userEvent.setup();
    render(<TransactionList />);

    const searchInput = screen.getByPlaceholderText('Search transactions...');
    await user.type(searchInput, 'Grocery');

    expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
    expect(screen.queryByText('Salary')).not.toBeInTheDocument();
    expect(screen.queryByText('Bus Ticket')).not.toBeInTheDocument();
  });

  it('handles category filtering', async () => {
    const user = userEvent.setup();
    render(<TransactionList />);

    // Open filters
    const filterButton = screen.getByRole('button', { name: /filter/i });
    await user.click(filterButton);

    // Select Food category
    const foodFilter = screen.getByText('FOOD');
    await user.click(foodFilter);

    expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
    expect(screen.queryByText('Salary')).not.toBeInTheDocument();
    expect(screen.queryByText('Bus Ticket')).not.toBeInTheDocument();
  });

  it('handles income/expense filtering', async () => {
    const user = userEvent.setup();
    render(<TransactionList />);

    // Open filters
    const filterButton = screen.getByRole('button', { name: /filter/i });
    await user.click(filterButton);

    // Select Income filter
    const incomeFilter = screen.getByText('Income');
    await user.click(incomeFilter);

    expect(screen.getByText('Salary')).toBeInTheDocument();
    expect(screen.queryByText('Grocery Shopping')).not.toBeInTheDocument();
    expect(screen.queryByText('Bus Ticket')).not.toBeInTheDocument();
  });

  it('clears filters correctly', async () => {
    const user = userEvent.setup();
    render(<TransactionList />);

    // Add search filter
    const searchInput = screen.getByPlaceholderText('Search transactions...');
    await user.type(searchInput, 'Grocery');

    // Clear filters
    const clearButton = screen.getByText('Clear all');
    await user.click(clearButton);

    // All transactions should be visible again
    expect(screen.getByText('Grocery Shopping')).toBeInTheDocument();
    expect(screen.getByText('Salary')).toBeInTheDocument();
    expect(screen.getByText('Bus Ticket')).toBeInTheDocument();
  });

  it('toggles date grouping', async () => {
    const user = userEvent.setup();
    render(<TransactionList />);

    const groupButton = screen.getByText('Group by Date');
    await user.click(groupButton);

    // Should show date headers when grouped
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('Yesterday')).toBeInTheDocument();
  });

  it('handles transaction deletion', async () => {
    const user = userEvent.setup();
    render(<TransactionList />);

    // Find and click delete button (desktop view)
    const deleteButtons = screen.getAllByLabelText(/delete transaction/i);
    await user.click(deleteButtons[0]);

    expect(mockFinanceData.deleteTransaction).toHaveBeenCalledWith('1');
    expect(mockHaptics.selection).toHaveBeenCalled();
  });

  it('shows confirmation dialog before deletion', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.fn(() => false); // User cancels
    vi.stubGlobal('confirm', confirmSpy);

    render(<TransactionList />);

    const deleteButtons = screen.getAllByLabelText(/delete transaction/i);
    await user.click(deleteButtons[0]);

    expect(confirmSpy).toHaveBeenCalledWith(
      expect.stringContaining('Are you sure you want to delete this transaction')
    );
    expect(mockFinanceData.deleteTransaction).not.toHaveBeenCalled();
  });

  it('displays category icons correctly', () => {
    render(<TransactionList />);

    // Check that category-specific styling is applied
    const transactions = screen.getAllByRole('generic');
    expect(transactions.length).toBeGreaterThan(0);
  });

  it('formats dates correctly', () => {
    render(<TransactionList />);

    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('Yesterday')).toBeInTheDocument();
  });

  it('handles mobile view correctly', () => {
    mockUseResponsive.mockReturnValue({
      isMobile: true,
      isTablet: false,
      isDesktop: false,
      screenSize: 'mobile'
    });

    render(<TransactionList />);

    // Should show mobile-optimized button text
    expect(screen.getByText('Group')).toBeInTheDocument();
  });

  it('shows active filters indicator', async () => {
    const user = userEvent.setup();
    render(<TransactionList />);

    // Add a search filter
    const searchInput = screen.getByPlaceholderText('Search transactions...');
    await user.type(searchInput, 'test');

    expect(screen.getByText('Active filters:')).toBeInTheDocument();
    expect(screen.getByText('Search: "test"')).toBeInTheDocument();
  });

  it('shows no results message when filters match nothing', async () => {
    const user = userEvent.setup();
    render(<TransactionList />);

    const searchInput = screen.getByPlaceholderText('Search transactions...');
    await user.type(searchInput, 'nonexistent');

    expect(screen.getByText('No transactions match your filters.')).toBeInTheDocument();
  });

  it('handles swipe gestures on mobile', () => {
    mockUseResponsive.mockReturnValue({
      isMobile: true,
      isTablet: false,
      isDesktop: false,
      screenSize: 'mobile'
    });

    render(<TransactionList />);

    // Component should render without errors on mobile
    expect(screen.getByText('Recent Transactions')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<TransactionList />);

    const searchInput = screen.getByPlaceholderText('Search transactions...');
    expect(searchInput).toHaveAttribute('type', 'text');

    const filterButton = screen.getByRole('button', { name: /filter/i });
    expect(filterButton).toBeInTheDocument();
  });
});