// Accessibility utility functions and constants

import React from 'react';
import { JSX } from 'react/jsx-runtime';

/**
 * ARIA roles for common UI patterns
 */
export const ARIA_ROLES = {
  // Navigation
  navigation: 'navigation',
  menubar: 'menubar',
  menu: 'menu',
  menuitem: 'menuitem',
  
  // Forms
  form: 'form',
  group: 'group',
  radiogroup: 'radiogroup',
  
  // Interactive
  button: 'button',
  link: 'link',
  tab: 'tab',
  tablist: 'tablist',
  tabpanel: 'tabpanel',
  
  // Content
  main: 'main',
  article: 'article',
  section: 'section',
  banner: 'banner',
  contentinfo: 'contentinfo',
  complementary: 'complementary',
  
  // Lists
  list: 'list',
  listitem: 'listitem',
  
  // Status
  alert: 'alert',
  status: 'status',
  log: 'log',
  
  // Dialogs
  dialog: 'dialog',
  alertdialog: 'alertdialog',
  
  // Presentation
  presentation: 'presentation',
  none: 'none',
} as const;

/**
 * ARIA properties for enhanced accessibility
 */
export const ARIA_PROPS = {
  // Labels and descriptions
  label: 'aria-label',
  labelledby: 'aria-labelledby',
  describedby: 'aria-describedby',
  
  // States
  expanded: 'aria-expanded',
  selected: 'aria-selected',
  checked: 'aria-checked',
  pressed: 'aria-pressed',
  hidden: 'aria-hidden',
  disabled: 'aria-disabled',
  
  // Properties
  haspopup: 'aria-haspopup',
  controls: 'aria-controls',
  owns: 'aria-owns',
  activedescendant: 'aria-activedescendant',
  
  // Live regions
  live: 'aria-live',
  atomic: 'aria-atomic',
  relevant: 'aria-relevant',
  
  // Values
  valuemin: 'aria-valuemin',
  valuemax: 'aria-valuemax',
  valuenow: 'aria-valuenow',
  valuetext: 'aria-valuetext',
  
  // Position
  posinset: 'aria-posinset',
  setsize: 'aria-setsize',
  level: 'aria-level',
} as const;

/**
 * Keyboard navigation constants
 */
export const KEYBOARD_KEYS = {
  ENTER: 'Enter',
  SPACE: ' ',
  ESCAPE: 'Escape',
  TAB: 'Tab',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
  HOME: 'Home',
  END: 'End',
  PAGE_UP: 'PageUp',
  PAGE_DOWN: 'PageDown',
} as const;

/**
 * Screen reader text utility
 */
export function createScreenReaderText(text: string): JSX.Element {
  return React.createElement('span', { className: 'sr-only' }, text);
}

/**
 * Generate unique ID for accessibility relationships
 */
export function generateId(prefix: string = 'a11y'): string {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create ARIA attributes object
 */
export function createAriaAttributes(attributes: Record<string, any>): Record<string, any> {
  const ariaAttributes: Record<string, any> = {};
  
  Object.entries(attributes).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      ariaAttributes[`aria-${key}`] = value;
    }
  });
  
  return ariaAttributes;
}

/**
 * Keyboard event handler utility
 */
export function handleKeyboardNavigation(
  event: React.KeyboardEvent,
  handlers: Partial<Record<keyof typeof KEYBOARD_KEYS, (event: React.KeyboardEvent) => void>>
): void {
  const key = event.key;
  const handler = Object.entries(KEYBOARD_KEYS).find(([, value]) => value === key)?.[0] as keyof typeof KEYBOARD_KEYS;
  
  if (handler && handlers[handler]) {
    event.preventDefault();
    handlers[handler]!(event);
  }
}

/**
 * Focus management utilities
 */
export const focusUtils = {
  /**
   * Set focus to element by ID
   */
  focusById(id: string): void {
    const element = document.getElementById(id);
    if (element) {
      element.focus();
    }
  },
  
  /**
   * Set focus to first focusable element in container
   */
  focusFirst(container: HTMLElement): void {
    const focusableElements = this.getFocusableElements(container);
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }
  },
  
  /**
   * Set focus to last focusable element in container
   */
  focusLast(container: HTMLElement): void {
    const focusableElements = this.getFocusableElements(container);
    if (focusableElements.length > 0) {
      focusableElements[focusableElements.length - 1].focus();
    }
  },
  
  /**
   * Get all focusable elements in container
   */
  getFocusableElements(container: HTMLElement): HTMLElement[] {
    const focusableSelectors = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
      '[contenteditable="true"]',
    ].join(', ');
    
    return Array.from(container.querySelectorAll(focusableSelectors)) as HTMLElement[];
  },
  
  /**
   * Trap focus within container
   */
  trapFocus(container: HTMLElement, event: KeyboardEvent): void {
    if (event.key !== KEYBOARD_KEYS.TAB) return;
    
    const focusableElements = this.getFocusableElements(container);
    if (focusableElements.length === 0) return;
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    if (event.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  },
};

