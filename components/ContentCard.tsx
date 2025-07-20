import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, MoreHorizontal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from './Card';
import { cn } from '../utils/styling';

// ContentCard component props
export interface ContentCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Card title */
  title: string;
  /** Card description */
  description?: string;
  /** Main content */
  content?: React.ReactNode;
  /** Footer content */
  footer?: React.ReactNode;
  /** Icon component */
  icon?: LucideIcon;
  /** Image source */
  image?: string;
  /** Image alt text */
  imageAlt?: string;
  /** Tags */
  tags?: string[];
  /** Color variant */
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  /** Whether to show gradient background */
  gradient?: boolean;
  /** Whether to show menu button */
  showMenu?: boolean;
  /** Menu click handler */
  onMenuClick?: () => void;
  /** Whether the card is featured */
  featured?: boolean;
}

// Color variants for ContentCard
const variantStyles = {
  default: {
    gradient: 'from-slate-500 to-slate-600',
    icon: 'text-slate-600 bg-slate-100',
    tag: 'bg-slate-100 text-slate-700',
  },
  primary: {
    gradient: 'from-indigo-500 to-indigo-600',
    icon: 'text-indigo-600 bg-indigo-100',
    tag: 'bg-indigo-100 text-indigo-700',
  },
  success: {
    gradient: 'from-emerald-500 to-emerald-600',
    icon: 'text-emerald-600 bg-emerald-100',
    tag: 'bg-emerald-100 text-emerald-700',
  },
  warning: {
    gradient: 'from-amber-500 to-amber-600',
    icon: 'text-amber-600 bg-amber-100',
    tag: 'bg-amber-100 text-amber-700',
  },
  error: {
    gradient: 'from-red-500 to-red-600',
    icon: 'text-red-600 bg-red-100',
    tag: 'bg-red-100 text-red-700',
  },
};

// Animation variants
const cardVariants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { 
    opacity: 1, 
    scale: 1,
    transition: { duration: 0.4, ease: 'easeOut' }
  },
  hover: {
    scale: 1.02,
    transition: { duration: 0.2, ease: 'easeOut' }
  },
};

const imageVariants = {
  initial: { scale: 1.1, opacity: 0 },
  animate: { 
    scale: 1, 
    opacity: 1,
    transition: { duration: 0.6, ease: 'easeOut' }
  },
};

const contentVariants = {
  initial: { y: 20, opacity: 0 },
  animate: { 
    y: 0, 
    opacity: 1,
    transition: { delay: 0.2, duration: 0.4, ease: 'easeOut' }
  },
};

/**
 * ContentCard component for displaying rich content with optional images and tags
 */
export const ContentCard = forwardRef<HTMLDivElement, ContentCardProps>(
  (
    {
      className,
      title,
      description,
      content,
      footer,
      icon: Icon,
      image,
      imageAlt,
      tags,
      variant = 'default',
      gradient = false,
      showMenu = false,
      onMenuClick,
      featured = false,
      ...props
    },
    ref
  ) => {
    const styles = variantStyles[variant];

    return (
      <motion.div
        variants={cardVariants}
        initial="initial"
        animate="animate"
        whileHover="hover"
      >
        <Card
          ref={ref}
          variant={gradient ? 'gradient' : featured ? 'elevated' : 'default'}
          animated
          interactive
          className={cn(
            'relative overflow-hidden',
            gradient && `bg-gradient-to-br ${styles.gradient} text-white`,
            featured && 'ring-2 ring-indigo-500/20 shadow-xl',
            className
          )}
          {...props}
        >
          {/* Background decoration */}
          {gradient && (
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
          )}

          {/* Featured badge */}
          {featured && (
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="absolute top-4 right-4 z-10"
            >
              <span className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                Featured
              </span>
            </motion.div>
          )}

          {/* Image */}
          {image && (
            <div className="relative h-48 overflow-hidden">
              <motion.img
                src={image}
                alt={imageAlt || title}
                variants={imageVariants}
                initial="initial"
                animate="animate"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
          )}

          <div className="relative">
            <CardHeader className={cn(
              gradient ? 'border-white/20' : undefined,
              !image && 'pb-4'
            )}>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  {/* Icon */}
                  {Icon && !image && (
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.1, duration: 0.5 }}
                      className={cn(
                        'p-2 rounded-lg flex-shrink-0',
                        gradient 
                          ? 'bg-white/20 text-white' 
                          : `${styles.icon} dark:bg-slate-700 dark:text-slate-300`
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </motion.div>
                  )}

                  <motion.div 
                    variants={contentVariants}
                    initial="initial"
                    animate="animate"
                    className="flex-1 min-w-0"
                  >
                    <CardTitle className={cn(
                      gradient ? 'text-white' : undefined
                    )}>
                      {title}
                    </CardTitle>
                    {description && (
                      <CardDescription className={cn(
                        'mt-1',
                        gradient ? 'text-white/80' : undefined
                      )}>
                        {description}
                      </CardDescription>
                    )}
                  </motion.div>
                </div>

                {/* Menu button */}
                {showMenu && (
                  <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                    onClick={onMenuClick}
                    className={cn(
                      'p-1 rounded-md transition-colors',
                      gradient 
                        ? 'text-white/60 hover:text-white hover:bg-white/10' 
                        : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                    )}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </motion.button>
                )}
              </div>

              {/* Tags */}
              {tags && tags.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                  className="flex flex-wrap gap-2 mt-3"
                >
                  {tags.map((tag, index) => (
                    <motion.span
                      key={tag}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4 + index * 0.1, duration: 0.3 }}
                      className={cn(
                        'px-2 py-1 text-xs font-medium rounded-full',
                        gradient 
                          ? 'bg-white/20 text-white' 
                          : `${styles.tag} dark:bg-slate-700 dark:text-slate-300`
                      )}
                    >
                      {tag}
                    </motion.span>
                  ))}
                </motion.div>
              )}
            </CardHeader>

            {/* Content */}
            {content && (
              <CardContent className={cn(
                gradient ? 'text-white/90' : undefined
              )}>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                >
                  {content}
                </motion.div>
              </CardContent>
            )}

            {/* Footer */}
            {footer && (
              <CardFooter className={cn(
                gradient ? 'border-white/20' : undefined
              )}>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                  className="w-full"
                >
                  {footer}
                </motion.div>
              </CardFooter>
            )}
          </div>
        </Card>
      </motion.div>
    );
  }
);

ContentCard.displayName = 'ContentCard';