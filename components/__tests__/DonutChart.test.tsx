import React from 'react';
import { render, screen } from '@testing-library/react';
import { DonutChart } from '../DonutChart';
import { FinanceContext } from '../../context/FinanceContext';
import { TransactionType, ExpenseCategory } from '../../types';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

// Mock recharts
vi.mock('recharts', () => ({
  PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
  Pie: () => <div data-testid="pie" />,
  Cell: () => <div data-testid="cell" />,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
}));

const mockTransactions = [
  {
    id: '1',
    description: 'Groceries',
    amount: 50,
    type: TransactionType.EXPENSE,
    category: ExpenseCategory.FOOD,
    date: '2024-01-01',
  },
  {
    id: '2',
    description: 'Gas',
    amount: 30,
    type: TransactionType.EXPENSE,
    category: ExpenseCategory.TRANSPORT,
    date: '2024-01-02',
  },
];

const mockFinanceContext = {
  transactions: mockTransactions,
  addTransaction: vi.fn(),
  deleteTransaction: vi.fn(),
  updateTransaction: vi.fn(),
  totalIncome: 0,
  totalExpenses: 80,
  balance: -80,
};

describe('DonutChart Component', () => {
  it('renders with transaction data', () => {
    render(
      <FinanceContext.Provider value={mockFinanceContext}>
        <DonutChart />
      </FinanceContext.Provider>
    );

    expect(screen.getByText('Expense Categories')).toBeInTheDocument();
    expect(screen.getByText('Total')).toBeInTheDocument();
    expect(screen.getByText('$80.00')).toBeInTheDocument();
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
  });

  it('renders empty state when no transactions', () => {
    const emptyContext = { ...mockFinanceContext, transactions: [] };
    
    render(
      <FinanceContext.Provider value={emptyContext}>
        <DonutChart />
      </FinanceContext.Provider>
    );

    expect(screen.getByText('No expense data available')).toBeInTheDocument();
  });

  it('renders with custom title', () => {
    render(
      <FinanceContext.Provider value={mockFinanceContext}>
        <DonutChart title="Custom Chart Title" />
      </FinanceContext.Provider>
    );

    expect(screen.getByText('Custom Chart Title')).toBeInTheDocument();
  });
});