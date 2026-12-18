import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';

export const InteractiveCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string>('');
  const [isPointer, setIsPointer] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const smoothX = useSpring(cursorX, { stiffness: 420, damping: 34, mass: 0.5 });
  const smoothY = useSpring(cursorY, { stiffness: 420, damping: 34, mass: 0.5 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) {
      return;
    }

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    const handleMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorEl = target.closest<HTMLElement>('[data-cursor]');
      if (cursorEl) {
        setLabel(cursorEl.getAttribute('data-cursor') || '');
        setIsPointer(true);
        return;
      }

      const interactive = target.closest('a, button, input, textarea, select, [role="button"]');
      setLabel('');
      setIsPointer(Boolean(interactive));
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);
    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [cursorX, cursorY]);

  if (!enabled) return null;

  const hasLabel = label.length > 0;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 z-[9999] pointer-events-none select-none hidden md:block"
      style={{
        x: smoothX,
        y: smoothY,
      }}
    >
      <motion.div
        animate={{
          opacity: visible ? 1 : 0,
          scale: isPressed ? 0.86 : 1,
          width: hasLabel ? 98 : isPointer ? 40 : 12,
          height: hasLabel ? 98 : isPointer ? 40 : 12,
          x: hasLabel ? -49 : isPointer ? -20 : -6,
          y: hasLabel ? -49 : isPointer ? -20 : -6,
        }}
        transition={{
          type: 'spring',
          stiffness: 360,
          damping: 28,
          mass: 0.6,
        }}
        className={`flex items-center justify-center rounded-full border transition-colors duration-200 ${
          hasLabel
            ? 'bg-[#141311]/92 border-[#9E7B56]/70 text-[#FAF8F4] shadow-xl'
            : isPointer
              ? 'bg-[#9E7B56]/15 border-[#9E7B56] backdrop-blur-[1px]'
              : 'bg-[#9E7B56] border-transparent'
        }`}
      >
        <AnimatePresence mode="wait">
          {hasLabel && (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.16 }}
              className="text-[11px] font-medium tracking-[0.14em] text-[#FAF8F4] text-center px-2 leading-tight"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};
