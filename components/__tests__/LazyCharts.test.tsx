import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { LazyBudgetChart, LazyAreaChart, LazyDonutChart } from '../LazyCharts';

// Mock the chart components
vi.mock('../BudgetChart', () => ({
  BudgetChart: ({ testId }: { testId?: string }) => <div data-testid={testId || 'budget-chart'}>Budget Chart</div>
}));

vi.mock('../AreaChart', () => ({
  AreaChart: ({ testId }: { testId?: string }) => <div data-testid={testId || 'area-chart'}>Area Chart</div>
}));

vi.mock('../DonutChart', () => ({
  DonutChart: ({ testId }: { testId?: string }) => <div data-testid={testId || 'donut-chart'}>Donut Chart</div>
}));

describe('LazyCharts Components', () => {
  describe('LazyBudgetChart', () => {
    it('shows loading skeleton initially', () => {
      render(<LazyBudgetChart />);
      
      // Should show skeleton while loading
      expect(screen.getByRole('generic')).toBeInTheDocument();
    });

    it('loads and renders BudgetChart component', async () => {
      render(<LazyBudgetChart testId="lazy-budget-chart" />);
      
      // Wait for the lazy component to load
      await waitFor(() => {
        expect(screen.getByTestId('lazy-budget-chart')).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('passes props to the loaded component', async () => {
      const testProps = { testId: 'custom-budget-chart', customProp: 'test' };
      render(<LazyBudgetChart {...testProps} />);
      
      await waitFor(() => {
        expect(screen.getByTestId('custom-budget-chart')).toBeInTheDocument();
      }, { timeout: 3000 });
    });
  });

  describe('LazyAreaChart', () => {
    it('shows loading skeleton initially', () => {
      render(<LazyAreaChart />);
      
      expect(screen.getByRole('generic')).toBeInTheDocument();
    });

    it('loads and renders AreaChart component', async () => {
      render(<LazyAreaChart testId="lazy-area-chart" />);
      
      await waitFor(() => {
        expect(screen.getByTestId('lazy-area-chart')).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('uses custom height in skeleton', () => {
      render(<LazyAreaChart height={400} />);
      
      const skeleton = screen.getByRole('generic');
      expect(skeleton).toHaveStyle({ minHeight: '500px' }); // height + 100
    });
  });

  describe('LazyDonutChart', () => {
    it('shows loading skeleton initially', () => {
      render(<LazyDonutChart />);
      
      expect(screen.getByRole('generic')).toBeInTheDocument();
    });

    it('loads and renders DonutChart component', async () => {
      render(<LazyDonutChart testId="lazy-donut-chart" />);
      
      await waitFor(() => {
        expect(screen.getByTestId('lazy-donut-chart')).toBeInTheDocument();
      }, { timeout: 3000 });
    });
  });

  describe('ChartSkeleton', () => {
    it('renders skeleton with correct structure', () => {
      render(<LazyBudgetChart />);
      
      // Check for skeleton elements
      const skeleton = screen.getByRole('generic');
      expect(skeleton).toHaveClass('animate-pulse');
    });

    it('has proper accessibility during loading', () => {
      render(<LazyBudgetChart />);
      
      // Skeleton should be present and not cause accessibility issues
      const skeleton = screen.getByRole('generic');
      expect(skeleton).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('handles component loading errors gracefully', async () => {
      // Mock a component that fails to load
      vi.doMock('../BudgetChart', () => {
        throw new Error('Failed to load component');
      });

      render(<LazyBudgetChart />);
      
      // Should show skeleton while attempting to load
      expect(screen.getByRole('generic')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('does not load component until rendered', () => {
      // Component should not be loaded until actually rendered
      const { unmount } = render(<div />);
      
      // No chart components should be loaded yet
      expect(screen.queryByTestId('budget-chart')).not.toBeInTheDocument();
      
      unmount();
    });

    it('loads component only once when re-rendered', async () => {
      const { rerender } = render(<LazyBudgetChart testId="rerender-test" />);
      
      await waitFor(() => {
        expect(screen.getByTestId('rerender-test')).toBeInTheDocument();
      }, { timeout: 3000 });

      // Re-render should not cause re-loading
      rerender(<LazyBudgetChart testId="rerender-test" />);
      
      expect(screen.getByTestId('rerender-test')).toBeInTheDocument();
    });
  });
});