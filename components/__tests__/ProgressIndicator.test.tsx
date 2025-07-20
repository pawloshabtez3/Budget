import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ProgressIndicator } from '../ProgressIndicator';

const mockSteps = [
  { id: 'step1', title: 'Step 1', description: 'First step', completed: true },
  { id: 'step2', title: 'Step 2', description: 'Second step', completed: false },
  { id: 'step3', title: 'Step 3', description: 'Third step', completed: false },
];

describe('ProgressIndicator Component', () => {
  it('renders horizontal progress indicator by default', () => {
    render(<ProgressIndicator steps={mockSteps} currentStep={0} />);

    expect(screen.getByText('Step 1')).toBeInTheDocument();
    expect(screen.getByText('Step 2')).toBeInTheDocument();
    expect(screen.getByText('Step 3')).toBeInTheDocument();
  });

  it('shows correct progress percentage', () => {
    render(<ProgressIndicator steps={mockSteps} currentStep={1} />);

    // Check that progress bar shows correct width (step 2 of 3 = 66.67%)
    const progressBar = document.querySelector('.bg-indigo-600');
    expect(progressBar).toHaveStyle({ width: '66.66666666666666%' });
  });

  it('renders vertical variant correctly', () => {
    render(
      <ProgressIndicator 
        steps={mockSteps} 
        currentStep={1} 
        variant="vertical" 
      />
    );

    expect(screen.getByText('Step 1')).toBeInTheDocument();
    expect(screen.getByText('First step')).toBeInTheDocument();
  });

  it('renders circular variant with percentage', () => {
    render(
      <ProgressIndicator 
        steps={mockSteps} 
        currentStep={1} 
        variant="circular" 
      />
    );

    expect(screen.getByText('67%')).toBeInTheDocument();
    expect(screen.getByText('Complete')).toBeInTheDocument();
  });

  it('hides labels when showLabels is false', () => {
    render(
      <ProgressIndicator 
        steps={mockSteps} 
        currentStep={1} 
        showLabels={false} 
      />
    );

    expect(screen.queryByText('Step 1')).not.toBeInTheDocument();
    expect(screen.queryByText('Step 2')).not.toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <ProgressIndicator 
        steps={mockSteps} 
        currentStep={1} 
        className="custom-progress" 
      />
    );

    expect(container.firstChild).toHaveClass('custom-progress');
  });

  it('shows completed steps with check icons', () => {
    render(<ProgressIndicator steps={mockSteps} currentStep={2} />);

    // First step should be completed and show check icon
    const completedSteps = document.querySelectorAll('.bg-emerald-500');
    expect(completedSteps).toHaveLength(2); // Steps 0 and 1 are completed
  });

  it('highlights current step', () => {
    render(<ProgressIndicator steps={mockSteps} currentStep={1} />);

    // Current step should have ring styling
    const currentStep = document.querySelector('.ring-4.ring-indigo-200');
    expect(currentStep).toBeInTheDocument();
  });
});