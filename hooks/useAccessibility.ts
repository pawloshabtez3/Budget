// Accessibility hook for managing accessibility features

import { useState, useEffect, useCallback } from 'react';
import { highContrastMode, reducedMotion, announceToScreenReader } from '../utils/accessibility';

interface AccessibilityState {
  highContrast: boolean;
  reducedMotion: boolean;
  screenReaderEnabled: boolean;
  fontSize: 'normal' | 'large' | 'extra-large';
}

interface AccessibilityActions {
  toggleHighContrast: () => void;
  toggleReducedMotion: () => void;
  setFontSize: (size: AccessibilityState['fontSize']) => void;
  announce: (message: string, priority?: 'polite' | 'assertive') => void;
}

export function useAccessibility(): AccessibilityState & AccessibilityActions {
  const [state, setState] = useState<AccessibilityState>({
    highContrast: false,
    reducedMotion: false,
    screenReaderEnabled: false,
    fontSize: 'normal',
  });

  // Initialize accessibility state
  useEffect(() => {
    const initializeAccessibility = () => {
      setState(prev => ({
        ...prev,
        highContrast: highContrastMode.isEnabled(),
        reducedMotion: reducedMotion.isPreferred(),
        screenReaderEnabled: detectScreenReader(),
      }));
    };

    initializeAccessibility();

    // Set up listeners for system preference changes
    const highContrastCleanup = highContrastMode.addListener((enabled) => {
      setState(prev => ({ ...prev, highContrast: enabled }));
      if (enabled) {
        announceToScreenReader('High contrast mode enabled', 'polite');
      }
    });

    const reducedMotionCleanup = reducedMotion.addListener((reduced) => {
      setState(prev => ({ ...prev, reducedMotion: reduced }));
      if (reduced) {
        announceToScreenReader('Reduced motion enabled', 'polite');
      }
    });

    return () => {
      highContrastCleanup();
      reducedMotionCleanup();
    };
  }, []);

  // Apply accessibility settings to document
  useEffect(() => {
    const root = document.documentElement;
    
    // Apply high contrast mode
    if (state.highContrast) {
      root.setAttribute('data-high-contrast', 'true');
    } else {
      root.removeAttribute('data-high-contrast');
    }

    // Apply reduced motion
    if (state.reducedMotion) {
      root.setAttribute('data-reduced-motion', 'true');
    } else {
      root.removeAttribute('data-reduced-motion');
    }

    // Apply font size
    root.setAttribute('data-font-size', state.fontSize);
  }, [state.highContrast, state.reducedMotion, state.fontSize]);

  // Actions
  const toggleHighContrast = useCallback(() => {
    setState(prev => {
      const newHighContrast = !prev.highContrast;
      announceToScreenReader(
        `High contrast mode ${newHighContrast ? 'enabled' : 'disabled'}`,
        'assertive'
      );
      return { ...prev, highContrast: newHighContrast };
    });
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setState(prev => {
      const newReducedMotion = !prev.reducedMotion;
      announceToScreenReader(
        `Reduced motion ${newReducedMotion ? 'enabled' : 'disabled'}`,
        'assertive'
      );
      return { ...prev, reducedMotion: newReducedMotion };
    });
  }, []);

  const setFontSize = useCallback((size: AccessibilityState['fontSize']) => {
    setState(prev => ({ ...prev, fontSize: size }));
    announceToScreenReader(`Font size changed to ${size}`, 'polite');
  }, []);

  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    announceToScreenReader(message, priority);
  }, []);

  return {
    ...state,
    toggleHighContrast,
    toggleReducedMotion,
    setFontSize,
    announce,
  };
}

// Helper function to detect screen reader usage
function detectScreenReader(): boolean {
  // Check for common screen reader indicators
  if (typeof window === 'undefined') return false;
  
  // Check for NVDA, JAWS, or other screen readers
  const userAgent = window.navigator.userAgent.toLowerCase();
  const hasScreenReaderIndicators = 
    userAgent.includes('nvda') ||
    userAgent.includes('jaws') ||
    userAgent.includes('dragon') ||
    // Check for reduced motion as an indicator
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    // Check for high contrast as an indicator
    window.matchMedia('(prefers-contrast: high)').matches;

  return hasScreenReaderIndicators;
}