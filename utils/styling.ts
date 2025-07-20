// Styling utility functions for consistent design system usage

import { type ClassValue, clsx } from 'clsx';
import { colors, spacing, borderRadius, shadows, animation } from '../design-tokens';

/**
 * Utility function to combine class names conditionally
 * Uses clsx for better conditional class handling
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Get color value from design tokens
 */
export function getColor(colorPath: string): string {
  const parts = colorPath.split('.');
  let current: any = colors;
  
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      console.warn(`Color path "${colorPath}" not found in design tokens`);
      return colorPath; // Return original if not found
    }
  }
  
  return typeof current === 'string' ? current : colorPath;
}

/**
 * Get spacing value from design tokens
 */
export function getSpacing(key: keyof typeof spacing): string {
  return spacing[key];
}

/**
 * Get border radius value from design tokens
 */
export function getBorderRadius(key: keyof typeof borderRadius): string {
  return borderRadius[key];
}

/**
 * Get shadow value from design tokens
 */
export function getShadow(key: keyof typeof shadows): string {
  return shadows[key];
}

/**
 * Get animation duration from design tokens
 */
export function getDuration(key: keyof typeof animation.duration): string {
  return animation.duration[key];
}

/**
 * Get animation easing from design tokens
 */
export function getEasing(key: keyof typeof animation.easing): string {
  return animation.easing[key];
}

/**
 * Create CSS custom property reference
 */
export function cssVar(property: string): string {
  return `var(--${property})`;
}

/**
 * Generate responsive styles object
 */
export function responsive(styles: {
  base?: React.CSSProperties;
  sm?: React.CSSProperties;
  md?: React.CSSProperties;
  lg?: React.CSSProperties;
  xl?: React.CSSProperties;
}): React.CSSProperties {
  const { base = {}, sm, md, lg, xl } = styles;
  
  // Start with base styles
  let responsiveStyles: React.CSSProperties = { ...base };
  
  // Add media queries for larger screens
  if (sm || md || lg || xl) {
    // Note: This is a simplified version. In a real implementation,
    // you might want to use a CSS-in-JS solution that supports media queries
    console.warn('Responsive styles utility needs CSS-in-JS solution for media queries');
  }
  
  return responsiveStyles;
}

/**
 * Create glassmorphism effect styles
 */
export function glassmorphism(options: {
  blur?: number;
  opacity?: number;
  border?: boolean;
} = {}): React.CSSProperties {
  const { blur = 10, opacity = 0.1, border = true } = options;
  
  return {
    background: `rgba(255, 255, 255, ${opacity})`,
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    ...(border && {
      border: '1px solid rgba(255, 255, 255, 0.2)',
    }),
  };
}

/**
 * Create gradient background styles
 */
export function gradientBackground(
  direction: string = '135deg',
  colors: string[]
): React.CSSProperties {
  if (colors.length < 2) {
    console.warn('Gradient requires at least 2 colors');
    return {};
  }
  
  const colorStops = colors.map((color, index) => {
    const percentage = (index / (colors.length - 1)) * 100;
    return `${color} ${percentage}%`;
  }).join(', ');
  
  return {
    background: `linear-gradient(${direction}, ${colorStops})`,
  };
}

/**
 * Create card styles with consistent design
 */
export function cardStyles(variant: 'default' | 'elevated' | 'outlined' = 'default'): React.CSSProperties {
  const baseStyles: React.CSSProperties = {
    backgroundColor: cssVar('theme-surface'),
    borderRadius: getBorderRadius('xl'),
    padding: getSpacing(6),
    transition: `all ${getDuration('normal')} ${getEasing('out')}`,
  };
  
  switch (variant) {
    case 'elevated':
      return {
        ...baseStyles,
        boxShadow: getShadow('lg'),
      };
    
    case 'outlined':
      return {
        ...baseStyles,
        border: `1px solid ${cssVar('theme-border')}`,
        boxShadow: getShadow('sm'),
      };
    
    default:
      return {
        ...baseStyles,
        boxShadow: getShadow('md'),
      };
  }
}

/**
 * Create button styles with variants
 */
