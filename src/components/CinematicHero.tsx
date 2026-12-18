import React, { useEffect, useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { STUDIO_IMAGES, STUDIO_INFO } from '../data/studioData';
import { AnimatedTypography } from './AnimatedTypography';

interface CinematicHeroProps {
  onExploreSpace: () => void;
  onExploreProjects: () => void;
  introAlreadyPlayed: boolean;
  onIntroComplete: () => void;
}

const EASE_CINEMATIC: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const CinematicHero: React.FC<CinematicHeroProps> = ({
  onExploreSpace,
  onExploreProjects,
  introAlreadyPlayed,
  onIntroComplete,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (introAlreadyPlayed) return false;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });
  const [heroReady, setHeroReady] = useState<boolean>(!showIntro);
  const [imgError, setImgError] = useState(false);

  // Mouse-responsive architectural depth parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const bgX = useSpring(mouseX, { stiffness: 60, damping: 24 });
  const bgY = useSpring(mouseY, { stiffness: 60, damping: 24 });
  const fgX = useSpring(useTransform(mouseX, (v) => v * -1.4), { stiffness: 90, damping: 24 });
  const fgY = useSpring(useTransform(mouseY, (v) => v * -1.4), { stiffness: 90, damping: 24 });

  // Scroll-linked hero depth exit
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const imageScrollY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const imageScrollScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.18]);
  const textScrollY = useTransform(scrollYProgress, [0, 1], ['0%', '-16%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);

  useEffect(() => {
    if (!showIntro) {
      setHeroReady(true);
      onIntroComplete();
      return;
    }

    const revealTimer = window.setTimeout(() => {
      setHeroReady(true);
    }, 1550);

    const endTimer = window.setTimeout(() => {
      setShowIntro(false);
      onIntroComplete();
    }, 2350);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        window.clearTimeout(revealTimer);
        window.clearTimeout(endTimer);
        setHeroReady(true);
        setShowIntro(false);
        onIntroComplete();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(endTimer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [showIntro, onIntroComplete]);

  const handleSkipIntro = () => {
    setHeroReady(true);
    setShowIntro(false);
    onIntroComplete();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    mouseX.set(normX * -14);
    mouseY.set(normY * -10);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-screen h-[100svh] overflow-hidden bg-[#141311] text-[#FAF8F4] flex flex-col justify-between"
    >
      {/* 1. Skippable Cinematic Entrance Curtain (~2.35s) */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="likah-cinematic-intro"
            initial={{ opacity: 1 }}
            exit={{
              clipPath: 'inset(0% 0% 100% 0%)',
              transition: { duration: 0.95, ease: EASE_CINEMATIC },
            }}
            style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            className="fixed inset-0 z-[120] bg-[#141311] flex flex-col items-center justify-center px-6"
          >
            <div className="flex flex-col items-center">
              <div className="overflow-hidden">
                <motion.div
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.85, ease: EASE_CINEMATIC }}
                  className="font-editorial text-5xl sm:text-7xl tracking-[0.26em] font-light text-[#FAF8F4] pl-[0.26em]"
                >
                  LIKAH
                </motion.div>
              </div>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, delay: 0.35, ease: EASE_CINEMATIC }}
                className="w-40 h-px bg-[#9E7B56] my-5 origin-center"
              />

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 0.8, y: 0 }}
                transition={{ duration: 0.7, delay: 0.55, ease: EASE_CINEMATIC }}
                className="text-xs tracking-[0.28em] text-[#DDD6CB]"
              >
                DESIGN STUDIO · ARCHITECTURE &amp; INTERIORS
              </motion.p>
            </div>

            <motion.button
              type="button"
              onClick={handleSkipIntro}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              whileHover={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="absolute bottom-8 right-8 px-4 py-2 text-xs tracking-[0.18em] text-[#DDD6CB] border border-[#DDD6CB]/25 hover:border-[#9E7B56] hover:text-[#FAF8F4] transition-colors whitespace-nowrap"
            >
              Skip Intro
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Layered Architectural Backdrop with Mask Reveal, Slow Camera Drift & Mouse Parallax */}
      <motion.div
        className="absolute inset-0 overflow-hidden"
        initial={{ clipPath: 'inset(10% 8% 10% 8%)', scale: 1.12 }}
        animate={
          heroReady
            ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }
            : { clipPath: 'inset(10% 8% 10% 8%)', scale: 1.12 }
        }
        transition={{ duration: 1.35, ease: EASE_CINEMATIC }}
      >
        <motion.div
          className="w-full h-full will-change-transform"
          style={{ x: bgX, y: bgY }}
        >
          <motion.div
            className="w-full h-full"
            style={{ y: imageScrollY, scale: imageScrollScale }}
            animate={{ scale: [1.06, 1.11, 1.06] }}
            transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          >
            {!imgError ? (
              <img
                src={STUDIO_IMAGES.heroPavilion}
                alt="LIKAH contemporary tropical architectural living pavilion bathed in golden hour sunlight"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#211E1A] via-[#3A3229] to-[#141311]" />
            )}
          </motion.div>
        </motion.div>

        {/* Calibrated Editorial Contrast Scrims (guarantees > 4.5:1 legibility across sunlit travertine) */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141311]/82 via-[#141311]/46 to-[#141311]/25 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/88 via-transparent to-[#141311]/45 pointer-events-none" />
      </motion.div>

      {/* 3. Subtle Layered Architectural Framing Geometry (Mouse-Responsive Foreground) */}
      <motion.div
        aria-hidden="true"
        style={{ x: fgX, y: fgY }}
        className="pointer-events-none absolute inset-6 sm:inset-10 border border-[#FAF8F4]/12 hidden lg:block"
      >
        <div className="absolute top-0 left-1/3 w-px h-14 bg-[#FAF8F4]/16" />
        <div className="absolute bottom-0 right-1/4 w-px h-16 bg-[#9E7B56]/40" />
      </motion.div>

      {/* 4. Top Spacer for Fixed Transparent Navigation */}
      <div className="relative z-10 h-24 shrink-0" />

      {/* 5. Center / Lower-Left Monumental Editorial Composition */}
      <motion.div
        style={{ y: textScrollY, opacity: textOpacity }}
        className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 my-auto"
      >
        <div className="max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.75, delay: 0.25, ease: EASE_CINEMATIC }}
            className="flex flex-wrap items-center gap-3 text-xs sm:text-[13px] tracking-[0.2em] text-[#DDD6CB] mb-6"
          >
            <span>Architecture</span>
            <span aria-hidden="true" className="text-[#9E7B56]">·</span>
            <span>Interiors</span>
            <span aria-hidden="true" className="text-[#9E7B56]">·</span>
            <span>Design &amp; Build</span>
            <span aria-hidden="true" className="text-[#9E7B56]">·</span>
            <span>{STUDIO_INFO.region}</span>
          </motion.div>

          <AnimatedTypography
            as="h1"
            mode="chars"
            immediate={heroReady}
            delay={0.32}
            stagger={0.018}
            text={"WE DON'T JUST DESIGN SPACES.\nWE CREATE EXPERIENCES."}
            className="font-editorial text-[clamp(2.4rem,5.4vw,5.4rem)] leading-[1.03] tracking-[-0.015em] font-light text-[#FAF8F4] text-balance"
          />

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.9, delay: 0.85, ease: EASE_CINEMATIC }}
            className="mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-[#E7E0D5]/90 font-light"
          >
            Thoughtfully imagined architecture and interiors that bring life, character and meaning
            to every space.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.85, delay: 1.05, ease: EASE_CINEMATIC }}
            className="mt-10 flex flex-wrap items-center gap-5"
          >
            <button
              type="button"
              onClick={onExploreSpace}
              data-cursor="Explore"
              className="group inline-flex items-center gap-3 bg-[#FAF8F4] text-[#141311] px-7 py-3.5 text-sm font-medium tracking-wide hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              <span>Enter 3D Living Pavilion</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={onExploreProjects}
              data-cursor="Discover"
              className="group inline-flex items-center gap-2.5 text-sm text-[#FAF8F4]/90 hover:text-[#B59168] transition-colors duration-200 py-2 border-b border-[#FAF8F4]/35 hover:border-[#B59168] whitespace-nowrap shrink-0"
            >
              <span>Selected Works</span>
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* 6. Bottom Editorial Bar & Continuous Animated Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={heroReady ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.9, delay: 1.2 }}
        className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pb-8 pt-4 flex items-end justify-between gap-6"
      >
        <div className="hidden sm:flex items-center gap-8 text-xs text-[#DDD6CB]/80 tracking-wide">
          <div>
            <span className="block text-[#9E7B56] mb-0.5">Practice</span>
            <span>Residential · Commercial · Public</span>
          </div>
          <div className="w-px h-7 bg-[#FAF8F4]/15" />
          <div>
            <span className="block text-[#9E7B56] mb-0.5">Studio</span>
            <span>Mulanthuruthy, Ernakulam</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onExploreSpace}
          aria-label="Scroll to interactive architectural world"
          className="ml-auto flex items-center gap-3 text-xs tracking-[0.2em] text-[#DDD6CB] hover:text-[#FAF8F4] transition-colors group"
        >
          <span>Scroll to Experience</span>
          <span className="relative flex flex-col items-center justify-center w-8 h-12 border border-[#FAF8F4]/25 group-hover:border-[#9E7B56] transition-colors">
            <motion.span
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#B59168]" />
            </motion.span>
          </span>
        </button>
      </motion.div>
    </section>
  );
};
