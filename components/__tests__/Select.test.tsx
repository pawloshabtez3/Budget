import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from '../Select';
import { User, Star } from 'lucide-react';

const mockOptions = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3', disabled: true },
];

const mockOptionsWithIcons = [
  { value: 'user', label: 'User', icon: <User data-testid="user-icon" /> },
  { value: 'star', label: 'Star', icon: <Star data-testid="star-icon" /> },
];

describe('Select Component', () => {
  it('renders with default props', () => {
    render(<Select options={mockOptions} />);
    
    const select = screen.getByRole('combobox');
    expect(select).toBeInTheDocument();
    expect(select).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders with label', () => {
    render(<Select label="Choose Option" options={mockOptions} />);
    
    expect(screen.getByText('Choose Option')).toBeInTheDocument();
  });

  it('renders placeholder when no option selected', () => {
    render(<Select options={mockOptions} placeholder="Select something..." />);
    
    expect(screen.getByText('Select something...')).toBeInTheDocument();
  });

  it('opens dropdown when clicked', async () => {
    const user = userEvent.setup();
    
    render(<Select options={mockOptions} />);
    
    const select = screen.getByRole('combobox');
    await user.click(select);
    
    expect(select).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  it('selects option when clicked', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();
    
    render(<Select options={mockOptions} onChange={handleChange} />);
    
    const select = screen.getByRole('combobox');
    await user.click(select);
    
    const option = screen.getByText('Option 1');
    await user.click(option);
    
    expect(handleChange).toHaveBeenCalledWith('option1');
    expect(select).toHaveAttribute('aria-expanded', 'false');
  });

  it('handles controlled value', () => {
    render(<Select options={mockOptions} value="option2" />);
    
    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  it('handles default value', () => {
    render(<Select options={mockOptions} defaultValue="option1" />);
    
    expect(screen.getByText('Option 1')).toBeInTheDocument();
  });

  it('renders different variants correctly', () => {
    const { rerender } = render(
      <Select options={mockOptions} variant="default" data-testid="select" />
    );
    expect(screen.getByTestId('select')).toHaveClass('bg-white');

    rerender(<Select options={mockOptions} variant="filled" data-testid="select" />);
    expect(screen.getByTestId('select')).toHaveClass('bg-slate-100');

    rerender(<Select options={mockOptions} variant="outlined" data-testid="select" />);
    expect(screen.getByTestId('select')).toHaveClass('border-2');
  });

  it('renders different sizes correctly', () => {
    const { rerender } = render(
      <Select options={mockOptions} size="sm" data-testid="select" />
    );
    expect(screen.getByTestId('select')).toHaveClass('h-9');

    rerender(<Select options={mockOptions} size="md" data-testid="select" />);
    expect(screen.getByTestId('select')).toHaveClass('h-11');

    rerender(<Select options={mockOptions} size="lg" data-testid="select" />);
    expect(screen.getByTestId('select')).toHaveClass('h-13');
  });

  it('handles error state', () => {
    render(
      <Select 
        options={mockOptions} 
        error="Please select an option" 
        data-testid="select" 
      />
    );
    
    const select = screen.getByTestId('select');
    expect(select).toHaveClass('border-red-300');
    expect(screen.getByText('Please select an option')).toBeInTheDocument();
  });

  it('handles success state', () => {
    render(
      <Select 
        options={mockOptions} 
        success="Good choice!" 
        data-testid="select" 
      />
    );
    
    const select = screen.getByTestId('select');
    expect(select).toHaveClass('border-emerald-300');
    expect(screen.getByText('Good choice!')).toBeInTheDocument();
  });

  it('renders helper text', () => {
    render(<Select options={mockOptions} helperText="Choose wisely" />);
    
    expect(screen.getByText('Choose wisely')).toBeInTheDocument();
  });

  it('renders with left icon', () => {
    render(
      <Select 
        options={mockOptions} 
        leftIcon={<User data-testid="left-icon" />}
      />
    );
    
    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
  });

  it('renders options with icons', async () => {
    const user = userEvent.setup();
    
    render(<Select options={mockOptionsWithIcons} />);
    
    const select = screen.getByRole('combobox');
    await user.click(select);
    
    expect(screen.getByTestId('user-icon')).toBeInTheDocument();
    expect(screen.getByTestId('star-icon')).toBeInTheDocument();
  });

  it('handles disabled state', () => {
    render(<Select options={mockOptions} disabled />);
    
    const select = screen.getByRole('combobox');
    expect(select).toHaveAttribute('tabindex', '-1');
    expect(select).toHaveClass('disabled:opacity-50');
  });

  it('handles disabled options', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();
    
    render(<Select options={mockOptions} onChange={handleChange} />);
    
    const select = screen.getByRole('combobox');
    await user.click(select);
    
    const disabledOption = screen.getByText('Option 3').closest('[role="option"]');
    expect(disabledOption).toHaveClass('opacity-50');
    
    await user.click(disabledOption);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('handles keyboard navigation', async () => {
    const user = userEvent.setup();
    
    render(<Select options={mockOptions} />);
    
    const select = screen.getByRole('combobox');
    select.focus();
    
    // Enter should open dropdown
    await user.keyboard('{Enter}');
    expect(select).toHaveAttribute('aria-expanded', 'true');
    
    // Escape should close dropdown
    await user.keyboard('{Escape}');
    expect(select).toHaveAttribute('aria-expanded', 'false');
  });

  it('handles searchable functionality', async () => {
    const user = userEvent.setup();
    
    render(<Select options={mockOptions} searchable />);
    
    const select = screen.getByRole('combobox');
    await user.click(select);
    
    const searchInput = screen.getByPlaceholderText('Search options...');
    expect(searchInput).toBeInTheDocument();
    
    await user.type(searchInput, '1');
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.queryByText('Option 2')).not.toBeInTheDocument();
  });

  it('shows no options message when search yields no results', async () => {
    const user = userEvent.setup();
    
    render(<Select options={mockOptions} searchable />);
    
    const select = screen.getByRole('combobox');
    await user.click(select);
    
    const searchInput = screen.getByPlaceholderText('Search options...');
    await user.type(searchInput, 'nonexistent');
    
    expect(screen.getByText('No options found')).toBeInTheDocument();
  });

  it('closes dropdown when clicking outside', async () => {
    const user = userEvent.setup();
    
    render(
      <div>
        <Select options={mockOptions} />
        <button>Outside</button>
      </div>
    );
    
    const select = screen.getByRole('combobox');
    await user.click(select);
    expect(select).toHaveAttribute('aria-expanded', 'true');
    
    const outsideButton = screen.getByText('Outside');
    await user.click(outsideButton);
    expect(select).toHaveAttribute('aria-expanded', 'false');
  });

  it('applies custom className', () => {
    render(
      <Select 
        options={mockOptions} 
        className="custom-select" 
        data-testid="select" 
      />
    );
    
    expect(screen.getByTestId('select')).toHaveClass('custom-select');
  });

  it('forwards ref correctly', () => {
    const ref = vi.fn();
    render(<Select ref={ref} options={mockOptions} />);
    
    expect(ref).toHaveBeenCalled();
  });

  it('shows selected option with check mark', async () => {
    const user = userEvent.setup();
    
    render(<Select options={mockOptions} value="option1" />);
    
    const select = screen.getByRole('combobox');
    await user.click(select);
    
    const selectedOption = screen.getByRole('option', { selected: true });
    expect(selectedOption).toBeInTheDocument();
  });

  it('prioritizes error over success state', () => {
    render(
      <Select 
        options={mockOptions}
        error="Error message" 
        success="Success message"
        data-testid="select"
      />
    );
    
    const select = screen.getByTestId('select');
    expect(select).toHaveClass('border-red-300');
    expect(screen.getByText('Error message')).toBeInTheDocument();
    expect(screen.queryByText('Success message')).not.toBeInTheDocument();
  });
});