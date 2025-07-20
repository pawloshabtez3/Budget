import React, { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

interface AnimatedNumberProps {
  /** The target number to animate to */
  value: number;
  /** Number of decimal places to show */
  decimals?: number;
  /** Duration of the animation in seconds */
  duration?: number;
  /** Prefix to show before the number (e.g., '$') */
  prefix?: string;
  /** Suffix to show after the number (e.g., '%') */
  suffix?: string;
  /** Custom formatting function */
  formatter?: (value: number) => string;
  /** CSS classes to apply */
  className?: string;
  /** Whether to animate on mount */
  animateOnMount?: boolean;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  decimals = 0,
  duration = 1,
  prefix = '',
  suffix = '',
  formatter,
  className = '',
  animateOnMount = true,
}) => {
  const [prevValue, setPrevValue] = useState(animateOnMount ? 0 : value);
  
  // Use Framer Motion's spring animation for smooth number transitions
  const spring = useSpring(prevValue, {
    stiffness: 100,
    damping: 30,
    mass: 1,
  });

  // Transform the spring value to a formatted string
  const display = useTransform(spring, (latest) => {
    if (formatter) {
      return formatter(latest);
    }
    
    const formatted = latest.toFixed(decimals);
    return `${prefix}${formatted}${suffix}`;
  });

  // Update the spring when value changes
  useEffect(() => {
    setPrevValue(value);
    spring.set(value);
  }, [value, spring]);

  return (
    <motion.span
      className={className}
      initial={animateOnMount ? { opacity: 0, scale: 0.8 } : undefined}
      animate={animateOnMount ? { opacity: 1, scale: 1 } : undefined}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <motion.span>{display}</motion.span>
    </motion.span>
  );
};

// Specialized component for currency values
interface AnimatedCurrencyProps extends Omit<AnimatedNumberProps, 'prefix' | 'formatter'> {
  /** Currency symbol */
  currency?: string;
  /** Whether to show positive/negative indicators */
  showSign?: boolean;
}

export const AnimatedCurrency: React.FC<AnimatedCurrencyProps> = ({
  value,
  currency = '$',
  showSign = false,
  className = '',
  ...props
}) => {
  const formatter = (num: number) => {
    const sign = showSign && num > 0 ? '+' : '';
    const absValue = Math.abs(num);
    const formatted = absValue.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    
    if (num < 0) {
      return `-${currency}${formatted}`;
    }
    
    return `${sign}${currency}${formatted}`;
  };

  return (
    <AnimatedNumber
      value={value}
      formatter={formatter}
      className={className}
      {...props}
    />
  );
};

// Specialized component for percentage values
interface AnimatedPercentageProps extends Omit<AnimatedNumberProps, 'suffix' | 'decimals'> {
  /** Number of decimal places for percentage */
  decimals?: number;
}

export const AnimatedPercentage: React.FC<AnimatedPercentageProps> = ({
  value,
  decimals = 1,
  className = '',
  ...props
}) => {
  return (
    <AnimatedNumber
      value={value}
      decimals={decimals}
      suffix="%"
      className={className}
      {...props}
    />
  );
};

// Hook for creating custom animated numbers
export const useAnimatedNumber = (
  value: number,
  options: {
    duration?: number;
    stiffness?: number;
    damping?: number;
    mass?: number;
  } = {}
) => {
  const { duration = 1, stiffness = 100, damping = 30, mass = 1 } = options;
  
  const spring = useSpring(0, {
    stiffness,
    damping,
    mass,
  });

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return spring;
};