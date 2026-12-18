import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'mask';
  duration?: number;
  once?: boolean;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  duration = 0.85,
  once = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, margin: '-8% 0px' });

  if (direction === 'mask') {
    return (
      <div ref={ref} className={`overflow-hidden ${className}`}>
        <motion.div
          initial={{ clipPath: 'inset(14% 0% 0% 0%)', opacity: 0, scale: 1.04 }}
          animate={
            isInView
              ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 }
              : { clipPath: 'inset(14% 0% 0% 0%)', opacity: 0, scale: 1.04 }
          }
          transition={{ duration, delay, ease: EASE_OUT_EXPO }}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  const initialOffset =
    direction === 'up'
      ? { y: 36, x: 0 }
      : direction === 'left'
        ? { x: 40, y: 0 }
        : { x: -40, y: 0 };

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ ...initialOffset, opacity: 0 }}
      animate={isInView ? { x: 0, y: 0, opacity: 1 } : { ...initialOffset, opacity: 0 }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
};
