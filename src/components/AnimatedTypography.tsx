import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface AnimatedTypographyProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  mode?: 'words' | 'chars' | 'lines';
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  once?: boolean;
}

const EASE_ARCHITECTURAL: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const AnimatedTypography: React.FC<AnimatedTypographyProps> = ({
  text,
  as = 'h2',
  mode = 'words',
  className = '',
  delay = 0,
  stagger,
  immediate = false,
  once = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, margin: '-8% 0px' });
  const shouldAnimate = immediate || inView;

  const Component = as;
  const computedStagger = stagger ?? (mode === 'chars' ? 0.022 : mode === 'words' ? 0.055 : 0.1);

  if (mode === 'lines') {
    const lines = text.split('\n');
    return (
      <div ref={ref}>
        <Component className={className}>
          {lines.map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className="block"
                initial={{ y: '105%', opacity: 0 }}
                animate={shouldAnimate ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
                transition={{
                  duration: 0.9,
                  delay: delay + i * computedStagger,
                  ease: EASE_ARCHITECTURAL,
                }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </Component>
      </div>
    );
  }

  if (mode === 'chars') {
    const lines = text.split('\n');
    let charIndex = 0;
    return (
      <div ref={ref}>
        <Component className={className} aria-label={text.replace(/\n/g, ' ')}>
          {lines.map((line, lineIdx) => (
            <span key={lineIdx} className="block" aria-hidden="true">
              {line.split(' ').map((word, wordIdx, arr) => (
                <span key={wordIdx} className="inline-block whitespace-nowrap">
                  {word.split('').map((char, cIdx) => {
                    const currentIdx = charIndex++;
                    return (
                      <span key={cIdx} className="inline-block overflow-hidden align-bottom pb-[0.04em]">
                        <motion.span
                          className="inline-block"
                          initial={{ y: '112%', opacity: 0 }}
                          animate={shouldAnimate ? { y: '0%', opacity: 1 } : { y: '112%', opacity: 0 }}
                          transition={{
                            duration: 0.78,
                            delay: delay + currentIdx * computedStagger,
                            ease: EASE_ARCHITECTURAL,
                          }}
                        >
                          {char}
                        </motion.span>
                      </span>
                    );
                  })}
                  {wordIdx < arr.length - 1 && <span className="inline-block">&nbsp;</span>}
                </span>
              ))}
            </span>
          ))}
        </Component>
      </div>
    );
  }

  // Default: word-by-word masked reveal
  const words = text.split(' ');
  return (
    <div ref={ref}>
      <Component className={className} aria-label={text}>
        {words.map((word, idx) => (
          <span key={idx} className="inline-block overflow-hidden align-bottom pb-[0.06em]" aria-hidden="true">
            <motion.span
              className="inline-block"
              initial={{ y: '108%', opacity: 0 }}
              animate={shouldAnimate ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
              transition={{
                duration: 0.82,
                delay: delay + idx * computedStagger,
                ease: EASE_ARCHITECTURAL,
              }}
            >
              {word}
              {idx < words.length - 1 ? '\u00A0' : ''}
            </motion.span>
          </span>
        ))}
      </Component>
    </div>
  );
};
