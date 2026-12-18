import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, useInView } from 'framer-motion';

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  speed?: number;
  maskReveal?: boolean;
  priority?: boolean;
  caption?: string;
}

export const ParallaxImage: React.FC<ParallaxImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  speed = 48,
  maskReveal = true,
  priority = false,
  caption,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasError, setHasError] = useState(false);
  const inView = useInView(containerRef, { once: true, margin: '-8% 0px' });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  const y = useTransform(smoothProgress, [0, 1], [-speed, speed]);
  const scale = useTransform(smoothProgress, [0, 0.5, 1], [1.14, 1.07, 1.12]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden bg-[#221F1B] ${className}`}>
      <motion.div
        className="w-full h-full"
        initial={maskReveal ? { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.7 } : false}
        animate={
          maskReveal
            ? inView
              ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
              : { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.7 }
            : undefined
        }
        transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
      >
        {!hasError ? (
          <motion.img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            style={{ y, scale }}
            className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#23201C] via-[#342E27] to-[#1A1815] p-8 text-center">
            <span className="font-editorial text-2xl text-[#DDD6CB] tracking-wide">LIKAH</span>
            <span className="mt-2 text-xs text-[#8B7F71] max-w-xs">{alt}</span>
          </div>
        )}
      </motion.div>

      {caption && (
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#141311]/75 via-[#141311]/25 to-transparent px-5 py-4 pointer-events-none">
          <p className="text-xs text-[#F5F1EA]/90 tracking-wide">{caption}</p>
        </div>
      )}
    </div>
  );
};
