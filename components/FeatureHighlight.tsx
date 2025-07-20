import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowRight } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../utils/styling';

interface FeatureHighlightProps {
  isActive: boolean;
  targetSelector: string;
  title: string;
  description: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  onNext?: () => void;
  onSkip?: () => void;
  onClose?: () => void;
  showSkip?: boolean;
  step?: number;
  totalSteps?: number;
  className?: string;
}

export const FeatureHighlight: React.FC<FeatureHighlightProps> = ({
  isActive,
  targetSelector,
  title,
  description,
  position = 'bottom',
  onNext,
  onSkip,
  onClose,
  showSkip = true,
  step,
  totalSteps,
  className,
}) => {
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);
  const [highlightPosition, setHighlightPosition] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive) return;

    const findTarget = () => {
      const element = document.querySelector(targetSelector) as HTMLElement;
      if (element) {
        setTargetElement(element);
        updatePositions(element);
      }
    };

    // Initial find
    findTarget();

    // Set up observer for dynamic content
    const observer = new MutationObserver(findTarget);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // Update positions on scroll/resize
    const updateHandler = () => {
      if (targetElement) {
        updatePositions(targetElement);
      }
    };

    window.addEventListener('scroll', updateHandler);
    window.addEventListener('resize', updateHandler);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateHandler);
      window.removeEventListener('resize', updateHandler);
    };
  }, [isActive, targetSelector, targetElement]);

  const updatePositions = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    const padding = 8;

    // Highlight position (with padding)
    setHighlightPosition({
      x: rect.left - padding,
      y: rect.top - padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
    });

    // Tooltip position
    const tooltipWidth = 320;
    const tooltipHeight = 200; // Approximate
    const spacing = 16;

    let tooltipX = 0;
    let tooltipY = 0;

    switch (position) {
      case 'top':
        tooltipX = rect.left + rect.width / 2 - tooltipWidth / 2;
        tooltipY = rect.top - tooltipHeight - spacing;
        break;
      case 'bottom':
        tooltipX = rect.left + rect.width / 2 - tooltipWidth / 2;
        tooltipY = rect.bottom + spacing;
        break;
      case 'left':
        tooltipX = rect.left - tooltipWidth - spacing;
        tooltipY = rect.top + rect.height / 2 - tooltipHeight / 2;
        break;
      case 'right':
        tooltipX = rect.right + spacing;
        tooltipY = rect.top + rect.height / 2 - tooltipHeight / 2;
        break;
      case 'center':
        tooltipX = window.innerWidth / 2 - tooltipWidth / 2;
        tooltipY = window.innerHeight / 2 - tooltipHeight / 2;
        break;
    }

    // Keep tooltip within viewport
    const viewportPadding = 16;
    tooltipX = Math.max(viewportPadding, Math.min(tooltipX, window.innerWidth - tooltipWidth - viewportPadding));
    tooltipY = Math.max(viewportPadding, Math.min(tooltipY, window.innerHeight - tooltipHeight - viewportPadding));

    setTooltipPosition({ x: tooltipX, y: tooltipY });
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    // Only close if clicking on the overlay itself, not the tooltip
    if (e.target === overlayRef.current) {
      onClose?.();
    }
  };

  if (!isActive || !targetElement) return null;

  const overlayContent = (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50"
      onClick={handleOverlayClick}
      style={{ pointerEvents: 'auto' }}
    >
      {/* Dark overlay with cutout */}
      <div className="absolute inset-0">
        <svg width="100%" height="100%" className="absolute inset-0">
          <defs>
            <mask id="highlight-mask">
              <rect width="100%" height="100%" fill="white" />
              <rect
                x={highlightPosition.x}
                y={highlightPosition.y}
                width={highlightPosition.width}
                height={highlightPosition.height}
                rx="8"
                fill="black"
              />
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="rgba(0, 0, 0, 0.7)"
            mask="url(#highlight-mask)"
          />
        </svg>
      </div>

      {/* Highlight border */}
      <div
        className="absolute border-2 border-indigo-500 rounded-lg shadow-lg animate-pulse"
        style={{
          left: highlightPosition.x,
          top: highlightPosition.y,
          width: highlightPosition.width,
          height: highlightPosition.height,
          pointerEvents: 'none',
        }}
      />

      {/* Tooltip */}
      <div
        className={cn(
          'absolute bg-white rounded-lg shadow-xl border border-gray-200 p-6 max-w-sm',
          'animate-in fade-in-0 zoom-in-95 duration-300',
          className
        )}
        style={{
          left: tooltipPosition.x,
          top: tooltipPosition.y,
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            {step && totalSteps && (
              <div className="text-xs text-indigo-600 font-medium mb-1">
                Step {step} of {totalSteps}
              </div>
            )}
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {title}
            </h3>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors ml-2"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Description */}
        <p className="text-gray-600 mb-6 text-sm leading-relaxed">
          {description}
        </p>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            {showSkip && onSkip && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onSkip}
                className="text-gray-500 hover:text-gray-700"
              >
                Skip Tour
              </Button>
            )}
          </div>
          
          {onNext && (
            <Button
              onClick={onNext}
              size="sm"
              className="flex items-center space-x-2"
            >
              <span>Next</span>
              <ArrowRight size={16} />
            </Button>
          )}
        </div>

        {/* Progress indicator */}
        {step && totalSteps && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex space-x-1">
              {Array.from({ length: totalSteps }, (_, index) => (
                <div
                  key={index}
                  className={cn(
                    'h-1 rounded-full flex-1 transition-colors duration-200',
                    index < step ? 'bg-indigo-500' : 'bg-gray-200'
                  )}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(overlayContent, document.body);
};

// Hook for managing feature highlights tour
export const useFeatureHighlights = (highlights: Array<{
  id: string;
  targetSelector: string;
  title: string;
  description: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
}>) => {
  const [currentHighlight, setCurrentHighlight] = useState<number>(-1);
  const [isActive, setIsActive] = useState(false);

  const startTour = () => {
    setCurrentHighlight(0);
    setIsActive(true);
  };

  const nextHighlight = () => {
    if (currentHighlight < highlights.length - 1) {
      setCurrentHighlight(prev => prev + 1);
    } else {
      endTour();
    }
  };

  const skipTour = () => {
    endTour();
  };

  const endTour = () => {
    setCurrentHighlight(-1);
    setIsActive(false);
  };

  const currentHighlightData = currentHighlight >= 0 ? highlights[currentHighlight] : null;

  return {
    isActive,
    currentHighlight: currentHighlightData,
    step: currentHighlight + 1,
    totalSteps: highlights.length,
    startTour,
    nextHighlight,
    skipTour,
    endTour,
  };
};