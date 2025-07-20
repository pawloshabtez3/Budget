import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent, 
  CardFooter 
} from '../Card';

describe('Card Components', () => {
  describe('Card', () => {
    it('renders with default props', () => {
      render(<Card>Card content</Card>);
      
      const card = screen.getByText('Card content');
      expect(card).toBeInTheDocument();
    });

    it('renders different variants correctly', () => {
      const { rerender } = render(<Card variant="default">Default</Card>);
      expect(screen.getByText('Default')).toHaveClass('bg-white');

      rerender(<Card variant="elevated">Elevated</Card>);
      expect(screen.getByText('Elevated')).toHaveClass('shadow-lg');

      rerender(<Card variant="outlined">Outlined</Card>);
      expect(screen.getByText('Outlined')).toHaveClass('border-2');

      rerender(<Card variant="glass">Glass</Card>);
      expect(screen.getByText('Glass')).toHaveClass('backdrop-blur-md');

      rerender(<Card variant="gradient">Gradient</Card>);
      expect(screen.getByText('Gradient')).toHaveClass('bg-gradient-to-br');
    });

    it('renders different sizes correctly', () => {
      const { rerender } = render(<Card size="sm">Small</Card>);
      expect(screen.getByText('Small')).toHaveClass('p-4');

      rerender(<Card size="md">Medium</Card>);
      expect(screen.getByText('Medium')).toHaveClass('p-6');

      rerender(<Card size="lg">Large</Card>);
      expect(screen.getByText('Large')).toHaveClass('p-8');

      rerender(<Card size="xl">Extra Large</Card>);
      expect(screen.getByText('Extra Large')).toHaveClass('p-10');
    });

    it('handles interactive prop', () => {
      render(<Card interactive>Interactive</Card>);
      expect(screen.getByText('Interactive')).toHaveClass('cursor-pointer');
    });

    it('applies custom className', () => {
      render(<Card className="custom-class">Custom</Card>);
      expect(screen.getByText('Custom')).toHaveClass('custom-class');
    });

    it('handles click events when interactive', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();
      
      render(<Card interactive onClick={handleClick}>Clickable</Card>);
      
      await user.click(screen.getByText('Clickable'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('CardHeader', () => {
    it('renders correctly', () => {
      render(<CardHeader>Header content</CardHeader>);
      
      const header = screen.getByText('Header content');
      expect(header).toBeInTheDocument();
      expect(header).toHaveClass('border-b');
    });

    it('applies custom className', () => {
      render(<CardHeader className="custom-header">Header</CardHeader>);
      expect(screen.getByText('Header')).toHaveClass('custom-header');
    });
  });

  describe('CardTitle', () => {
    it('renders as h3 by default', () => {
      render(<CardTitle>Title</CardTitle>);
      
      const title = screen.getByRole('heading', { level: 3 });
      expect(title).toBeInTheDocument();
      expect(title).toHaveTextContent('Title');
    });

    it('renders with different heading levels', () => {
      const { rerender } = render(<CardTitle as="h1">H1 Title</CardTitle>);
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();

      rerender(<CardTitle as="h2">H2 Title</CardTitle>);
      expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();

      rerender(<CardTitle as="h4">H4 Title</CardTitle>);
      expect(screen.getByRole('heading', { level: 4 })).toBeInTheDocument();
    });

    it('applies correct styling', () => {
      render(<CardTitle>Styled Title</CardTitle>);
      
      const title = screen.getByRole('heading');
      expect(title).toHaveClass('text-lg', 'font-semibold');
    });
  });

  describe('CardDescription', () => {
    it('renders correctly', () => {
      render(<CardDescription>Description text</CardDescription>);
      
      const description = screen.getByText('Description text');
      expect(description).toBeInTheDocument();
      expect(description).toHaveClass('text-sm');
    });

    it('applies custom className', () => {
      render(<CardDescription className="custom-desc">Description</CardDescription>);
      expect(screen.getByText('Description')).toHaveClass('custom-desc');
    });
  });

  describe('CardContent', () => {
    it('renders correctly', () => {
      render(<CardContent>Content area</CardContent>);
      
      const content = screen.getByText('Content area');
      expect(content).toBeInTheDocument();
      expect(content).toHaveClass('pt-4');
    });

    it('applies custom className', () => {
      render(<CardContent className="custom-content">Content</CardContent>);
      expect(screen.getByText('Content')).toHaveClass('custom-content');
    });
  });

  describe('CardFooter', () => {
    it('renders correctly', () => {
      render(<CardFooter>Footer content</CardFooter>);
      
      const footer = screen.getByText('Footer content');
      expect(footer).toBeInTheDocument();
      expect(footer).toHaveClass('border-t');
    });

    it('applies custom className', () => {
      render(<CardFooter className="custom-footer">Footer</CardFooter>);
      expect(screen.getByText('Footer')).toHaveClass('custom-footer');
    });
  });

  describe('Compound Card', () => {
    it('renders complete card structure', () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Card description</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Main content</p>
          </CardContent>
          <CardFooter>
            <button>Action</button>
          </CardFooter>
        </Card>
      );

      expect(screen.getByRole('heading', { name: 'Card Title' })).toBeInTheDocument();
      expect(screen.getByText('Card description')).toBeInTheDocument();
      expect(screen.getByText('Main content')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
    });
  });
});