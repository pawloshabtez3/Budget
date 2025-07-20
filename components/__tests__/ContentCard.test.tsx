import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContentCard } from '../ContentCard';
import { FileText } from 'lucide-react';

describe('ContentCard Component', () => {
  it('renders with required props', () => {
    render(<ContentCard title="Article Title" />);
    
    expect(screen.getByText('Article Title')).toBeInTheDocument();
  });

  it('renders with description', () => {
    render(
      <ContentCard 
        title="Blog Post" 
        description="This is a sample blog post description"
      />
    );
    
    expect(screen.getByText('Blog Post')).toBeInTheDocument();
    expect(screen.getByText('This is a sample blog post description')).toBeInTheDocument();
  });

  it('renders with icon', () => {
    render(
      <ContentCard 
        title="Document" 
        icon={FileText}
        data-testid="content-card"
      />
    );
    
    const card = screen.getByTestId('content-card');
    const icon = card.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });

  it('renders with image', () => {
    render(
      <ContentCard 
        title="Image Post" 
        image="/test-image.jpg"
        imageAlt="Test image"
      />
    );
    
    const image = screen.getByRole('img', { name: 'Test image' });
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', '/test-image.jpg');
  });

  it('uses title as alt text when imageAlt is not provided', () => {
    render(
      <ContentCard 
        title="Image Post" 
        image="/test-image.jpg"
      />
    );
    
    const image = screen.getByRole('img', { name: 'Image Post' });
    expect(image).toBeInTheDocument();
  });

  it('renders with content', () => {
    const content = <p>This is the main content of the card.</p>;
    
    render(
      <ContentCard 
        title="Content Card" 
        content={content}
      />
    );
    
    expect(screen.getByText('This is the main content of the card.')).toBeInTheDocument();
  });

  it('renders with footer', () => {
    const footer = <button>Read More</button>;
    
    render(
      <ContentCard 
        title="Card with Footer" 
        footer={footer}
      />
    );
    
    expect(screen.getByRole('button', { name: 'Read More' })).toBeInTheDocument();
  });

  it('renders with tags', () => {
    render(
      <ContentCard 
        title="Tagged Post" 
        tags={['React', 'TypeScript', 'Testing']}
      />
    );
    
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(screen.getByText('Testing')).toBeInTheDocument();
  });

  it('renders menu button when showMenu is true', async () => {
    const handleMenuClick = vi.fn();
    const user = userEvent.setup();
    
    render(
      <ContentCard 
        title="Card with Menu" 
        showMenu
        onMenuClick={handleMenuClick}
      />
    );
    
    const menuButton = screen.getByRole('button');
    expect(menuButton).toBeInTheDocument();
    
    await user.click(menuButton);
    expect(handleMenuClick).toHaveBeenCalledTimes(1);
  });

  it('renders different variants correctly', () => {
    const { rerender } = render(
      <ContentCard title="Test" variant="primary" data-testid="card" />
    );
    expect(screen.getByTestId('card')).toBeInTheDocument();

    rerender(<ContentCard title="Test" variant="success" data-testid="card" />);
    expect(screen.getByTestId('card')).toBeInTheDocument();

    rerender(<ContentCard title="Test" variant="warning" data-testid="card" />);
    expect(screen.getByTestId('card')).toBeInTheDocument();

    rerender(<ContentCard title="Test" variant="error" data-testid="card" />);
    expect(screen.getByTestId('card')).toBeInTheDocument();
  });

  it('renders with gradient background', () => {
    render(
      <ContentCard 
        title="Gradient Card" 
        gradient 
        variant="primary"
        data-testid="gradient-card"
      />
    );
    
    const card = screen.getByTestId('gradient-card');
    expect(card).toHaveClass('from-indigo-500');
  });

  it('renders featured card with badge', () => {
    render(
      <ContentCard 
        title="Featured Post" 
        featured
        data-testid="featured-card"
      />
    );
    
    const card = screen.getByTestId('featured-card');
    expect(card).toHaveClass('ring-2');
    expect(screen.getByText('Featured')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(
      <ContentCard 
        title="Custom" 
        className="custom-content-card"
        data-testid="custom-card"
      />
    );
    
    expect(screen.getByTestId('custom-card')).toHaveClass('custom-content-card');
  });

  it('renders complete card with all features', () => {
    const content = <p>Rich content here</p>;
    const footer = <span>Footer content</span>;
    
    render(
      <ContentCard 
        title="Complete Card"
        description="Full featured card"
        icon={FileText}
        image="/image.jpg"
        imageAlt="Card image"
        content={content}
        footer={footer}
        tags={['Feature', 'Complete']}
        showMenu
        onMenuClick={vi.fn()}
        featured
        gradient
        variant="primary"
      />
    );
    
    expect(screen.getByText('Complete Card')).toBeInTheDocument();
    expect(screen.getByText('Full featured card')).toBeInTheDocument();
    expect(screen.getByText('Rich content here')).toBeInTheDocument();
    expect(screen.getByText('Footer content')).toBeInTheDocument();
    expect(screen.getByText('Feature')).toBeInTheDocument();
    expect(screen.getByText('Complete')).toBeInTheDocument();
    expect(screen.getByText('Featured')).toBeInTheDocument();
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});