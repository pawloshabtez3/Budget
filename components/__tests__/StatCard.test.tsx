import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatCard } from '../StatCard';
import { DollarSign } from 'lucide-react';

describe('StatCard Component', () => {
  it('renders with required props', () => {
    render(<StatCard title="Total Balance" value="$1,234.56" />);
    
    expect(screen.getByText('Total Balance')).toBeInTheDocument();
    expect(screen.getByText('$1,234.56')).toBeInTheDocument();
  });

  it('renders with subtitle', () => {
    render(
      <StatCard 
        title="Monthly Income" 
        value="$2,500" 
        subtitle="From 3 sources"
      />
    );
    
    expect(screen.getByText('Monthly Income')).toBeInTheDocument();
    expect(screen.getByText('$2,500')).toBeInTheDocument();
    expect(screen.getByText('From 3 sources')).toBeInTheDocument();
  });

  it('renders with icon', () => {
    render(
      <StatCard 
        title="Balance" 
        value="$500" 
        icon={DollarSign}
        data-testid="stat-card"
      />
    );
    
    const card = screen.getByTestId('stat-card');
    const icon = card.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });

  it('renders positive trend correctly', () => {
    render(
      <StatCard 
        title="Savings" 
        value="$800" 
        trend={{ value: 12.5, isPositive: true, label: 'vs last month' }}
      />
    );
    
    expect(screen.getByText('+12.5%')).toBeInTheDocument();
    expect(screen.getByText('vs last month')).toBeInTheDocument();
  });

  it('renders negative trend correctly', () => {
    render(
      <StatCard 
        title="Expenses" 
        value="$1,200" 
        trend={{ value: 8.3, isPositive: false, label: 'vs last month' }}
      />
    );
    
    expect(screen.getByText('8.3%')).toBeInTheDocument();
    expect(screen.getByText('vs last month')).toBeInTheDocument();
  });

  it('renders different variants correctly', () => {
    const { rerender } = render(
      <StatCard title="Test" value="100" variant="success" data-testid="card" />
    );
    expect(screen.getByTestId('card')).toBeInTheDocument();

    rerender(<StatCard title="Test" value="100" variant="warning" data-testid="card" />);
    expect(screen.getByTestId('card')).toBeInTheDocument();

    rerender(<StatCard title="Test" value="100" variant="error" data-testid="card" />);
    expect(screen.getByTestId('card')).toBeInTheDocument();

    rerender(<StatCard title="Test" value="100" variant="info" data-testid="card" />);
    expect(screen.getByTestId('card')).toBeInTheDocument();
  });

  it('renders with gradient background', () => {
    render(
      <StatCard 
        title="Premium Stat" 
        value="$999" 
        gradient 
        variant="success"
        data-testid="gradient-card"
      />
    );
    
    const card = screen.getByTestId('gradient-card');
    expect(card).toHaveClass('from-emerald-500');
  });

  it('handles numeric values', () => {
    render(<StatCard title="Count" value={42} />);
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(
      <StatCard 
        title="Custom" 
        value="$100" 
        className="custom-stat-card"
        data-testid="custom-card"
      />
    );
    
    expect(screen.getByTestId('custom-card')).toHaveClass('custom-stat-card');
  });

  it('renders without animation when disabled', () => {
    render(
      <StatCard 
        title="Static" 
        value="$200" 
        animated={false}
        data-testid="static-card"
      />
    );
    
    expect(screen.getByTestId('static-card')).toBeInTheDocument();
  });
});