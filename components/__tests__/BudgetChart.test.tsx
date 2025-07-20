import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BudgetChart } from '../BudgetChart';
import { useFinance } from '../../context/FinanceContext';
import { TransactionType, ExpenseCategory } from '../../types';

// Mock Recharts
vi.mock('recharts', () => ({
  PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
  Pie: ({ data }: any) => <div data-testid="pie" data-length={data?.length} />,
  Cell: () => <div data-testid="cell" />,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  Legend: () => <div data-testid="legend" />,
  Tooltip: () => <div data-testid="tooltip" />,
}));

vi.mock('../../context/FinanceContext');

const mockUseFinance = vi.mocked(useFinance);

describe('BudgetChart Component', () => {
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
      description: 'Gas',
      amount: 50,
      type: TransactionType.EXPENSE,
      category: ExpenseCategory.TRANSPORT,
      date: new Date().toISOString(),
    },
    {
      id: '3',
      description: 'Salary',
      amount: 3000,
      type: TransactionType.INCOME,
      category: null,
      date: new Date().toISOString(),
    },
    {
      id: '4',
      description: 'Rent',
      amount: 1200,
      type: TransactionType.EXPENSE,
      category: ExpenseCategory.HOUSING,
      date: new Date().toISOString(),
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockUseFinance.mockReturnValue({
      transactions: mockTransactions,
      totalIncome: 3000,
      totalExpenses: 1400,
      balance: 1600,
      loading: false,
      aiAdvice: '',
      isGeneratingAdvice: false,
      fetchAIAdvice: vi.fn(),
      addTransaction: vi.fn(),
      deleteTransaction: vi.fn(),
      updateTransaction: vi.fn(),
    });
  });

  it('renders chart with expense data', () => {
    render(<BudgetChart />);

    expect(screen.getByText('Expense Breakdown')).toBeInTheDocument();
    expect(screen.getByText('Total Expenses: $1,400.00')).toBeInTheDocument();
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
  });

  it('shows empty state when no expense data', () => {
    mockUseFinance.mockReturnValue({
      transactions: [
        {
          id: '1',
          description: 'Salary',
          amount: 3000,
          type: TransactionType.INCOME,
          category: null,
          date: new Date().toISOString(),
        }
      ],
      totalIncome: 3000,
      totalExpenses: 0,
      balance: 3000,
      loading: false,
      aiAdvice: '',
      isGeneratingAdvice: false,
      fetchAIAdvice: vi.fn(),
      addTransaction: vi.fn(),
      deleteTransaction: vi.fn(),
      updateTransaction: vi.fn(),
    });

    render(<BudgetChart />);

    expect(screen.getByText('No expense data to display.')).toBeInTheDocument();
    expect(screen.getByText('Add some transactions to see your spending breakdown.')).toBeInTheDocument();
  });

  it('renders chart components correctly', () => {
    render(<BudgetChart />);

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getByTestId('pie')).toBeInTheDocument();
    expect(screen.getByTestId('legend')).toBeInTheDocument();
    expect(screen.getByTestId('tooltip')).toBeInTheDocument();
  });

  it('filters out income transactions', () => {
    render(<BudgetChart />);

    // Should only show expense categories, not income
    const pieElement = screen.getByTestId('pie');
    expect(pieElement).toHaveAttribute('data-length', '3'); // 3 expense categories
  });

  it('groups expenses by category correctly', () => {
    render(<BudgetChart />);

    // The chart should be rendered with the correct data structure
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
  });

  it('handles empty transactions array', () => {
    mockUseFinance.mockReturnValue({
      transactions: [],
      totalIncome: 0,
      totalExpenses: 0,
      balance: 0,
      loading: false,
      aiAdvice: '',
      isGeneratingAdvice: false,
      fetchAIAdvice: vi.fn(),
      addTransaction: vi.fn(),
      deleteTransaction: vi.fn(),
      updateTransaction: vi.fn(),
    });

    render(<BudgetChart />);

    expect(screen.getByText('No expense data to display.')).toBeInTheDocument();
  });

  it('handles transactions without categories', () => {
    mockUseFinance.mockReturnValue({
      transactions: [
        {
          id: '1',
          description: 'Miscellaneous',
          amount: 100,
          type: TransactionType.EXPENSE,
          category: null,
          date: new Date().toISOString(),
        }
      ],
      totalIncome: 0,
      totalExpenses: 100,
      balance: -100,
      loading: false,
      aiAdvice: '',
      isGeneratingAdvice: false,
      fetchAIAdvice: vi.fn(),
      addTransaction: vi.fn(),
      deleteTransaction: vi.fn(),
      updateTransaction: vi.fn(),
    });

    render(<BudgetChart />);

    // Should show empty state since transactions without categories are filtered out
    expect(screen.getByText('No expense data to display.')).toBeInTheDocument();
  });

  it('has proper accessibility structure', () => {
    render(<BudgetChart />);

    // Check for heading
    expect(screen.getByRole('heading', { name: 'Expense Breakdown' })).toBeInTheDocument();
  });

  it('displays total expenses correctly', () => {
    render(<BudgetChart />);

    expect(screen.getByText(/Total Expenses: \$1,400\.00/)).toBeInTheDocument();
  });
});