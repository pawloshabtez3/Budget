import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FeatureHighlight, useFeatureHighlights } from '../FeatureHighlight';

// Mock createPortal
vi.mock('react-dom', async () => {
  const actual = await vi.importActual('react-dom');
  return {
    ...actual,
    createPortal: (children: React.ReactNode) => children,
  };
});

describe('FeatureHighlight Component', () => {
  beforeEach(() => {
    // Create a target element for testing
    const targetElement = document.createElement('div');
    targetElement.id = 'test-target';
    targetElement.textContent = 'Target Element';
    document.body.appendChild(targetElement);

    // Mock getBoundingClientRect
    targetElement.getBoundingClientRect = vi.fn(() => ({
      left: 100,
      top: 100,
      width: 200,
      height: 50,
      right: 300,
      bottom: 150,
      x: 100,
      y: 100,
      toJSON: vi.fn(),
    }));
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('does not render when not active', () => {
    render(
      <FeatureHighlight
        isActive={false}
        targetSelector="#test-target"
        title="Test Feature"
        description="This is a test feature"
      />
    );

    expect(screen.queryByText('Test Feature')).not.toBeInTheDocument();
  });

  it('renders tooltip when active and target exists', () => {
    render(
      <FeatureHighlight
        isActive={true}
        targetSelector="#test-target"
        title="Test Feature"
        description="This is a test feature"
      />
    );

    expect(screen.getByText('Test Feature')).toBeInTheDocument();
    expect(screen.getByText('This is a test feature')).toBeInTheDocument();
  });

  it('shows step information when provided', () => {
    render(
      <FeatureHighlight
        isActive={true}
        targetSelector="#test-target"
        title="Test Feature"
        description="This is a test feature"
        step={2}
        totalSteps={5}
      />
    );

    expect(screen.getByText('Step 2 of 5')).toBeInTheDocument();
  });

  it('calls onNext when next button is clicked', () => {
    const onNext = vi.fn();
    
    render(
      <FeatureHighlight
        isActive={true}
        targetSelector="#test-target"
        title="Test Feature"
        description="This is a test feature"
        onNext={onNext}
      />
    );

    const nextButton = screen.getByText('Next');
    fireEvent.click(nextButton);

    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('calls onSkip when skip button is clicked', () => {
    const onSkip = vi.fn();
    
    render(
      <FeatureHighlight
        isActive={true}
        targetSelector="#test-target"
        title="Test Feature"
        description="This is a test feature"
        onSkip={onSkip}
      />
    );

    const skipButton = screen.getByText('Skip Tour');
    fireEvent.click(skipButton);

    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    
    render(
      <FeatureHighlight
        isActive={true}
        targetSelector="#test-target"
        title="Test Feature"
        description="This is a test feature"
        onClose={onClose}
      />
    );

    const closeButton = screen.getByRole('button', { name: '' }); // X button
    fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('hides skip button when showSkip is false', () => {
    render(
      <FeatureHighlight
        isActive={true}
        targetSelector="#test-target"
        title="Test Feature"
        description="This is a test feature"
        showSkip={false}
      />
    );

    expect(screen.queryByText('Skip Tour')).not.toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(
      <FeatureHighlight
        isActive={true}
        targetSelector="#test-target"
        title="Test Feature"
        description="This is a test feature"
        className="custom-highlight"
      />
    );

    const tooltip = screen.getByText('Test Feature').closest('div');
    expect(tooltip).toHaveClass('custom-highlight');
  });
});

describe('useFeatureHighlights Hook', () => {
  const mockHighlights = [
    {
      id: 'highlight1',
      targetSelector: '#target1',
      title: 'Feature 1',
      description: 'Description 1',
    },
    {
      id: 'highlight2',
      targetSelector: '#target2',
      title: 'Feature 2',
      description: 'Description 2',
    },
  ];

  it('initializes with correct default state', () => {
    const TestComponent = () => {
      const highlights = useFeatureHighlights(mockHighlights);
      
      return (
        <div>
          <div data-testid="is-active">{highlights.isActive.toString()}</div>
          <div data-testid="current-highlight">{highlights.currentHighlight?.title || 'none'}</div>
        </div>
      );
    };

    render(<TestComponent />);

    expect(screen.getByTestId('is-active')).toHaveTextContent('false');
    expect(screen.getByTestId('current-highlight')).toHaveTextContent('none');
  });

  it('starts tour correctly', () => {
    const TestComponent = () => {
      const highlights = useFeatureHighlights(mockHighlights);
      
      return (
        <div>
          <button onClick={highlights.startTour}>Start Tour</button>
          <div data-testid="is-active">{highlights.isActive.toString()}</div>
          <div data-testid="current-highlight">{highlights.currentHighlight?.title || 'none'}</div>
          <div data-testid="step">{highlights.step}</div>
        </div>
      );
    };

    render(<TestComponent />);

    fireEvent.click(screen.getByText('Start Tour'));

    expect(screen.getByTestId('is-active')).toHaveTextContent('true');
    expect(screen.getByTestId('current-highlight')).toHaveTextContent('Feature 1');
    expect(screen.getByTestId('step')).toHaveTextContent('1');
  });

  it('advances to next highlight', () => {
    const TestComponent = () => {
      const highlights = useFeatureHighlights(mockHighlights);
      
      return (
        <div>
          <button onClick={highlights.startTour}>Start Tour</button>
          <button onClick={highlights.nextHighlight}>Next</button>
          <div data-testid="current-highlight">{highlights.currentHighlight?.title || 'none'}</div>
          <div data-testid="step">{highlights.step}</div>
        </div>
      );
    };

    render(<TestComponent />);

    fireEvent.click(screen.getByText('Start Tour'));
    fireEvent.click(screen.getByText('Next'));

    expect(screen.getByTestId('current-highlight')).toHaveTextContent('Feature 2');
    expect(screen.getByTestId('step')).toHaveTextContent('2');
  });

  it('ends tour when reaching last highlight', () => {
    const TestComponent = () => {
      const highlights = useFeatureHighlights(mockHighlights);
      
      return (
        <div>
          <button onClick={highlights.startTour}>Start Tour</button>
          <button onClick={highlights.nextHighlight}>Next</button>
          <div data-testid="is-active">{highlights.isActive.toString()}</div>
          <div data-testid="current-highlight">{highlights.currentHighlight?.title || 'none'}</div>
        </div>
      );
    };

    render(<TestComponent />);

    fireEvent.click(screen.getByText('Start Tour'));
    fireEvent.click(screen.getByText('Next')); // Go to second highlight
    fireEvent.click(screen.getByText('Next')); // End tour

    expect(screen.getByTestId('is-active')).toHaveTextContent('false');
    expect(screen.getByTestId('current-highlight')).toHaveTextContent('none');
  });
});