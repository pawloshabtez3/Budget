import React from 'react';
import { cn } from '../utils/styling';

interface SkipLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export const SkipLink: React.FC<SkipLinkProps> = ({ 
  href, 
  children, 
  className 
}) => {
  return (
    <a
      href={href}
      className={cn(
        // Hidden by default
        'sr-only',
        // Visible when focused
        'focus:not-sr-only focus:absolute focus:top-4 focus:left-4',
        'focus:z-50 focus:px-4 focus:py-2',
        'focus:bg-primary-600 focus:text-white',
        'focus:rounded-md focus:shadow-lg',
        'focus:font-medium focus:text-sm',
        'focus:border-2 focus:border-primary-700',
        // Smooth transitions
        'transition-all duration-200',
        // Custom styles
        className
      )}
      style={{
        // Ensure it's positioned correctly when focused
        position: 'absolute',
        left: '-9999px',
        zIndex: 9999,
      }}
      onFocus={(e) => {
        // Make visible when focused
        e.currentTarget.style.position = 'fixed';
        e.currentTarget.style.top = '1rem';
        e.currentTarget.style.left = '1rem';
        e.currentTarget.style.zIndex = '9999';
      }}
      onBlur={(e) => {
        // Hide when focus is lost
        e.currentTarget.style.position = 'absolute';
        e.currentTarget.style.left = '-9999px';
      }}
    >
      {children}
    </a>
  );
};

// Pre-configured skip links for common use cases
export const SkipToMain: React.FC<{ className?: string }> = ({ className }) => (
  <SkipLink href="#main-content" className={className}>
    Skip to main content
  </SkipLink>
);

export const SkipToNavigation: React.FC<{ className?: string }> = ({ className }) => (
  <SkipLink href="#navigation" className={className}>
    Skip to navigation
  </SkipLink>
);

export const SkipToSearch: React.FC<{ className?: string }> = ({ className }) => (
  <SkipLink href="#search" className={className}>
    Skip to search
  </SkipLink>
);