export function buttonStyles(
  variant: 'primary' | 'secondary' | 'outline' | 'ghost' = 'primary',
  size: 'sm' | 'md' | 'lg' = 'md'
): React.CSSProperties {
  const sizeStyles = {
    sm: {
      padding: `${getSpacing(2)} ${getSpacing(3)}`,
      fontSize: cssVar('font-size-sm'),
      borderRadius: getBorderRadius('md'),
    },
    md: {
      padding: `${getSpacing(3)} ${getSpacing(4)}`,
      fontSize: cssVar('font-size-base'),
      borderRadius: getBorderRadius('lg'),
    },
    lg: {
      padding: `${getSpacing(4)} ${getSpacing(6)}`,
      fontSize: cssVar('font-size-lg'),
      borderRadius: getBorderRadius('xl'),
    },
  };
  
  const baseStyles: React.CSSProperties = {
    ...sizeStyles[size],
    fontFamily: cssVar('font-family-primary'),
    fontWeight: cssVar('font-weight-medium'),
    border: 'none',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: getSpacing(2),
    transition: `all ${getDuration('normal')} ${getEasing('out')}`,
    textDecoration: 'none',
    outline: 'none',
  };
  
  switch (variant) {
    case 'primary':
      return {
        ...baseStyles,
        background: cssVar('gradient-primary'),
        color: 'white',
      };
    
    case 'secondary':
      return {
        ...baseStyles,
        backgroundColor: cssVar('theme-surface-variant'),
        color: cssVar('theme-text'),
      };
    
    case 'outline':
      return {
        ...baseStyles,
        backgroundColor: 'transparent',
        color: cssVar('color-primary-600'),
        border: `1px solid ${cssVar('color-primary-300')}`,
      };
    
    case 'ghost':
      return {
        ...baseStyles,
        backgroundColor: 'transparent',
        color: cssVar('theme-text-secondary'),
      };
    
    default:
      return baseStyles;
  }
}

/**
 * Create input styles with consistent design
 */
export function inputStyles(
  variant: 'default' | 'filled' | 'outlined' = 'default',
  state: 'default' | 'error' | 'success' = 'default'
): React.CSSProperties {
  const baseStyles: React.CSSProperties = {
    fontFamily: cssVar('font-family-primary'),
    fontSize: cssVar('font-size-base'),
    padding: `${getSpacing(3)} ${getSpacing(4)}`,
    borderRadius: getBorderRadius('lg'),
    transition: `all ${getDuration('normal')} ${getEasing('out')}`,
    outline: 'none',
    width: '100%',
  };
  
  const stateColors = {
    default: {
      border: cssVar('theme-border'),
      focus: cssVar('color-primary-500'),
    },
    error: {
      border: cssVar('color-error-300'),
      focus: cssVar('color-error-500'),
    },
    success: {
      border: cssVar('color-success-300'),
      focus: cssVar('color-success-500'),
    },
  };
  
  switch (variant) {
    case 'filled':
      return {
        ...baseStyles,
        backgroundColor: cssVar('theme-surface-variant'),
        border: 'none',
        color: cssVar('theme-text'),
      };
    
    case 'outlined':
      return {
        ...baseStyles,
        backgroundColor: 'transparent',
        border: `1px solid ${stateColors[state].border}`,
        color: cssVar('theme-text'),
      };
    
    default:
      return {
        ...baseStyles,
        backgroundColor: cssVar('theme-surface'),
        border: `1px solid ${stateColors[state].border}`,
        color: cssVar('theme-text'),
      };
  }
}

/**
 * Format currency with consistent styling
 */
export function formatCurrencyDisplay(
  amount: number,
  options: {
    showSign?: boolean;
    colorCode?: boolean;
  } = {}
): {
  value: string;
  className?: string;
  style?: React.CSSProperties;
} {
  const { showSign = false, colorCode = false } = options;
  
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(Math.abs(amount));
  
  const sign = amount >= 0 ? '+' : '-';
  const value = showSign ? `${sign}${formatted}` : formatted;
  
  let style: React.CSSProperties = {
    fontFamily: cssVar('font-family-mono'),
    fontWeight: cssVar('font-weight-medium'),
  };
  
  if (colorCode) {
    style.color = amount >= 0 
      ? cssVar('color-success-600') 
      : cssVar('color-error-600');
  }
  
  return { value, style };
}

/**
 * Create animation keyframes (for use with CSS-in-JS solutions)
 */
export const animations = {
  fadeIn: {
    from: { opacity: 0 },
    to: { opacity: 1 },
  },
  
  slideUp: {
    from: { transform: 'translateY(20px)', opacity: 0 },
    to: { transform: 'translateY(0)', opacity: 1 },
  },
  
  slideDown: {
    from: { transform: 'translateY(-20px)', opacity: 0 },
    to: { transform: 'translateY(0)', opacity: 1 },
  },
  
  scaleIn: {
    from: { transform: 'scale(0.9)', opacity: 0 },
    to: { transform: 'scale(1)', opacity: 1 },
  },
  
  pulse: {
    '0%': { transform: 'scale(1)' },
    '50%': { transform: 'scale(1.05)' },
    '100%': { transform: 'scale(1)' },
  },
  
  bounce: {
    '0%, 20%, 53%, 80%, 100%': { transform: 'translate3d(0,0,0)' },
    '40%, 43%': { transform: 'translate3d(0, -30px, 0)' },
    '70%': { transform: 'translate3d(0, -15px, 0)' },
    '90%': { transform: 'translate3d(0, -4px, 0)' },
  },
} as const;