import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PageTransitionProps {
  routeKey: string;
  children: React.ReactNode;
}

const EASE_ARCHITECTURAL: [number, number, number, number] = [0.76, 0, 0.24, 1];

export const PageTransition: React.FC<PageTransitionProps> = ({ routeKey, children }) => {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={routeKey}
        initial={{ opacity: 0, y: 14 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] },
        }}
        exit={{
          opacity: 0,
          y: -12,
          transition: { duration: 0.32, ease: [0.4, 0, 1, 1] },
        }}
        className="relative min-h-screen bg-[#141311]"
      >
        {/* Architectural Curtain Wipe Overlay on Route Change */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          exit={{ scaleY: 1 }}
          transition={{ duration: 0.58, ease: EASE_ARCHITECTURAL }}
          style={{ originY: 0 }}
          className="fixed inset-0 z-[110] bg-[#141311] pointer-events-none flex items-center justify-center"
        >
          <span className="font-editorial text-2xl tracking-[0.28em] text-[#B59168]/85">
            LIKAH
          </span>
        </motion.div>

        {children}
      </motion.div>
    </AnimatePresence>
  );
};
