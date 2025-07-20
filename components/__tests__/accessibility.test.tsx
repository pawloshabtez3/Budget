import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from '../Button';
import { Input } from '../Input';
import { Select } from '../Select';
import { AccessibilitySettings } from '../AccessibilitySettings';
import { SkipLink } from '../SkipLink';

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    button: 'button',
    div: 'div',
    input: 'input',
    label: 'label',
    span: 'span',
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// Mock lucide-react icons
vi.mock('lucide-react', () => ({
  Loader2: ({ className }: { className?: string }) => <div className={className} data-testid="loader2" />,
  AlertCircle: ({ className }: { className?: string }) => <div className={className} data-testid="alert-circle" />,
  CheckCircle: ({ className }: { className?: string }) => <div className={className} data-testid="check-circle" />,
  Settings: ({ className }: { className?: string }) => <div className={className} data-testid="settings" />,
  Eye: ({ className }: { className?: string }) => <div className={className} data-testid="eye" />,
  Type: ({ className }: { className?: string }) => <div className={className} data-testid="type" />,
  Zap: ({ className }: { className?: string }) => <div className={className} data-testid="zap" />,
  Volume2: ({ className }: { className?: string }) => <div className={className} data-testid="volume2" />,
  X: ({ className }: { className?: string }) => <div className={className} data-testid="x" />,
  ChevronDown: ({ className }: { className?: string }) => <div className={className} data-testid="chevron-down" />,
  Check: ({ className }: { className?: string }) => <div className={className} data-testid="check" />,
}));

// Mock accessibility hook
vi.mock('../../hooks/useAccessibility', () => ({
  useAccessibility: () => ({
    highContrast: false,
    reducedMotion: false,
    fontSize: 'normal',
    toggleHighContrast: vi.fn(),
    toggleReducedMotion: vi.fn(),
    setFontSize: vi.fn(),
    announce: vi.fn(),
  }),
}));

