import React, { useEffect, useState } from 'react';
import { cn } from '../../utils/styling';
import { colors } from '../../design-tokens';

interface CelebrationAnimationProps {
  show: boolean;
  type?: 'confetti' | 'fireworks' | 'sparkles' | 'coins';
  duration?: number;
  onComplete?: () => void;
  className?: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  shape: 'circle' | 'square' | 'star' | 'coin';
}

const particleColors = [
  colors.primary[500],
  colors.success[500],
  colors.warning[500],
  colors.secondary[500],
  colors.accent.violet,
  colors.accent.cyan,
  colors.accent.pink,
  colors.accent.orange,
];

export function CelebrationAnimation({
  show,
  type = 'confetti',
  duration = 3000,
  onComplete,
  className,
}: CelebrationAnimationProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  
  useEffect(() => {
    if (!show) {
      setParticles([]);
      setIsAnimating(false);
      return;
    }
    
    setIsAnimating(true);
    
    // Create initial particles
    const newParticles = createParticles(type);
    setParticles(newParticles);
    
    // Animation loop
    const animationId = requestAnimationFrame(function animate() {
      setParticles(prevParticles => {
        const updatedParticles = prevParticles
          .map(updateParticle)
          .filter(particle => particle.life > 0);
        
        if (updatedParticles.length > 0) {
          requestAnimationFrame(animate);
        }
        
        return updatedParticles;
      });
    });
    
    // Complete animation after duration
    const timer = setTimeout(() => {
      setIsAnimating(false);
      setParticles([]);
      onComplete?.();
    }, duration);
    
    return () => {
      cancelAnimationFrame(animationId);
      clearTimeout(timer);
    };
  }, [show, type, duration, onComplete]);
  
  const createParticles = (animationType: string): Particle[] => {
    const particleCount = animationType === 'confetti' ? 50 : 
                         animationType === 'fireworks' ? 30 : 
                         animationType === 'sparkles' ? 20 : 40;
    
    return Array.from({ length: particleCount }, (_, i) => {
      const angle = (Math.PI * 2 * i) / particleCount;
      const velocity = 2 + Math.random() * 4;
      
      return {
        id: i,
        x: 50, // Start from center (percentage)
        y: 50,
        vx: Math.cos(angle) * velocity * (0.5 + Math.random() * 0.5),
        vy: Math.sin(angle) * velocity * (0.5 + Math.random() * 0.5) - 2, // Slight upward bias
        color: particleColors[Math.floor(Math.random() * particleColors.length)],
        size: animationType === 'coins' ? 8 + Math.random() * 4 : 3 + Math.random() * 5,
        life: 1,
        maxLife: 1,
        shape: getParticleShape(animationType),
      };
    });
  };
  
  const getParticleShape = (animationType: string): Particle['shape'] => {
    switch (animationType) {
      case 'confetti':
        return Math.random() > 0.5 ? 'square' : 'circle';
      case 'fireworks':
        return 'star';
      case 'sparkles':
        return 'star';
      case 'coins':
        return 'coin';
      default:
        return 'circle';
    }
  };
  
  const updateParticle = (particle: Particle): Particle => {
    return {
      ...particle,
      x: particle.x + particle.vx,
      y: particle.y + particle.vy,
      vy: particle.vy + 0.1, // Gravity
      vx: particle.vx * 0.99, // Air resistance
      life: particle.life - 0.02,
    };
  };
  
  const renderParticle = (particle: Particle) => {
    const opacity = particle.life;
    const transform = `translate(${particle.x}vw, ${particle.y}vh)`;
    
    const baseStyle: React.CSSProperties = {
      position: 'absolute',
      transform,
      opacity,
      pointerEvents: 'none',
      zIndex: 9999,
    };
    
    switch (particle.shape) {
      case 'circle':
        return (
          <div
            key={particle.id}
            style={{
              ...baseStyle,
              width: particle.size,
              height: particle.size,
              backgroundColor: particle.color,
              borderRadius: '50%',
            }}
          />
        );
      
      case 'square':
        return (
          <div
            key={particle.id}
            style={{
              ...baseStyle,
              width: particle.size,
              height: particle.size,
              backgroundColor: particle.color,
              transform: `${transform} rotate(${particle.life * 360}deg)`,
            }}
          />
        );
      
      case 'star':
        return (
          <div
            key={particle.id}
            style={{
              ...baseStyle,
              fontSize: particle.size,
              color: particle.color,
              transform: `${transform} rotate(${particle.life * 180}deg)`,
            }}
          >
            ⭐
          </div>
        );
      
      case 'coin':
        return (
          <div
            key={particle.id}
            style={{
              ...baseStyle,
              fontSize: particle.size,
              color: colors.warning[500],
              transform: `${transform} rotateY(${particle.life * 720}deg)`,
            }}
          >
            🪙
          </div>
        );
      
      default:
        return null;
    }
  };
  
  if (!show && !isAnimating) return null;
  
  return (
    <div
      className={cn(
        'fixed inset-0 pointer-events-none z-50',
        className
      )}
      style={{ overflow: 'hidden' }}
    >
      {particles.map(renderParticle)}
    </div>
  );
}

// Preset celebration components for common achievements
export function GoalAchievedCelebration({ show, onComplete }: { show: boolean; onComplete?: () => void }) {
  return (
    <CelebrationAnimation
      show={show}
      type="confetti"
      duration={4000}
      onComplete={onComplete}
    />
  );
}

export function StreakMilestoneCelebration({ show, onComplete }: { show: boolean; onComplete?: () => void }) {
  return (
    <CelebrationAnimation
      show={show}
      type="fireworks"
      duration={3000}
      onComplete={onComplete}
    />
  );
}

export function SavingsTargetCelebration({ show, onComplete }: { show: boolean; onComplete?: () => void }) {
  return (
    <CelebrationAnimation
      show={show}
      type="coins"
      duration={3500}
      onComplete={onComplete}
    />
  );
}

export function FirstTransactionCelebration({ show, onComplete }: { show: boolean; onComplete?: () => void }) {
  return (
    <CelebrationAnimation
      show={show}
      type="sparkles"
      duration={2500}
      onComplete={onComplete}
    />
  );
}