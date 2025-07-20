import { useCallback, useRef, useState } from 'react';
import { PanInfo } from 'framer-motion';

export type SwipeDirection = 'left' | 'right' | 'up' | 'down';

interface SwipeGestureOptions {
  threshold?: number;
  velocity?: number;
  onSwipe?: (direction: SwipeDirection, info: PanInfo) => void;
  onSwipeLeft?: (info: PanInfo) => void;
  onSwipeRight?: (info: PanInfo) => void;
  onSwipeUp?: (info: PanInfo) => void;
  onSwipeDown?: (info: PanInfo) => void;
  preventScroll?: boolean;
}

interface SwipeGestureState {
  isActive: boolean;
  direction: SwipeDirection | null;
  distance: number;
}

export const useSwipeGestures = (options: SwipeGestureOptions = {}) => {
  const {
    threshold = 50,
    velocity = 500,
    onSwipe,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    preventScroll = false,
  } = options;

  const [swipeState, setSwipeState] = useState<SwipeGestureState>({
    isActive: false,
    direction: null,
    distance: 0,
  });

  const startPos = useRef({ x: 0, y: 0 });

  const handlePanStart = useCallback((event: any, info: PanInfo) => {
    startPos.current = { x: info.point.x, y: info.point.y };
    setSwipeState({
      isActive: true,
      direction: null,
      distance: 0,
    });

    if (preventScroll) {
      event.preventDefault();
    }
  }, [preventScroll]);

  const handlePan = useCallback((event: any, info: PanInfo) => {
    const deltaX = info.point.x - startPos.current.x;
    const deltaY = info.point.y - startPos.current.y;
    
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    
    let direction: SwipeDirection | null = null;
    let distance = 0;

    // Determine primary direction
    if (absX > absY) {
      // Horizontal swipe
      direction = deltaX > 0 ? 'right' : 'left';
      distance = absX;
    } else {
      // Vertical swipe
      direction = deltaY > 0 ? 'down' : 'up';
      distance = absY;
    }

    setSwipeState({
      isActive: true,
      direction,
      distance,
    });

    if (preventScroll && direction === 'up' || direction === 'down') {
      event.preventDefault();
    }
  }, [preventScroll]);

  const handlePanEnd = useCallback((event: any, info: PanInfo) => {
    const deltaX = info.offset.x;
    const deltaY = info.offset.y;
    const velocityX = info.velocity.x;
    const velocityY = info.velocity.y;
    
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    const absVelX = Math.abs(velocityX);
    const absVelY = Math.abs(velocityY);

    let direction: SwipeDirection | null = null;

    // Check if swipe meets threshold or velocity requirements
    if (absX > threshold || absVelX > velocity) {
      if (absX > absY) {
        direction = deltaX > 0 ? 'right' : 'left';
      }
    }
    
    if (absY > threshold || absVelY > velocity) {
      if (absY > absX) {
        direction = deltaY > 0 ? 'down' : 'up';
      }
    }

    // Trigger callbacks
    if (direction) {
      onSwipe?.(direction, info);
      
      switch (direction) {
        case 'left':
          onSwipeLeft?.(info);
          break;
        case 'right':
          onSwipeRight?.(info);
          break;
        case 'up':
          onSwipeUp?.(info);
          break;
        case 'down':
          onSwipeDown?.(info);
          break;
      }
    }

    setSwipeState({
      isActive: false,
      direction: null,
      distance: 0,
    });
  }, [threshold, velocity, onSwipe, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown]);

  // Motion props for Framer Motion components
  const motionProps = {
    onPanStart: handlePanStart,
    onPan: handlePan,
    onPanEnd: handlePanEnd,
  };

  // Touch event handlers for regular elements
  const touchHandlers = {
    onTouchStart: (e: React.TouchEvent) => {
      const touch = e.touches[0];
      startPos.current = { x: touch.clientX, y: touch.clientY };
      setSwipeState({
        isActive: true,
        direction: null,
        distance: 0,
      });
    },
    
    onTouchMove: (e: React.TouchEvent) => {
      if (!swipeState.isActive) return;
      
      const touch = e.touches[0];
      const deltaX = touch.clientX - startPos.current.x;
      const deltaY = touch.clientY - startPos.current.y;
      
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);
      
      let direction: SwipeDirection | null = null;
      let distance = 0;

      if (absX > absY) {
        direction = deltaX > 0 ? 'right' : 'left';
        distance = absX;
      } else {
        direction = deltaY > 0 ? 'down' : 'up';
        distance = absY;
      }

      setSwipeState({
        isActive: true,
        direction,
        distance,
      });

      if (preventScroll && (direction === 'up' || direction === 'down')) {
        e.preventDefault();
      }
    },
    
    onTouchEnd: (e: React.TouchEvent) => {
      if (!swipeState.isActive) return;
      
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - startPos.current.x;
      const deltaY = touch.clientY - startPos.current.y;
      
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      let direction: SwipeDirection | null = null;

      if (absX > threshold && absX > absY) {
        direction = deltaX > 0 ? 'right' : 'left';
      } else if (absY > threshold && absY > absX) {
        direction = deltaY > 0 ? 'down' : 'up';
      }

      if (direction) {
        // Create mock PanInfo for consistency
        const mockInfo: PanInfo = {
          point: { x: touch.clientX, y: touch.clientY },
          delta: { x: deltaX, y: deltaY },
          offset: { x: deltaX, y: deltaY },
          velocity: { x: 0, y: 0 }, // Can't calculate velocity from touch events easily
        };

        onSwipe?.(direction, mockInfo);
        
        switch (direction) {
          case 'left':
            onSwipeLeft?.(mockInfo);
            break;
          case 'right':
            onSwipeRight?.(mockInfo);
            break;
          case 'up':
            onSwipeUp?.(mockInfo);
            break;
          case 'down':
            onSwipeDown?.(mockInfo);
            break;
        }
      }

      setSwipeState({
        isActive: false,
        direction: null,
        distance: 0,
      });
    },
  };

  return {
    swipeState,
    motionProps,
    touchHandlers,
  };
};