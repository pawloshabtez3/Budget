import { useCallback } from 'react';

type HapticFeedbackType = 'light' | 'medium' | 'heavy' | 'selection' | 'impact' | 'notification';

interface HapticOptions {
  type?: HapticFeedbackType;
  intensity?: number; // 0-1 for custom intensity
}

export const useHaptics = () => {
  // Check if haptic feedback is supported
  const isSupported = useCallback(() => {
    return (
      'vibrate' in navigator ||
      'hapticFeedback' in navigator ||
      // @ts-ignore - Check for iOS haptic feedback
      (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function')
    );
  }, []);

  // Trigger haptic feedback
  const haptic = useCallback((options: HapticOptions = {}) => {
    const { type = 'light' } = options;

    try {
      // iOS Haptic Feedback (if available)
      // @ts-ignore
      if (window.Taptic && window.Taptic.impact) {
        // @ts-ignore
        window.Taptic.impact({ style: type });
        return;
      }

      // Web Vibration API fallback
      if ('vibrate' in navigator) {
        const patterns = {
          light: [10],
          medium: [20],
          heavy: [30],
          selection: [5],
          impact: [15],
          notification: [10, 50, 10],
        };

        navigator.vibrate(patterns[type] || patterns.light);
        return;
      }

      // Android Chrome haptic feedback (experimental)
      // @ts-ignore
      if (navigator.vibrate && navigator.userAgent.includes('Android')) {
        const intensities = {
          light: 10,
          medium: 20,
          heavy: 40,
          selection: 5,
          impact: 25,
          notification: 30,
        };

        navigator.vibrate(intensities[type] || intensities.light);
        return;
      }
    } catch (error) {
      // Silently fail if haptic feedback is not supported
      console.debug('Haptic feedback not supported:', error);
    }
  }, []);

  // Specific haptic feedback methods
  const light = useCallback(() => haptic({ type: 'light' }), [haptic]);
  const medium = useCallback(() => haptic({ type: 'medium' }), [haptic]);
  const heavy = useCallback(() => haptic({ type: 'heavy' }), [haptic]);
  const selection = useCallback(() => haptic({ type: 'selection' }), [haptic]);
  const impact = useCallback(() => haptic({ type: 'impact' }), [haptic]);
  const notification = useCallback(() => haptic({ type: 'notification' }), [haptic]);

  // Success feedback (light + notification)
  const success = useCallback(() => {
    light();
    setTimeout(() => notification(), 100);
  }, [light, notification]);

  // Error feedback (heavy vibration)
  const error = useCallback(() => {
    heavy();
    setTimeout(() => heavy(), 200);
  }, [heavy]);

  // Warning feedback (medium vibration)
  const warning = useCallback(() => {
    medium();
  }, [medium]);

  return {
    isSupported,
    haptic,
    light,
    medium,
    heavy,
    selection,
    impact,
    notification,
    success,
    error,
    warning,
  };
};