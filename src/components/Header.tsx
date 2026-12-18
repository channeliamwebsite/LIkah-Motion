import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  isHome: boolean;
  activeSceneIndex: number;
  onJumpToScene: (sceneIndex: number) => void;
  onOpenInquiry: () => void;
}

const NAV_CHAPTERS = [
  { label: 'Tour', sceneIndex: 0, range: [0, 1] },
  { label: 'Living', sceneIndex: 2, range: [2, 4] },
  { label: 'Projects', sceneIndex: 5, range: [5, 5] },
  { label: 'Expertise', sceneIndex: 6, range: [6, 6] },
  { label: 'Philosophy', sceneIndex: 7, range: [7, 8] },
] as const;

export const Header: React.FC<HeaderProps> = ({
  isHome,
  activeSceneIndex,
  onJumpToScene,
  onOpenInquiry,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleJump = (sceneIndex: number) => {
    setMobileMenuOpen(false);
    onJumpToScene(sceneIndex);
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled || !isHome
            ? 'bg-[#141311]/90 backdrop-blur-md border-b border-[#FAF8F4]/10 py-3.5'
            : 'bg-gradient-to-b from-[#141311]/70 to-transparent py-5'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleJump(0)}
            className="cursor-pointer font-editorial text-2xl sm:text-[1.7rem] tracking-[0.26em] font-light text-[#FAF8F4] hover:text-[#B59168] transition-colors whitespace-nowrap shrink-0"
          >
            LIKAH
          </button>

          {/* Zone 2: 5 Single-Line Scene Chapter Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-[12px] uppercase tracking-[0.16em] text-[#DDD6CB]"
          >
            {NAV_CHAPTERS.map((item) => {
              const isActive =
                isHome &&
                activeSceneIndex >= item.range[0] &&
                activeSceneIndex <= item.range[1];
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleJump(item.sceneIndex)}
                  className={`cursor-pointer relative py-1 transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-px after:bg-[#B59168] after:origin-left after:transition-transform after:duration-250 ${
                    isActive
                      ? 'text-[#FAF8F4] after:scale-x-100'
                      : 'hover:text-[#FAF8F4] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Consultation Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenInquiry}
              className="cursor-pointer px-5 py-2 text-xs uppercase tracking-[0.16em] font-medium bg-[#FAF8F4] text-[#141311] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Start a Project
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="cursor-pointer md:hidden p-2 text-[#FAF8F4] border border-[#FAF8F4]/20"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Full-Height Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 bg-[#141311] text-[#FAF8F4] pt-28 px-8 pb-10 flex flex-col justify-between md:hidden"
          >
            <nav className="flex flex-col gap-6">
              {NAV_CHAPTERS.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleJump(item.sceneIndex)}
                  className="cursor-pointer text-left flex items-baseline gap-4 border-b border-[#FAF8F4]/12 pb-4"
                >
                  <span className="font-editorial text-xl text-[#9E7B56] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span className="font-editorial text-4xl font-light text-[#FAF8F4]">
                    {item.label}
                  </span>
                </button>
              ))}
            </nav>

            <div className="text-xs text-[#C7BEB1] space-y-1.5">
              <p>Mulanthuruthy, Ernakulam · Kerala</p>
              <p>+91 88487 31477 · +91 97443 75229</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
