import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ActionCard } from '../ActionCard';
import { Plus } from 'lucide-react';

describe('ActionCard Component', () => {
  it('renders with required props', () => {
    render(<ActionCard title="Add Transaction" />);
    
    expect(screen.getByText('Add Transaction')).toBeInTheDocument();
  });

  it('renders with description', () => {
    render(
      <ActionCard 
        title="Create Budget" 
        description="Set up your monthly budget plan"
      />
    );
    
    expect(screen.getByText('Create Budget')).toBeInTheDocument();
    expect(screen.getByText('Set up your monthly budget plan')).toBeInTheDocument();
  });

  it('renders with icon', () => {
    render(
      <ActionCard 
        title="Add Item" 
        icon={Plus}
        data-testid="action-card"
      />
    );
    
    const card = screen.getByTestId('action-card');
    const icon = card.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });

  it('renders primary action button', async () => {
    const handleAction = vi.fn();
    const user = userEvent.setup();
    
    render(
      <ActionCard 
        title="Save Changes" 
        action={{
          label: 'Save',
          onClick: handleAction
        }}
      />
    );
    
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeInTheDocument();
    
    await user.click(button);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });

  it('renders secondary action button', async () => {
    const handleSecondary = vi.fn();
    const user = userEvent.setup();
    
    render(
      <ActionCard 
        title="Delete Item" 
        secondaryAction={{
          label: 'Cancel',
          onClick: handleSecondary
        }}
      />
    );
    
    const button = screen.getByRole('button', { name: 'Cancel' });
    expect(button).toBeInTheDocument();
    
    await user.click(button);
    expect(handleSecondary).toHaveBeenCalledTimes(1);
  });

  it('renders both action buttons', () => {
    const handlePrimary = vi.fn();
    const handleSecondary = vi.fn();
    
    render(
      <ActionCard 
        title="Confirm Action" 
        action={{
          label: 'Confirm',
          onClick: handlePrimary
        }}
        secondaryAction={{
          label: 'Cancel',
          onClick: handleSecondary
        }}
      />
    );
    
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('shows loading state on primary action', () => {
    render(
      <ActionCard 
        title="Processing" 
        action={{
          label: 'Submit',
          onClick: vi.fn(),
          loading: true
        }}
      />
    );
    
    const button = screen.getByRole('button', { name: 'Submit' });
    expect(button).toBeDisabled();
  });

  it('renders with badge', () => {
    render(
      <ActionCard 
        title="Premium Feature" 
        badge="New"
      />
    );
    
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('renders different variants correctly', () => {
    const { rerender } = render(
      <ActionCard title="Test" variant="primary" data-testid="card" />
    );
    expect(screen.getByTestId('card')).toBeInTheDocument();

    rerender(<ActionCard title="Test" variant="success" data-testid="card" />);
    expect(screen.getByTestId('card')).toBeInTheDocument();

    rerender(<ActionCard title="Test" variant="warning" data-testid="card" />);
    expect(screen.getByTestId('card')).toBeInTheDocument();

    rerender(<ActionCard title="Test" variant="error" data-testid="card" />);
    expect(screen.getByTestId('card')).toBeInTheDocument();
  });

  it('renders with gradient background', () => {
    render(
      <ActionCard 
        title="Premium Action" 
        gradient 
        variant="primary"
        data-testid="gradient-card"
      />
    );
    
    const card = screen.getByTestId('gradient-card');
    expect(card).toHaveClass('from-indigo-500');
  });

  it('handles disabled state', async () => {
    const handleAction = vi.fn();
    const user = userEvent.setup();
    
    render(
      <ActionCard 
        title="Disabled Action" 
        disabled
        action={{
          label: 'Click Me',
          onClick: handleAction
        }}
        data-testid="disabled-card"
      />
    );
    
    const card = screen.getByTestId('disabled-card');
    expect(card).toHaveClass('opacity-60');
    
    const button = screen.getByRole('button', { name: 'Click Me' });
    expect(button).toBeDisabled();
    
    await user.click(button);
    expect(handleAction).not.toHaveBeenCalled();
  });

  it('applies custom className', () => {
    render(
      <ActionCard 
        title="Custom" 
        className="custom-action-card"
        data-testid="custom-card"
      />
    );
    
    expect(screen.getByTestId('custom-card')).toHaveClass('custom-action-card');
  });

  it('renders action button with different variants', () => {
    render(
      <ActionCard 
        title="Custom Button" 
        action={{
          label: 'Secondary Action',
          onClick: vi.fn(),
          variant: 'secondary'
        }}
      />
    );
    
    const button = screen.getByRole('button', { name: 'Secondary Action' });
    expect(button).toBeInTheDocument();
  });
});