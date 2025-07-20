// Visual consistency utilities
export const visualConsistency = {
  // Check color contrast ratios
  checkColorContrast: (foreground: string, background: string): number => {
    // Convert hex to RGB
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null;
    };

    // Calculate relative luminance
    const getLuminance = (r: number, g: number, b: number) => {
      const [rs, gs, bs] = [r, g, b].map(c => {
        c = c / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    };

    const fg = hexToRgb(foreground);
    const bg = hexToRgb(background);

    if (!fg || !bg) return 0;

    const fgLum = getLuminance(fg.r, fg.g, fg.b);
    const bgLum = getLuminance(bg.r, bg.g, bg.b);

    const brightest = Math.max(fgLum, bgLum);
    const darkest = Math.min(fgLum, bgLum);

    return (brightest + 0.05) / (darkest + 0.05);
  },

  // Validate design tokens consistency
  validateDesignTokens: () => {
    const issues: string[] = [];

    // Check if CSS custom properties are defined
    const root = document.documentElement;
    const computedStyle = getComputedStyle(root);

    const requiredTokens = [
      '--color-primary',
      '--color-secondary',
      '--color-success',
      '--color-warning',
      '--color-error',
      '--font-family-primary',
      '--spacing-base',
      '--border-radius-base'
    ];

    requiredTokens.forEach(token => {
      const value = computedStyle.getPropertyValue(token);
      if (!value || value.trim() === '') {
        issues.push(`Missing design token: ${token}`);
      }
    });

    return issues;
  },

  // Check component spacing consistency
  checkSpacingConsistency: () => {
    const issues: string[] = [];
    const elements = document.querySelectorAll('[class*="p-"], [class*="m-"], [class*="gap-"]');
    
    const spacingValues = new Set<string>();
    
    elements.forEach(element => {
      const classes = element.className.split(' ');
      classes.forEach(className => {
        if (className.match(/^[pm][trblxy]?-\d+$/)) {
          const value = className.split('-')[1];
          spacingValues.add(value);
        }
      });
    });

    // Check if spacing follows 8px grid system
    const validSpacing = ['0', '1', '2', '3', '4', '5', '6', '8', '10', '12', '16', '20', '24', '32', '40', '48', '56', '64'];
    
    spacingValues.forEach(value => {
      if (!validSpacing.includes(value)) {
        issues.push(`Non-standard spacing value: ${value} (should follow 8px grid)`);
      }
    });

    return issues;
  },

  // Check typography consistency
  checkTypographyConsistency: () => {
    const issues: string[] = [];
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const paragraphs = document.querySelectorAll('p');

    // Check heading hierarchy
    let previousLevel = 0;
    headings.forEach(heading => {
      const level = parseInt(heading.tagName.charAt(1));
      if (level > previousLevel + 1 && previousLevel !== 0) {
        issues.push(`Heading hierarchy skip: ${heading.tagName} after h${previousLevel}`);
      }
      previousLevel = level;
    });

    // Check font sizes
    const fontSizes = new Set<string>();
    [...headings, ...paragraphs].forEach(element => {
      const fontSize = getComputedStyle(element).fontSize;
      fontSizes.add(fontSize);
    });

    // Should have limited number of font sizes
    if (fontSizes.size > 8) {
      issues.push(`Too many font sizes (${fontSizes.size}). Consider using a type scale.`);
    }

    return issues;
  },

  // Check button consistency
  checkButtonConsistency: () => {
    const issues: string[] = [];
    const buttons = document.querySelectorAll('button, [role="button"]');
    
    const buttonSizes = new Set<string>();
    const buttonVariants = new Set<string>();

    buttons.forEach(button => {
      const computedStyle = getComputedStyle(button);
      const height = computedStyle.height;
      const padding = computedStyle.padding;
      
      buttonSizes.add(`${height}-${padding}`);

      // Check for consistent button classes
      const classes = button.className;
      if (classes.includes('btn-')) {
        const variant = classes.match(/btn-(\w+)/)?.[1];
        if (variant) buttonVariants.add(variant);
      }
    });

    // Check minimum touch target size (44px)
    buttons.forEach(button => {
      const rect = button.getBoundingClientRect();
      if (rect.width < 44 || rect.height < 44) {
        issues.push(`Button too small for touch: ${rect.width}x${rect.height}px (minimum 44x44px)`);
      }
    });

    return issues;
  },

  // Run all consistency checks
  runAllChecks: () => {
    const allIssues = {
      designTokens: visualConsistency.validateDesignTokens(),
      spacing: visualConsistency.checkSpacingConsistency(),
      typography: visualConsistency.checkTypographyConsistency(),
      buttons: visualConsistency.checkButtonConsistency()
    };

    const totalIssues = Object.values(allIssues).flat().length;
    
    if (process.env.NODE_ENV === 'development') {
      console.group('Visual Consistency Report');
      console.log(`Total issues found: ${totalIssues}`);
      
      Object.entries(allIssues).forEach(([category, issues]) => {
        if (issues.length > 0) {
          console.group(`${category} (${issues.length} issues)`);
          issues.forEach(issue => console.warn(issue));
          console.groupEnd();
        }
      });
      
      console.groupEnd();
    }

    return allIssues;
  }
};

// React hook for visual consistency checking
export const useVisualConsistency = () => {
  const runChecks = () => visualConsistency.runAllChecks();
  
  return { runChecks };
};