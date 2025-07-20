import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProgressRing } from '../gamification/ProgressRing';

describe('ProgressRing', () => {
  it('renders with default props', () => {
    render(<ProgressRing progress={50} animated={false} />);
    
    // Check if percentage is displayed
    expect(screen.getByText('50%')).toBeInTheDocument();
  });
  
  it('displays custom label when provided', () => {
    render(
      <ProgressRing 
        progress={75} 
        showLabel={true} 
        label="Savings Goal" 
        animated={false}
      />
    );
    
    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByText('Savings Goal')).toBeInTheDocument();
  });
  
  it('clamps progress values to 0-100 range', () => {
    const { rerender } = render(<ProgressRing progress={150} animated={false} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
    
    rerender(<ProgressRing progress={-10} animated={false} />);
    expect(screen.getByText('0%')).toBeInTheDocument();
  });
  
  it('renders different sizes correctly', () => {
    const { container } = render(<ProgressRing progress={50} size="lg" />);
    
    // Check if the container has the correct size
    const svgElement = container.querySelector('svg');
    expect(svgElement).toHaveAttribute('width', '88');
    expect(svgElement).toHaveAttribute('height', '88');
  });
  
  it('supports custom children instead of percentage', () => {
    render(
      <ProgressRing progress={50}>
        <span>Custom Content</span>
      </ProgressRing>
    );
    
    expect(screen.getByText('Custom Content')).toBeInTheDocument();
    expect(screen.queryByText('50%')).not.toBeInTheDocument();
  });
  
  it('applies different color schemes', () => {
    const { container } = render(
      <ProgressRing progress={50} color="success" />
    );
    
    // Check if gradient is applied (this is a simplified check)
    const circles = container.querySelectorAll('circle');
    expect(circles.length).toBeGreaterThan(0);
  });
});