/**
 * Announce to screen readers
 */
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
  const announcement = document.createElement('div');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;
  
  document.body.appendChild(announcement);
  
  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

/**
 * Color contrast utilities
 */
export const colorContrast = {
  /**
   * Calculate relative luminance of a color
   */
  getLuminance(hex: string): number {
    // Remove # if present
    const color = hex.replace('#', '');
    
    // Convert to RGB
    const r = parseInt(color.substr(0, 2), 16) / 255;
    const g = parseInt(color.substr(2, 2), 16) / 255;
    const b = parseInt(color.substr(4, 2), 16) / 255;
    
    // Apply gamma correction
    const sRGB = [r, g, b].map(c => {
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    
    // Calculate luminance
    return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
  },
  
  /**
   * Calculate contrast ratio between two colors
   */
  getContrastRatio(color1: string, color2: string): number {
    const lum1 = this.getLuminance(color1);
    const lum2 = this.getLuminance(color2);
    
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    
    return (brightest + 0.05) / (darkest + 0.05);
  },
  
  /**
   * Check if color combination meets WCAG contrast requirements
   */
  meetsWCAG(foreground: string, background: string, level: 'AA' | 'AAA' = 'AA', size: 'normal' | 'large' = 'normal'): boolean {
    const ratio = this.getContrastRatio(foreground, background);
    
    if (level === 'AAA') {
      return size === 'large' ? ratio >= 4.5 : ratio >= 7;
    } else {
      return size === 'large' ? ratio >= 3 : ratio >= 4.5;
    }
  },
};

/**
 * High contrast mode detection and utilities
 */
export const highContrastMode = {
  /**
   * Detect if high contrast mode is enabled
   */
  isEnabled(): boolean {
    // Check for Windows high contrast mode
    if (window.matchMedia) {
      return window.matchMedia('(prefers-contrast: high)').matches ||
             window.matchMedia('(-ms-high-contrast: active)').matches;
    }
    return false;
  },
  
  /**
   * Add high contrast mode listener
   */
  addListener(callback: (enabled: boolean) => void): () => void {
    if (!window.matchMedia) return () => {};
    
    const mediaQuery = window.matchMedia('(prefers-contrast: high)');
    const handler = (e: MediaQueryListEvent) => callback(e.matches);
    
    mediaQuery.addEventListener('change', handler);
    
    // Return cleanup function
    return () => mediaQuery.removeEventListener('change', handler);
  },
  
  /**
   * Get high contrast styles
   */
  getStyles(): React.CSSProperties {
    return {
      '--color-primary-500': '#0000ff',
      '--color-success-500': '#008000',
      '--color-warning-500': '#ff8c00',
      '--color-error-500': '#ff0000',
      '--theme-text': '#000000',
      '--theme-background': '#ffffff',
      '--theme-border': '#000000',
      filter: 'contrast(150%)',
    };
  },
};

/**
 * Reduced motion utilities
 */
export const reducedMotion = {
  /**
   * Check if user prefers reduced motion
   */
  isPreferred(): boolean {
    if (window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  },
  
  /**
   * Add reduced motion listener
   */
  addListener(callback: (reduced: boolean) => void): () => void {
    if (!window.matchMedia) return () => {};
    
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => callback(e.matches);
    
    mediaQuery.addEventListener('change', handler);
    
    return () => mediaQuery.removeEventListener('change', handler);
  },
};

/**
 * Skip link utility - returns props for skip link component
 */
export function createSkipLinkProps(targetId: string, text: string = 'Skip to main content') {
  return {
    href: `#${targetId}`,
    className: "sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary-600 focus:text-white focus:rounded-md focus:shadow-lg",
    style: {
      position: 'absolute' as const,
      left: '-9999px',
      zIndex: 9999,
    },
    onFocus: (e: React.FocusEvent<HTMLAnchorElement>) => {
      e.currentTarget.style.position = 'fixed';
      e.currentTarget.style.top = '1rem';
      e.currentTarget.style.left = '1rem';
    },
    onBlur: (e: React.FocusEvent<HTMLAnchorElement>) => {
      e.currentTarget.style.position = 'absolute';
      e.currentTarget.style.left = '-9999px';
    },
    children: text,
  };
}