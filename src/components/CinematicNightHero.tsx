import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Compass } from 'lucide-react';
import { LIKAH_IMAGES, type SiteSettingsRecord } from '../data/studioData';

interface CinematicNightHeroProps {
  settings: SiteSettingsRecord;
  onExploreWork: () => void;
  onExperience3D: () => void;
}

const HERO_PLATES = [
  {
    src: LIKAH_IMAGES.surumiLiving,
    caption: 'The Surumi Residence · Formal Living Salon',
  },
  {
    src: LIKAH_IMAGES.surumiDiningOpen,
    caption: 'The Surumi Residence · Coffered Dining & Glass Threshold',
  },
  {
    src: LIKAH_IMAGES.gabledVeranda,
    caption: 'The Gabled Courtyard Home · Dusk Arrival Veranda',
  },
] as const;

const EASE_CINEMA: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const CinematicNightHero: React.FC<CinematicNightHeroProps> = ({
  settings,
  onExploreWork,
  onExperience3D,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [plateIdx, setPlateIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.13]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPlateIdx((prev) => (prev + 1) % HERO_PLATES.length);
    }, 6800);
    return () => window.clearInterval(id);
  }, []);

  const currentPlate = HERO_PLATES[plateIdx];

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative w-full min-h-[100svh] bg-[#141311] text-[#FAF8F4] overflow-hidden flex flex-col justify-between"
    >
      {/* Night-Toned Authentic Architectural Photography Layer with Subtle Parallax */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={currentPlate.src}
            src={currentPlate.src}
            alt={currentPlate.caption}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.72, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: EASE_CINEMA }}
            className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.82] contrast-[1.06]"
          />
        </AnimatePresence>

        {/* Deep Charcoal Night Atmosphere & Architectural Vignette Scrims */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141311]/92 via-[#141311]/55 to-[#141311]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141311] via-transparent to-[#141311]/72" />
      </motion.div>

      {/* Main Editorial Content */}
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 lg:px-16 pt-32 sm:pt-40 pb-14 flex-1 flex flex-col justify-center"
      >
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE_CINEMA }}
          className="text-xs uppercase tracking-[0.26em] text-[#B59168] mb-6"
        >
          Experience Your Space Before It Exists · Kerala, India
        </motion.p>

        <div className="max-w-4xl">
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.95, delay: 0.18, ease: EASE_CINEMA }}
              className="font-editorial text-[clamp(3rem,6.8vw,6.4rem)] leading-[0.96] font-light tracking-[-0.015em] text-[#FAF8F4]"
            >
              DESIGNING SPACES.
            </motion.h1>
          </div>
          <div className="overflow-hidden">
            <motion.span
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.95, delay: 0.3, ease: EASE_CINEMA }}
              className="block font-editorial text-[clamp(3rem,6.8vw,6.4rem)] leading-[0.96] font-light tracking-[-0.015em] text-[#DDD6CB]"
            >
              DEFINING EXPERIENCES.
            </motion.span>
          </div>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.48, ease: EASE_CINEMA }}
          className="mt-7 max-w-xl text-base sm:text-lg text-[#E7E0D5]/88 font-light leading-relaxed"
        >
          Thoughtfully imagined architecture and interiors, created around the way you live.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.62, ease: EASE_CINEMA }}
          className="mt-10 flex flex-wrap items-center gap-4 sm:gap-5"
        >
          <button
            type="button"
            onClick={onExploreWork}
            className="cursor-pointer inline-flex items-center gap-3 bg-[#FAF8F4] text-[#141311] px-7 py-4 text-xs uppercase font-medium tracking-[0.18em] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors whitespace-nowrap"
          >
            <span>Explore Our Work</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onExperience3D}
            className="cursor-pointer inline-flex items-center gap-3 border border-[#FAF8F4]/35 text-[#FAF8F4] px-7 py-4 text-xs uppercase font-medium tracking-[0.18em] hover:border-[#B59168] hover:text-[#B59168] transition-colors whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-[#B59168]" />
            <span>Experience LIKAH</span>
          </button>
        </motion.div>
      </motion.div>

      {/* Bottom Architectural Metadata Bar */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 lg:px-16 pb-8 pt-4 border-t border-[#FAF8F4]/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#C7BEB1]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            {HERO_PLATES.map((p, idx) => (
              <button
                key={p.src}
                type="button"
                onClick={() => setPlateIdx(idx)}
                aria-label={`View hero architectural photograph ${idx + 1}`}
                className={`cursor-pointer h-[2px] transition-all duration-300 ${
                  idx === plateIdx ? 'w-10 bg-[#B59168]' : 'w-4 bg-[#FAF8F4]/30 hover:bg-[#FAF8F4]/60'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] tracking-wide text-[#DDD6CB]/85">
            {currentPlate.caption}
          </span>
        </div>

        <button
          type="button"
          onClick={onExperience3D}
          className="cursor-pointer inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.2em] text-[#DDD6CB] hover:text-[#FAF8F4] transition-colors"
        >
          <span>{settings.studioTagline.split(' ')[0]} · Step Into 3D</span>
          <ArrowDown className="w-3.5 h-3.5 text-[#B59168]" />
        </button>
      </div>
    </section>
  );
};
