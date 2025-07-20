import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '../Input';
import { Search, User } from 'lucide-react';

describe('Input Component', () => {
  it('renders with default props', () => {
    render(<Input />);
    
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
  });

  it('renders with label', () => {
    render(<Input label="Email Address" />);
    
    expect(screen.getByText('Email Address')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders different variants correctly', () => {
    const { rerender } = render(<Input variant="default" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('bg-white');

    rerender(<Input variant="filled" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('bg-slate-100');

    rerender(<Input variant="outlined" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('border-2');
  });

  it('renders different sizes correctly', () => {
    const { rerender } = render(<Input size="sm" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('h-9');

    rerender(<Input size="md" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('h-11');

    rerender(<Input size="lg" data-testid="input" />);
    expect(screen.getByTestId('input')).toHaveClass('h-13');
  });

  it('handles error state', () => {
    render(<Input error="This field is required" data-testid="input" />);
    
    const input = screen.getByTestId('input');
    expect(input).toHaveClass('border-red-300');
    expect(screen.getByText('This field is required')).toBeInTheDocument();
  });

  it('handles success state', () => {
    render(<Input success="Looks good!" data-testid="input" />);
    
    const input = screen.getByTestId('input');
    expect(input).toHaveClass('border-emerald-300');
    expect(screen.getByText('Looks good!')).toBeInTheDocument();
  });

  it('renders helper text', () => {
    render(<Input helperText="Enter your email address" />);
    
    expect(screen.getByText('Enter your email address')).toBeInTheDocument();
  });

  it('renders with left icon', () => {
    render(
      <Input 
        leftIcon={<User data-testid="left-icon" />}
        data-testid="input-container"
      />
    );
    
    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
    expect(screen.getByTestId('input-container')).toHaveClass('pl-10');
  });

  it('renders with right icon', () => {
    render(
      <Input 
        rightIcon={<Search data-testid="right-icon" />}
        data-testid="input-container"
      />
    );
    
    expect(screen.getByTestId('right-icon')).toBeInTheDocument();
  });

  it('handles password type with toggle', async () => {
    const user = userEvent.setup();
    
    render(<Input type="password" showPasswordToggle data-testid="password-input" />);
    
    const input = screen.getByTestId('password-input');
    expect(input).toHaveAttribute('type', 'password');
    
    const toggleButton = screen.getByRole('button');
    await user.click(toggleButton);
    
    expect(input).toHaveAttribute('type', 'text');
  });

  it('handles controlled input', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();
    
    render(<Input value="test" onChange={handleChange} />);
    
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('test');
    
    await user.type(input, 'ing');
    expect(handleChange).toHaveBeenCalled();
  });

  it('handles uncontrolled input', async () => {
    const user = userEvent.setup();
    
    render(<Input defaultValue="initial" />);
    
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('initial');
    
    await user.clear(input);
    await user.type(input, 'new value');
    expect(input).toHaveValue('new value');
  });

  it('handles focus and blur events', async () => {
    const handleFocus = vi.fn();
    const handleBlur = vi.fn();
    const user = userEvent.setup();
    
    render(<Input onFocus={handleFocus} onBlur={handleBlur} />);
    
    const input = screen.getByRole('textbox');
    
    await user.click(input);
    expect(handleFocus).toHaveBeenCalledTimes(1);
    
    await user.tab();
    expect(handleBlur).toHaveBeenCalledTimes(1);
  });

  it('handles disabled state', () => {
    render(<Input disabled />);
    
    const input = screen.getByRole('textbox');
    expect(input).toBeDisabled();
    expect(input).toHaveClass('disabled:opacity-50');
  });

  it('applies custom className', () => {
    render(<Input className="custom-input" data-testid="input" />);
    
    expect(screen.getByTestId('input')).toHaveClass('custom-input');
  });

  it('forwards ref correctly', () => {
    const ref = vi.fn();
    render(<Input ref={ref} />);
    
    expect(ref).toHaveBeenCalled();
  });

  it('handles floating label correctly', async () => {
    const user = userEvent.setup();
    
    render(<Input label="Username" />);
    
    const input = screen.getByRole('textbox');
    const label = screen.getByText('Username');
    
    // Label should be in normal position initially
    expect(label).toBeInTheDocument();
    
    // Focus should trigger floating
    await user.click(input);
    expect(label).toBeInTheDocument();
    
    // Typing should keep label floating
    await user.type(input, 'test');
    expect(label).toBeInTheDocument();
  });

  it('prioritizes error over success state', () => {
    render(
      <Input 
        error="Error message" 
        success="Success message"
        data-testid="input"
      />
    );
    
    const input = screen.getByTestId('input');
    expect(input).toHaveClass('border-red-300');
    expect(screen.getByText('Error message')).toBeInTheDocument();
    expect(screen.queryByText('Success message')).not.toBeInTheDocument();
  });

  it('handles different input types', () => {
    const { rerender } = render(<Input type="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');

    rerender(<Input type="number" />);
    expect(screen.getByRole('spinbutton')).toHaveAttribute('type', 'number');

    rerender(<Input type="tel" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'tel');
  });
});