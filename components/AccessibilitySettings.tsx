import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Eye, Type, Zap, Volume2, X } from 'lucide-react';
import { Button } from './Button';
import { Card, CardHeader, CardTitle, CardContent } from './Card';
import { useAccessibility } from '../hooks/useAccessibility';
import { cn } from '../utils/styling';
import { createAriaAttributes, generateId } from '../utils/accessibility';

interface AccessibilitySettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccessibilitySettings: React.FC<AccessibilitySettingsProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    highContrast,
    reducedMotion,
    fontSize,
    toggleHighContrast,
    toggleReducedMotion,
    setFontSize,
    announce,
  } = useAccessibility();

  const modalId = generateId('accessibility-modal');
  const titleId = generateId('accessibility-title');

  const handleFontSizeChange = (size: 'normal' | 'large' | 'extra-large') => {
    setFontSize(size);
    announce(`Font size changed to ${size}`, 'polite');
  };

  const handleHighContrastToggle = () => {
    toggleHighContrast();
  };

  const handleReducedMotionToggle = () => {
    toggleReducedMotion();
  };

  const handleClose = () => {
    announce('Accessibility settings closed', 'polite');
    onClose();
  };

  // Handle keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <Card variant="elevated" className="relative">
            {/* Header */}
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                  <Settings className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <CardTitle id={titleId} className="text-lg font-semibold">
                  Accessibility Settings
                </CardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                ariaLabel="Close accessibility settings"
                className="p-2"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* High Contrast Mode */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Eye className="w-5 h-5 text-slate-600 dark:text-slate-400" aria-hidden="true" />
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">
                      High Contrast Mode
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Increase color contrast for better visibility
                    </p>
                  </div>
                </div>
                <Button
                  variant={highContrast ? "primary" : "outline"}
                  size="sm"
                  onClick={handleHighContrastToggle}
                  ariaLabel={`${highContrast ? 'Disable' : 'Enable'} high contrast mode`}
                  className="w-full"
                >
                  {highContrast ? 'Enabled' : 'Disabled'}
                </Button>
              </div>

              {/* Reduced Motion */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Zap className="w-5 h-5 text-slate-600 dark:text-slate-400" aria-hidden="true" />
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">
                      Reduced Motion
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Minimize animations and transitions
                    </p>
                  </div>
                </div>
                <Button
                  variant={reducedMotion ? "primary" : "outline"}
                  size="sm"
                  onClick={handleReducedMotionToggle}
                  ariaLabel={`${reducedMotion ? 'Disable' : 'Enable'} reduced motion`}
                  className="w-full"
                >
                  {reducedMotion ? 'Enabled' : 'Disabled'}
                </Button>
              </div>

              {/* Font Size */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Type className="w-5 h-5 text-slate-600 dark:text-slate-400" aria-hidden="true" />
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white">
                      Font Size
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Adjust text size for better readability
                    </p>
                  </div>
                </div>
                <div 
                  className="grid grid-cols-3 gap-2"
                  role="radiogroup"
                  aria-labelledby="font-size-label"
                >
                  <span id="font-size-label" className="sr-only">Font size options</span>
                  {(['normal', 'large', 'extra-large'] as const).map((size) => (
                    <Button
                      key={size}
                      variant={fontSize === size ? "primary" : "outline"}
                      size="sm"
                      onClick={() => handleFontSizeChange(size)}
                      role="radio"
                      aria-checked={fontSize === size}
                      ariaLabel={`Set font size to ${size}`}
                      className="capitalize"
                    >
                      {size === 'extra-large' ? 'XL' : size === 'large' ? 'L' : 'M'}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Screen Reader Information */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-start space-x-3">
                  <Volume2 className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                      Screen Reader Support
                    </h3>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      This application includes comprehensive screen reader support with 
                      proper ARIA labels, keyboard navigation, and live region announcements.
                    </p>
                  </div>
                </div>
              </div>

              {/* Keyboard Shortcuts */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <h3 className="font-medium text-slate-900 dark:text-white mb-3">
                  Keyboard Shortcuts
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Navigate menus:</span>
                    <kbd className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded text-xs">
                      Arrow Keys
                    </kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Activate buttons:</span>
                    <kbd className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded text-xs">
                      Enter / Space
                    </kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Close dialogs:</span>
                    <kbd className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded text-xs">
                      Escape
                    </kbd>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                <Button
                  variant="primary"
                  onClick={handleClose}
                  className="flex-1"
                  ariaLabel="Apply accessibility settings and close"
                >
                  Apply Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Accessibility Settings Trigger Button
export const AccessibilityTrigger: React.FC<{
  onClick: () => void;
  className?: string;
}> = ({ onClick, className }) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      ariaLabel="Open accessibility settings"
      className={cn("p-2", className)}
    >
      <Settings className="w-4 h-4" />
      <span className="sr-only">Accessibility Settings</span>
    </Button>
  );
};