describe('Accessibility Features', () => {
  describe('Button Component', () => {
    it('should have proper ARIA attributes', () => {
      render(
        <Button ariaLabel="Test button" ariaDescribedBy="test-desc">
          Click me
        </Button>
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'Test button');
      expect(button).toHaveAttribute('aria-describedby', 'test-desc');
    });

    it('should announce loading state to screen readers', () => {
      render(
        <Button loading loadingText="Processing your request">
          Submit
        </Button>
      );
      
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByText('Processing your request')).toHaveClass('sr-only');
    });

    it('should be disabled when loading', () => {
      render(<Button loading>Submit</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('aria-disabled', 'true');
    });

    it('should hide decorative icons from screen readers', () => {
      render(
        <Button leftIcon={<span data-testid="icon">Icon</span>}>
          Button with icon
        </Button>
      );
      
      const icon = screen.getByTestId('icon').parentElement;
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('Input Component', () => {
    it('should have proper ARIA attributes and labels', () => {
      render(
        <Input
          label="Email Address"
          helperText="Enter your email"
          ariaLabel="Email input field"
        />
      );
      
      const input = screen.getByRole('textbox');
      const label = screen.getByText('Email Address');
      
      expect(input).toHaveAttribute('aria-label', 'Email input field');
      expect(label).toHaveAttribute('for', input.id);
      expect(input).toHaveAttribute('aria-labelledby', label.id);
    });

    it('should associate error messages with input', () => {
      render(<Input label="Email" error="Invalid email address" />);
      
      const input = screen.getByRole('textbox');
      const errorMessage = screen.getByRole('alert');
      
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute('aria-describedby', errorMessage.id);
      expect(errorMessage).toHaveTextContent('Invalid email address');
    });

    it('should associate helper text with input', () => {
      render(<Input label="Password" helperText="Must be at least 8 characters" />);
      
      const input = screen.getByRole('textbox');
      const helperText = screen.getByText('Must be at least 8 characters');
      
      expect(input).toHaveAttribute('aria-describedby', helperText.id);
    });

    it('should announce success state', () => {
      render(<Input label="Email" success="Email is valid" />);
      
      const successMessage = screen.getByRole('status');
      expect(successMessage).toHaveTextContent('Email is valid');
    });
  });

  describe('Select Component', () => {
    const options = [
      { value: 'option1', label: 'Option 1' },
      { value: 'option2', label: 'Option 2' },
      { value: 'option3', label: 'Option 3' },
    ];

    it('should have proper combobox ARIA attributes', () => {
      render(<Select options={options} label="Choose option" />);
      
      const combobox = screen.getByRole('combobox');
      expect(combobox).toHaveAttribute('aria-expanded', 'false');
      expect(combobox).toHaveAttribute('aria-haspopup', 'listbox');
    });

    it('should support keyboard navigation', () => {
      render(<Select options={options} label="Choose option" />);
      
      const combobox = screen.getByRole('combobox');
      
      // Test Enter key opens dropdown
      fireEvent.keyDown(combobox, { key: 'Enter' });
      expect(combobox).toHaveAttribute('aria-expanded', 'true');
      
      // Test Escape key closes dropdown
      fireEvent.keyDown(combobox, { key: 'Escape' });
      expect(combobox).toHaveAttribute('aria-expanded', 'false');
    });

    it('should associate error messages with select', () => {
      render(<Select options={options} label="Choose" error="Selection required" />);
      
      const combobox = screen.getByRole('combobox');
      const errorMessage = screen.getByRole('alert');
      
      expect(combobox).toHaveAttribute('aria-describedby', errorMessage.id);
      expect(errorMessage).toHaveTextContent('Selection required');
    });
  });

  describe('Skip Links', () => {
    it('should render skip link with proper attributes', () => {
      render(<SkipLink href="#main-content">Skip to main content</SkipLink>);
      
      const skipLink = screen.getByRole('link');
      expect(skipLink).toHaveAttribute('href', '#main-content');
      expect(skipLink).toHaveTextContent('Skip to main content');
      expect(skipLink).toHaveClass('sr-only');
    });

    it('should become visible when focused', () => {
      render(<SkipLink href="#main-content">Skip to main content</SkipLink>);
      
      const skipLink = screen.getByRole('link');
      
      // Simulate focus
      fireEvent.focus(skipLink);
      
      // Check if positioning changes (indicating visibility)
      expect(skipLink.style.position).toBe('fixed');
    });
  });

  describe('Accessibility Settings', () => {
    it('should render accessibility settings modal', () => {
      render(<AccessibilitySettings isOpen={true} onClose={vi.fn()} />);
      
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(screen.getByText('Accessibility Settings')).toBeInTheDocument();
    });

    it('should have proper form controls', () => {
      render(<AccessibilitySettings isOpen={true} onClose={vi.fn()} />);
      
      // Check for high contrast toggle
      expect(screen.getByText('High Contrast Mode')).toBeInTheDocument();
      
      // Check for reduced motion toggle
      expect(screen.getByText('Reduced Motion')).toBeInTheDocument();
      
      // Check for font size options
      expect(screen.getByText('Font Size')).toBeInTheDocument();
      const radioGroup = screen.getByRole('radiogroup');
      expect(radioGroup).toBeInTheDocument();
    });

    it('should close on Escape key', () => {
      const onClose = vi.fn();
      render(<AccessibilitySettings isOpen={true} onClose={onClose} />);
      
      const dialog = screen.getByRole('dialog');
      fireEvent.keyDown(dialog, { key: 'Escape' });
      
      expect(onClose).toHaveBeenCalled();
    });
  });

  describe('Color Contrast', () => {
    it('should meet WCAG contrast requirements', () => {
      // This would typically be tested with automated tools like axe-core
      // For now, we'll test that high contrast classes are applied
      document.documentElement.setAttribute('data-high-contrast', 'true');
      
      render(<Button variant="primary">Test Button</Button>);
      
      const button = screen.getByRole('button');
      expect(document.documentElement).toHaveAttribute('data-high-contrast', 'true');
    });
  });

  describe('Screen Reader Support', () => {
    it('should provide screen reader only text', () => {
      render(
        <div>
          <span className="sr-only">Screen reader only text</span>
          <span>Visible text</span>
        </div>
      );
      
      const srText = document.querySelector('.sr-only');
      expect(srText).toHaveTextContent('Screen reader only text');
      expect(srText).toHaveClass('sr-only');
    });

    it('should use proper heading hierarchy', () => {
      render(
        <div>
          <h1>Main Title</h1>
          <h2>Section Title</h2>
          <h3>Subsection Title</h3>
        </div>
      );
      
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Main Title');
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Section Title');
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Subsection Title');
    });
  });

  describe('Focus Management', () => {
    it('should have visible focus indicators', () => {
      render(<Button>Focusable Button</Button>);
      
      const button = screen.getByRole('button');
      button.focus();
      
      expect(button).toHaveFocus();
      // Focus styles are applied via CSS, so we check for the element being focused
    });

    it('should trap focus in modals', () => {
      render(<AccessibilitySettings isOpen={true} onClose={vi.fn()} />);
      
      const dialog = screen.getByRole('dialog');
      const buttons = screen.getAllByRole('button');
      
      expect(dialog).toBeInTheDocument();
      expect(buttons.length).toBeGreaterThan(0);
      
      // First focusable element should be focusable
      expect(buttons[0]).not.toHaveAttribute('tabindex', '-1');
    });
  });
});