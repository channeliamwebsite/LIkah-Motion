import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Film } from 'lucide-react';
import {
  LIKAH_IMAGES,
  PROCESS_STAGES,
  type ProjectItem,
  type ServiceItem,
} from '../data/studioData';
import type { TransitionVideoSlot } from '../data/assetManifest';
import { ScrollScrubVideo } from './ScrollScrubVideo';

gsap.registerPlugin(ScrollTrigger);

export interface TourSceneDef {
  index: number;
  number: string;
  label: string;
  start: number;
  end: number;
}

export const TOUR_SCENES: TourSceneDef[] = [
  { index: 0, number: '01', label: 'Grand Entrance', start: 0.0, end: 0.11 },
  { index: 1, number: '02', label: 'The Arrival', start: 0.11, end: 0.22 },
  { index: 2, number: '03', label: 'Living Experience', start: 0.22, end: 0.35 },
  { index: 3, number: '04', label: 'Details That Define', start: 0.35, end: 0.48 },
  { index: 4, number: '05', label: 'Private Sanctuary', start: 0.48, end: 0.59 },
  { index: 5, number: '06', label: 'Our Projects', start: 0.59, end: 0.74 },
  { index: 6, number: '07', label: 'Our Expertise', start: 0.74, end: 0.84 },
  { index: 7, number: '08', label: 'Philosophy', start: 0.84, end: 0.92 },
  { index: 8, number: '09', label: 'Start a Space', start: 0.92, end: 1.0 },
];

const DETAIL_PLATES = [
  {
    id: 'detail-furniture',
    label: 'Sculpted Furniture Craft',
    caption: 'Curved timber armchairs, pleated brass lighting & full-height bronze drapery.',
    image: LIKAH_IMAGES.surumiLoungeChair,
    objectPosition: 'center center',
  },
  {
    id: 'detail-partition',
    label: 'Architectural Partitioning',
    caption: 'Circular solid-wood aperture with perforated geometric screening.',
    image: LIKAH_IMAGES.surumiCircularScreen,
    objectPosition: 'center center',
  },
  {
    id: 'detail-millwork',
    label: 'Bespoke Kitchen Millwork',
    caption: 'Fluted sage cabinetry, warm wood open shelving & glazed artisan tilework.',
    image: LIKAH_IMAGES.surumiKitchenWide,
    objectPosition: 'center center',
  },
  {
    id: 'detail-lighting',
    label: 'Lighting & Wood Joinery',
    caption: 'Indirect warm cove lighting framing monochrome gallery walls & tailored seating.',
    image: LIKAH_IMAGES.surumiGalleryWall,
    objectPosition: 'center 35%',
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function rangeProgress(p: number, start: number, end: number): number {
  if (end <= start) return 0;
  return clamp01((p - start) / (end - start));
}

/** Smooth trapezoidal crossfade weight with overlap so there are NEVER blank frames */
function layerOpacity(
  p: number,
  fadeInStart: number,
  fadeInEnd: number,
  fadeOutStart: number,
  fadeOutEnd: number
): number {
  if (p <= fadeInStart || p >= fadeOutEnd) return 0;
  if (p < fadeInEnd) return clamp01((p - fadeInStart) / (fadeInEnd - fadeInStart));
  if (p > fadeOutStart) return clamp01(1 - (p - fadeOutStart) / (fadeOutEnd - fadeOutStart));
  return 1;
}

interface CinematicTourEngineProps {
  projects: ProjectItem[];
  services: ServiceItem[];
  transitionSlots: TransitionVideoSlot[];
  onSelectProject: (project: ProjectItem) => void;
  onSelectService: (service: ServiceItem) => void;
  onOpenInquiry: (subject?: string) => void;
  onActiveSceneChange?: (scene: TourSceneDef) => void;
  scrollToSceneRef?: React.MutableRefObject<((sceneIndex: number) => void) | null>;
}

const EASE_CINEMA: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const CinematicTourEngine: React.FC<CinematicTourEngineProps> = ({
  projects,
  services,
  transitionSlots,
  onSelectProject,
  onSelectService,
  onOpenInquiry,
  onActiveSceneChange,
  scrollToSceneRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rawProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [entranceDone, setEntranceDone] = useState(false);
  const [hoveredServiceIdx, setHoveredServiceIdx] = useState<number | null>(null);

  const slotMap = useMemo(() => {
    const map = new Map<string, TransitionVideoSlot>();
    transitionSlots.forEach((s) => map.set(s.id, s));
    return map;
  }, [transitionSlots]);

  // Entrance trigger on mount
  useEffect(() => {
    const timer = window.setTimeout(() => setEntranceDone(true), 120);
    return () => window.clearTimeout(timer);
  }, []);

  // Single continuous GSAP ScrollTrigger timeline + smooth rAF interpolation
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        rawProgressRef.current = self.progress;
        if (prefersReduced) {
          smoothProgressRef.current = self.progress;
          setProgress(self.progress);
        }
      },
    });

    if (!prefersReduced) {
      const tick = () => {
        const diff = rawProgressRef.current - smoothProgressRef.current;
        if (Math.abs(diff) > 0.00015) {
          smoothProgressRef.current += diff * 0.14;
          setProgress(smoothProgressRef.current);
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    // Expose programmatic scene jumping for Header & CTA buttons
    if (scrollToSceneRef) {
      scrollToSceneRef.current = (sceneIndex: number) => {
        const scene = TOUR_SCENES[Math.max(0, Math.min(TOUR_SCENES.length - 1, sceneIndex))];
        const rect = container.getBoundingClientRect();
        const containerTop = window.scrollY + rect.top;
        const maxScroll = Math.max(1, container.offsetHeight - window.innerHeight);
        // Aim slightly inside the scene so its typography and visuals are crisp
        const targetFraction =
          scene.index === 0
            ? 0
            : scene.index === TOUR_SCENES.length - 1
              ? 0.975
              : scene.start + (scene.end - scene.start) * 0.32;
        window.scrollTo({
          top: containerTop + maxScroll * targetFraction,
          behavior: prefersReduced ? 'auto' : 'smooth',
        });
      };
    }

    return () => {
      trigger.kill();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (scrollToSceneRef) scrollToSceneRef.current = null;
    };
  }, [scrollToSceneRef]);

  // Determine current active scene (0..8)
  const activeScene = useMemo(() => {
    const found =
      TOUR_SCENES.find((s) => progress >= s.start && progress < s.end) ??
      TOUR_SCENES[TOUR_SCENES.length - 1];
    return found;
  }, [progress]);

  useEffect(() => {
    onActiveSceneChange?.(activeScene);
  }, [activeScene, onActiveSceneChange]);

  const jumpToScene = (idx: number) => {
    scrollToSceneRef?.current?.(idx);
  };

  // =========================================================================
  // SUB-SCENE NORMALIZED PROGRESS & VISUAL LAYER WEIGHTS (ZERO BLANK FRAMES)
  // =========================================================================
  const p1 = rangeProgress(progress, 0.0, 0.12);
  const p2 = rangeProgress(progress, 0.09, 0.23);
  const p3 = rangeProgress(progress, 0.2, 0.36);
  const p4 = rangeProgress(progress, 0.34, 0.49);
  const p5 = rangeProgress(progress, 0.46, 0.6);
  const p6 = rangeProgress(progress, 0.58, 0.75);
  const p7 = rangeProgress(progress, 0.73, 0.85);
  const p8 = rangeProgress(progress, 0.83, 0.93);
  const p9 = rangeProgress(progress, 0.91, 1.0);

  // Scene 01 (Grand Entrance) stays solid at p=0 and crossfades cleanly into Scene 02
  const op1 = progress < 0.09 ? 1 : clamp01(1 - (progress - 0.09) / 0.045);
  const op2a = layerOpacity(progress, 0.085, 0.125, 0.155, 0.185);
  const op2b = layerOpacity(progress, 0.145, 0.18, 0.215, 0.245);
  const op3 = layerOpacity(progress, 0.205, 0.24, 0.345, 0.375);

  // Scene 04 Details — 4 sequential close-up authentic LIKAH photographs
  const activeDetailIndex = Math.min(
    DETAIL_PLATES.length - 1,
    Math.floor(clamp01(p4) * DETAIL_PLATES.length)
  );
  const op4 = layerOpacity(progress, 0.34, 0.37, 0.47, 0.5);

  // Scene 05 Private Sanctuary (crossfading between master bedroom & cove suite)
  const op5a = layerOpacity(progress, 0.465, 0.495, 0.54, 0.57);
  const op5b = layerOpacity(progress, 0.53, 0.56, 0.585, 0.615);

  // Scene 06 Projects Exhibition
  const safeProjects = projects.length > 0 ? projects : [];
  const activeProjectIdx = Math.min(
    Math.max(0, safeProjects.length - 1),
    Math.floor(clamp01(p6) * Math.max(1, safeProjects.length))
  );
  const activeProject = safeProjects[activeProjectIdx];
  const op6 = layerOpacity(progress, 0.58, 0.61, 0.73, 0.76);

  // Scene 07 Expertise (6 services)
  const scrollServiceIdx = Math.min(
    Math.max(0, services.length - 1),
    Math.floor(clamp01(p7) * Math.max(1, services.length))
  );
  const displayServiceIdx = hoveredServiceIdx ?? scrollServiceIdx;
  const activeService = services[displayServiceIdx] ?? services[0];
  const op7 = layerOpacity(progress, 0.725, 0.755, 0.835, 0.865);

  // Scene 08 Philosophy
  const op8 = layerOpacity(progress, 0.83, 0.86, 0.915, 0.94);

  // Scene 09 Final Cinematic Moment (stays solid at 1.0)
  const op9 = progress > 0.935 ? 1 : clamp01((progress - 0.905) / 0.035);

  // Scene 03 Floating Architectural Labels (visible strictly when relevant visual region is on screen)
  const showMaterialityLabel = progress >= 0.23 && progress <= 0.295;
  const showLightFormLabel = progress >= 0.26 && progress <= 0.325;
  const showSpatialHarmonyLabel = progress >= 0.29 && progress <= 0.348;

  // Check if any real transition video is currently scrubbing
  const activeVideoSlot =
    progress >= 0.09 && progress < 0.16
      ? slotMap.get('exterior-to-entrance')
      : progress >= 0.16 && progress < 0.24
        ? slotMap.get('entrance-to-living')
        : progress >= 0.33 && progress < 0.4
          ? slotMap.get('living-to-details')
          : progress >= 0.46 && progress < 0.54
            ? slotMap.get('living-to-bedroom')
            : progress >= 0.57 && progress < 0.64
              ? slotMap.get('bedroom-to-projects')
              : undefined;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[780vh] lg:h-[960vh] bg-[#141311] text-[#FAF8F4]"
    >
      {/* =====================================================================
          FIXED / STICKY FULL-SCREEN CINEMATIC VISUAL STAGE
         ===================================================================== */}
      <div className="sticky top-0 left-0 w-full h-[100svh] overflow-hidden bg-[#141311]">
        {/* BASE SAFETY LAYER — guarantees zero blank frames at any scroll velocity */}
        <img
          src={LIKAH_IMAGES.surumiLiving}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover scale-105 opacity-30 pointer-events-none"
        />

        {/* SCENE 01: THE GRAND ENTRANCE (Authentic LIKAH Surumi Living Room) */}
        <div
          style={{ opacity: op1, visibility: op1 > 0.005 ? 'visible' : 'hidden' }}
          className="absolute inset-0 overflow-hidden will-change-[opacity]"
        >
          <motion.img
            src={LIKAH_IMAGES.surumiLiving}
            alt="Authentic LIKAH contemporary living room with warm taupe drapery, timber pelmet, and sculptural seating"
            referrerPolicy="no-referrer"
            initial={{ scale: 1.0 }}
            animate={{ scale: entranceDone ? 1.08 : 1.0 }}
            transition={{ duration: 10, ease: 'easeOut' }}
            style={{
              transform: `scale(${1.02 + p1 * 0.14}) translate3d(0, ${-p1 * 2.5}%, 0)`,
            }}
            className="w-full h-full object-cover object-center will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/86 via-[#141311]/35 to-[#141311]/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141311]/72 via-[#141311]/25 to-transparent" />
        </div>

        {/* SCENE 02A: APPROACH DRIVEWAY (with optional Exterior->Entrance Scroll-Scrub Video) */}
        <ScrollScrubVideo
          videoUrl={slotMap.get('exterior-to-entrance')?.videoUrl ?? null}
          posterImageUrl={LIKAH_IMAGES.gabledDriveway}
          alt="Curved natural stone driveway approaching a LIKAH gabled residence"
          progress={rangeProgress(progress, 0.09, 0.175)}
          opacity={op2a}
          scale={1.03 + rangeProgress(progress, 0.09, 0.175) * 0.14}
          translateY={-rangeProgress(progress, 0.09, 0.175) * 3}
          objectPosition="center 62%"
        />

        {/* SCENE 02B: ENTRANCE VERANDA (with optional Entrance->Living Scroll-Scrub Video) */}
        <ScrollScrubVideo
          videoUrl={slotMap.get('entrance-to-living')?.videoUrl ?? null}
          posterImageUrl={LIKAH_IMAGES.gabledVeranda}
          alt="LIKAH residence entrance veranda with pitched terracotta roof and double timber doors"
          progress={rangeProgress(progress, 0.15, 0.24)}
          opacity={op2b}
          scale={1.02 + rangeProgress(progress, 0.15, 0.24) * 0.18}
          translateY={-rangeProgress(progress, 0.15, 0.24) * 2}
          objectPosition="center center"
        />

        {/* SCENE 03: THE LIVING EXPERIENCE (Open-Plan Dining, Chandelier & Glass Threshold) */}
        <ScrollScrubVideo
          videoUrl={slotMap.get('living-to-details')?.videoUrl ?? null}
          posterImageUrl={LIKAH_IMAGES.surumiDiningOpen}
          alt="LIKAH open-plan dining, coffered wood ceiling, petal chandelier, and sliding glass partition"
          progress={p3}
          opacity={op3}
          scale={1.02 + p3 * 0.16}
          translateY={-p3 * 2.2}
          objectPosition="center center"
        />

        {/* SCENE 04: DETAILS THAT DEFINE (4 Authentic LIKAH Architectural Close-Ups) */}
        <div
          style={{ opacity: op4, visibility: op4 > 0.005 ? 'visible' : 'hidden' }}
          className="absolute inset-0 bg-[#141311] overflow-hidden will-change-[opacity]"
        >
          {DETAIL_PLATES.map((plate, idx) => {
            const segStart = idx / DETAIL_PLATES.length;
            const segEnd = (idx + 1) / DETAIL_PLATES.length;
            const localP = rangeProgress(p4, segStart, segEnd);
            const isCurrent = idx === activeDetailIndex;
            return (
              <div
                key={plate.id}
                style={{
                  opacity: isCurrent ? 1 : 0,
                  transform: `scale(${1.03 + localP * 0.1})`,
                }}
                className="absolute inset-0 transition-opacity duration-700 will-change-[opacity,transform]"
              >
                <img
                  src={plate.image}
                  alt={plate.caption}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: plate.objectPosition }}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/88 via-[#141311]/28 to-[#141311]/55" />
        </div>

        {/* SCENE 05: THE PRIVATE SANCTUARY (Authentic LIKAH Bedrooms + Living->Bedroom Video) */}
        <ScrollScrubVideo
          videoUrl={slotMap.get('living-to-bedroom')?.videoUrl ?? null}
          posterImageUrl={LIKAH_IMAGES.bedroomClassicMaster}
          alt="LIKAH master bedroom sanctuary with solid wood headboard, brass sconces, and wall moldings"
          progress={rangeProgress(progress, 0.47, 0.56)}
          opacity={op5a}
          scale={1.02 + rangeProgress(progress, 0.47, 0.56) * 0.14}
          objectPosition="center center"
        />
        <ScrollScrubVideo
          videoUrl={slotMap.get('bedroom-to-projects')?.videoUrl ?? null}
          posterImageUrl={LIKAH_IMAGES.bedroomCoveSuite}
          alt="LIKAH residential bedroom suite with recessed cove lighting and warm wainscoting"
          progress={rangeProgress(progress, 0.53, 0.61)}
          opacity={op5b}
          scale={1.02 + rangeProgress(progress, 0.53, 0.61) * 0.12}
          objectPosition="center center"
        />

        {/* SCENE 06: EXPLORE OUR PROJECTS (Scroll-Transitioning Authentic LIKAH Exhibition) */}
        <div
          style={{ opacity: op6, visibility: op6 > 0.005 ? 'visible' : 'hidden' }}
          className="absolute inset-0 bg-[#141311] overflow-hidden will-change-[opacity]"
        >
          {safeProjects.map((project, idx) => {
            const isCurrent = idx === activeProjectIdx;
            const segStart = idx / Math.max(1, safeProjects.length);
            const segEnd = (idx + 1) / Math.max(1, safeProjects.length);
            const localP = rangeProgress(p6, segStart, segEnd);
            return (
              <div
                key={project.id}
                style={{
                  opacity: isCurrent ? 1 : 0,
                  clipPath: isCurrent ? 'inset(0% 0% 0% 0%)' : 'inset(8% 0% 0% 0%)',
                  transform: `scale(${1.02 + localP * 0.09})`,
                }}
                className="absolute inset-0 transition-all duration-700 ease-out will-change-[opacity,transform]"
              >
                <img
                  src={project.heroImage}
                  alt={project.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
          <div className="absolute inset-0 bg-gradient-to-r from-[#141311]/90 via-[#141311]/50 to-[#141311]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/85 via-transparent to-[#141311]/45" />
        </div>

        {/* SCENE 07: OUR EXPERTISE (6 Disciplines Over Authentic Photographic Backdrops) */}
        <div
          style={{ opacity: op7, visibility: op7 > 0.005 ? 'visible' : 'hidden' }}
          className="absolute inset-0 bg-[#141311] overflow-hidden will-change-[opacity]"
        >
          {services.map((svc, idx) => (
            <img
              key={svc.id}
              src={svc.image}
              alt={`${svc.title} by LIKAH Design Studio`}
              loading="lazy"
              referrerPolicy="no-referrer"
              style={{
                opacity: idx === displayServiceIdx ? 0.55 : 0,
                transform: `scale(${idx === displayServiceIdx ? 1.06 : 1.01})`,
              }}
              className="absolute inset-0 w-full h-full object-cover transition-all duration-700 will-change-[opacity,transform]"
            />
          ))}
          <div className="absolute inset-0 bg-[#141311]/62" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/92 via-transparent to-[#141311]/68" />
        </div>

        {/* SCENE 08: THE LIKAH PHILOSOPHY */}
        <div
          style={{ opacity: op8, visibility: op8 > 0.005 ? 'visible' : 'hidden' }}
          className="absolute inset-0 bg-[#141311] overflow-hidden will-change-[opacity]"
        >
          <img
            src={LIKAH_IMAGES.familyLivingHall}
            alt="Authentic LIKAH residential living hall with wooden ceiling beams and backlit marble alcove"
            loading="lazy"
            referrerPolicy="no-referrer"
            style={{
              transform: `scale(${1.03 + p8 * 0.1})`,
            }}
            className="w-full h-full object-cover opacity-52 will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/92 via-[#141311]/55 to-[#141311]/72" />
        </div>

        {/* SCENE 09: FINAL CINEMATIC MOMENT */}
        <div
          style={{ opacity: op9, visibility: op9 > 0.005 ? 'visible' : 'hidden' }}
          className="absolute inset-0 bg-[#141311] overflow-hidden will-change-[opacity]"
        >
          <img
            src={LIKAH_IMAGES.surumiDiningOpen}
            alt="Signature LIKAH residential architectural composition"
            loading="lazy"
            referrerPolicy="no-referrer"
            style={{
              transform: `scale(${1.08 - p9 * 0.05})`,
            }}
            className="w-full h-full object-cover will-change-transform"
          />
          <div className="absolute inset-0 bg-[#141311]/66" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/94 via-[#141311]/45 to-[#141311]/65" />
        </div>

        {/* UNIVERSAL SUBTLE VIGNETTE SCRIM FOR SCENES 02–05 LEGIBILITY */}
        {(op2a > 0.01 || op2b > 0.01 || op3 > 0.01 || op5a > 0.01 || op5b > 0.01) && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141311]/82 via-[#141311]/15 to-[#141311]/45"
          />
        )}

        {/* =====================================================================
            FOREGROUND EDITORIAL TYPOGRAPHY & INTERACTIVE OVERLAYS (FRAMER MOTION)
           ===================================================================== */}

        {/* SCENE 01 OVERLAY — THE GRAND ENTRANCE */}
        <AnimatePresence>
          {activeScene.index === 0 && (
            <motion.div
              key="overlay-scene-01"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.55, ease: EASE_CINEMA }}
              className="absolute inset-0 z-20 flex flex-col justify-between max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-10 pointer-events-none"
            >
              <div className="my-auto max-w-4xl pointer-events-auto">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.15, ease: EASE_CINEMA }}
                  className="text-xs sm:text-[13px] tracking-[0.24em] text-[#DDD6CB] mb-6"
                >
                  LIKAH Design Studio · Kerala, India
                </motion.p>

                <div className="overflow-hidden">
                  <motion.h1
                    initial={{ y: '108%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.95, delay: 0.2, ease: EASE_CINEMA }}
                    className="font-editorial text-[clamp(2.85rem,6.5vw,6.2rem)] leading-[0.98] font-light tracking-[-0.015em] text-[#FAF8F4]"
                  >
                    BEYOND DESIGN.
                  </motion.h1>
                </div>
                <div className="overflow-hidden">
                  <motion.span
                    initial={{ y: '108%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.95, delay: 0.34, ease: EASE_CINEMA }}
                    className="block font-editorial text-[clamp(2.85rem,6.5vw,6.2rem)] leading-[0.98] font-light tracking-[-0.015em] text-[#DDD6CB]"
                  >
                    INTO LIVING.
                  </motion.span>
                </div>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.52, ease: EASE_CINEMA }}
                  className="mt-7 max-w-xl text-base sm:text-lg text-[#E7E0D5]/90 font-light leading-relaxed"
                >
                  Spaces thoughtfully imagined. Experiences beautifully crafted.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.68, ease: EASE_CINEMA }}
                  className="mt-10 flex flex-wrap items-center gap-5"
                >
                  <button
                    type="button"
                    onClick={() => jumpToScene(1)}
                    className="inline-flex items-center gap-3 bg-[#FAF8F4] text-[#141311] px-7 py-3.5 text-xs font-medium tracking-[0.18em] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Explore Experience</span>
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToScene(5)}
                    className="text-xs tracking-[0.18em] text-[#FAF8F4]/90 hover:text-[#B59168] pb-1.5 border-b border-[#FAF8F4]/35 hover:border-[#B59168] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Featured Projects
                  </button>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.85, duration: 0.6 }}
                className="flex items-end justify-between gap-4 pointer-events-auto"
              >
                <span className="text-xs text-[#C7BEB1]/85 tracking-wide hidden sm:inline">
                  Authentic Completed Residence · The Surumi Residence
                </span>
                <button
                  type="button"
                  onClick={() => jumpToScene(1)}
                  className="ml-auto inline-flex items-center gap-3 text-xs tracking-[0.2em] text-[#DDD6CB] hover:text-[#FAF8F4] transition-colors cursor-pointer"
                >
                  <span>Scroll to Enter</span>
                  <motion.span
                    animate={{ y: [0, 5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <ArrowDown className="w-4 h-4 text-[#B59168]" />
                  </motion.span>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCENE 02 OVERLAY — ENTER THE SPACE ("THE ART OF ARRIVAL") */}
        <AnimatePresence>
          {activeScene.index === 1 && (
            <motion.div
              key="overlay-scene-02"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.55, ease: EASE_CINEMA }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pb-16 sm:pb-20"
            >
              <div className="max-w-2xl">
                <div className="flex items-center gap-3 text-xs tracking-[0.26em] text-[#B59168] mb-3">
                  <span className="tabular-nums">02</span>
                  <span aria-hidden="true">·</span>
                  <span>THE ART OF ARRIVAL</span>
                </div>
                <h2 className="font-editorial text-[clamp(2.2rem,4.5vw,4.2rem)] leading-[1.06] font-light text-[#FAF8F4]">
                  Crossing From Landscape Into Sheltered Calm.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#E7E0D5]/85 font-light max-w-lg leading-relaxed">
                  A curved natural stone approach leads past terracotta screening to the shaded
                  veranda and timber doors—preparing the senses before the interior unfolds.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCENE 03 OVERLAY — THE LIVING EXPERIENCE + FLOATING ARCHITECTURAL LABELS */}
        <AnimatePresence>
          {activeScene.index === 2 && (
            <motion.div
              key="overlay-scene-03"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="pointer-events-none absolute inset-0 z-20 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16"
            >
              {/* Floating Architectural Labels — appear only when relevant visual segment is active */}
              <AnimatePresence>
                {showMaterialityLabel && (
                  <motion.div
                    key="label-materiality"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.45, ease: EASE_CINEMA }}
                    className="hidden md:block absolute left-[14%] bottom-[26%] bg-[#141311]/82 border border-[#FAF8F4]/18 px-4 py-2.5 max-w-[230px]"
                  >
                    <p className="text-[11px] tracking-[0.22em] text-[#B59168] font-medium">
                      MATERIALITY
                    </p>
                    <p className="mt-1 text-xs text-[#E7E0D5]/90 font-light">
                      Veined stone dining surface paired with natural wood door frames.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showLightFormLabel && (
                  <motion.div
                    key="label-light-form"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.45, ease: EASE_CINEMA }}
                    className="hidden md:block absolute left-[42%] top-[20%] bg-[#141311]/82 border border-[#FAF8F4]/18 px-4 py-2.5 max-w-[240px]"
                  >
                    <p className="text-[11px] tracking-[0.22em] text-[#B59168] font-medium">
                      LIGHT &amp; FORM
                    </p>
                    <p className="mt-1 text-xs text-[#E7E0D5]/90 font-light">
                      Sculptural floral pendant suspended beneath coffered ceiling beams.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showSpatialHarmonyLabel && (
                  <motion.div
                    key="label-spatial-harmony"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.45, ease: EASE_CINEMA }}
                    className="hidden md:block absolute right-[10%] top-[44%] bg-[#141311]/82 border border-[#FAF8F4]/18 px-4 py-2.5 max-w-[240px]"
                  >
                    <p className="text-[11px] tracking-[0.22em] text-[#B59168] font-medium">
                      SPATIAL HARMONY
                    </p>
                    <p className="mt-1 text-xs text-[#E7E0D5]/90 font-light">
                      Sliding tinted glass uniting dining, kitchen, and media lounge seamlessly.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bottom Scene 03 Caption */}
              <div className="absolute bottom-14 sm:bottom-16 left-6 sm:left-10 lg:left-16 right-6 max-w-2xl">
                <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.24em] text-[#B59168] mb-2.5">
                  <span className="tabular-nums">03</span>
                  <span aria-hidden="true">·</span>
                  <span>THE LIVING EXPERIENCE</span>
                </div>
                <h2 className="font-editorial text-[clamp(2rem,4vw,3.6rem)] leading-[1.08] font-light text-[#FAF8F4]">
                  Connected Volumes Composed Around Daily Gathering.
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] tracking-[0.18em] text-[#DDD6CB] md:hidden">
                  <span>MATERIALITY</span>
                  <span aria-hidden="true">·</span>
                  <span>LIGHT &amp; FORM</span>
                  <span aria-hidden="true">·</span>
                  <span>SPATIAL HARMONY</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCENE 04 OVERLAY — DETAILS THAT DEFINE */}
        <AnimatePresence>
          {activeScene.index === 3 && (
            <motion.div
              key="overlay-scene-04"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.5, ease: EASE_CINEMA }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-16"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs tracking-[0.24em] text-[#B59168]">
                  <span className="tabular-nums">04</span>
                  <span aria-hidden="true">·</span>
                  <span>DETAILS THAT DEFINE</span>
                </div>
                <span className="text-xs text-[#DDD6CB] tabular-nums tracking-[0.18em]">
                  0{activeDetailIndex + 1} / 0{DETAIL_PLATES.length}
                </span>
              </div>

              <div className="max-w-2xl">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={DETAIL_PLATES[activeDetailIndex].id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.42, ease: EASE_CINEMA }}
                  >
                    <h2 className="font-editorial text-[clamp(2.2rem,4.4vw,4.1rem)] leading-[1.06] font-light text-[#FAF8F4]">
                      {DETAIL_PLATES[activeDetailIndex].label}
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-[#E7E0D5]/88 font-light max-w-xl leading-relaxed">
                      {DETAIL_PLATES[activeDetailIndex].caption}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-6 flex items-center gap-2">
                  {DETAIL_PLATES.map((plate, i) => (
                    <span
                      key={plate.id}
                      className={`h-[2px] transition-all duration-300 ${
                        i === activeDetailIndex ? 'w-12 bg-[#B59168]' : 'w-5 bg-[#FAF8F4]/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCENE 05 OVERLAY — THE PRIVATE SANCTUARY */}
        <AnimatePresence>
          {activeScene.index === 4 && (
            <motion.div
              key="overlay-scene-05"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.55, ease: EASE_CINEMA }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pb-16 sm:pb-20"
            >
              <div className="max-w-3xl">
                <div className="flex items-center gap-3 text-xs tracking-[0.24em] text-[#B59168] mb-4">
                  <span className="tabular-nums">05</span>
                  <span aria-hidden="true">·</span>
                  <span>THE PRIVATE SANCTUARY</span>
                </div>
                <h2 className="font-editorial text-[clamp(2.4rem,5vw,4.8rem)] leading-[1.03] font-light text-[#FAF8F4] text-balance">
                  DESIGNED FOR THE WAY YOU LIVE.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#E7E0D5]/85 font-light max-w-xl leading-relaxed">
                  {p5 < 0.52
                    ? 'Quiet symmetry in warm wood, framed wall paneling, and soft bedside sconce light built for restorative evenings.'
                    : 'Recessed ceiling coves and flush integrated storage keep personal suites serene and uncluttered.'}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCENE 06 OVERLAY — EXPLORE OUR PROJECTS */}
        <AnimatePresence>
          {activeScene.index === 5 && activeProject && (
            <motion.div
              key="overlay-scene-06"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 z-20 flex flex-col justify-between max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-14 pointer-events-none"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs tracking-[0.24em] text-[#B59168]">
                  <span className="tabular-nums">06</span>
                  <span aria-hidden="true">·</span>
                  <span>EXPLORE OUR PROJECTS</span>
                </div>
                <span className="text-xs text-[#DDD6CB] tabular-nums tracking-[0.18em]">
                  {activeProject.number} / 0{safeProjects.length}
                </span>
              </div>

              <div className="my-auto max-w-2xl pointer-events-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProject.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.45, ease: EASE_CINEMA }}
                  >
                    <span className="font-editorial text-6xl sm:text-7xl leading-none font-light text-[#B59168] tabular-nums block mb-2">
                      {activeProject.number}
                    </span>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs tracking-[0.18em] text-[#DDD6CB] mb-3">
                      <span>{activeProject.category}</span>
                      <span aria-hidden="true" className="text-[#B59168]">·</span>
                      <span>{activeProject.location}</span>
                    </div>
                    <h2 className="font-editorial text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[1.04] font-light text-[#FAF8F4]">
                      {activeProject.title}
                    </h2>
                    <p className="mt-4 text-sm sm:text-base text-[#E7E0D5]/88 font-light leading-relaxed max-w-xl">
                      {activeProject.summary}
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-5">
                      <button
                        type="button"
                        onClick={() => onSelectProject(activeProject)}
                        className="inline-flex items-center gap-3 bg-[#FAF8F4] text-[#141311] px-7 py-3.5 text-xs font-medium tracking-[0.18em] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Enter Project</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Project Index Selector */}
              <div className="flex flex-wrap items-center gap-6 pointer-events-auto">
                {safeProjects.map((proj, idx) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onSelectProject(proj)}
                    className={`text-xs tracking-[0.14em] pb-1.5 border-b transition-colors whitespace-nowrap cursor-pointer ${
                      idx === activeProjectIdx
                        ? 'text-[#FAF8F4] border-[#B59168]'
                        : 'text-[#C7BEB1]/70 border-transparent hover:text-[#FAF8F4]'
                    }`}
                  >
                    <span className="tabular-nums mr-1.5 text-[#B59168]">{proj.number}</span>
                    <span>{proj.title}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCENE 07 OVERLAY — OUR EXPERTISE (6 Disciplines) */}
        <AnimatePresence>
          {activeScene.index === 6 && (
            <motion.div
              key="overlay-scene-07"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0 z-20 flex flex-col justify-center max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-20 pb-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-3 text-xs tracking-[0.24em] text-[#B59168] mb-4">
                    <span className="tabular-nums">07</span>
                    <span aria-hidden="true">·</span>
                    <span>OUR EXPERTISE</span>
                  </div>
                  <h2 className="font-editorial text-[clamp(2.2rem,4vw,3.8rem)] leading-[1.06] font-light text-[#FAF8F4]">
                    Six Integrated Disciplines Under One Studio.
                  </h2>
                  {activeService && (
                    <p className="mt-4 text-sm sm:text-base text-[#E7E0D5]/85 font-light leading-relaxed max-w-md">
                      {activeService.shortDesc}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-7 divide-y divide-[#FAF8F4]/16 border-y border-[#FAF8F4]/16">
                  {services.map((svc, idx) => {
                    const active = idx === displayServiceIdx;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onMouseEnter={() => setHoveredServiceIdx(idx)}
                        onMouseLeave={() => setHoveredServiceIdx(null)}
                        onClick={() => onSelectService(svc)}
                        className="w-full py-3.5 sm:py-4 flex items-center justify-between gap-4 text-left group cursor-pointer"
                      >
                        <div className="flex items-baseline gap-4 sm:gap-6">
                          <span
                            className={`font-editorial text-xl sm:text-2xl tabular-nums transition-colors ${
                              active ? 'text-[#B59168]' : 'text-[#8B7F71]'
                            }`}
                          >
                            {svc.number}
                          </span>
                          <span
                            className={`font-editorial text-2xl sm:text-4xl font-light transition-all duration-200 ${
                              active
                                ? 'text-[#FAF8F4] translate-x-2'
                                : 'text-[#DDD6CB]/65 group-hover:text-[#FAF8F4]'
                            }`}
                          >
                            {svc.title}
                          </span>
                        </div>
                        <ArrowUpRight
                          className={`w-4 h-4 transition-colors shrink-0 ${
                            active ? 'text-[#B59168]' : 'text-[#8B7F71]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCENE 08 OVERLAY — THE LIKAH PHILOSOPHY */}
        <AnimatePresence>
          {activeScene.index === 7 && (
            <motion.div
              key="overlay-scene-08"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.55, ease: EASE_CINEMA }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-center max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-20 pb-12"
            >
              <div className="max-w-4xl">
                <div className="flex items-center gap-3 text-xs tracking-[0.24em] text-[#B59168] mb-5">
                  <span className="tabular-nums">08</span>
                  <span aria-hidden="true">·</span>
                  <span>THE LIKAH PHILOSOPHY</span>
                </div>
                <h2 className="font-editorial text-[clamp(2.5rem,5.4vw,5.2rem)] leading-[1.02] font-light text-[#FAF8F4] text-balance">
                  GOOD DESIGN IS NOT JUST SEEN.
                  <span className="block text-[#DDD6CB]">IT IS EXPERIENCED.</span>
                </h2>
                <p className="mt-6 text-sm sm:text-base text-[#E7E0D5]/88 font-light leading-relaxed max-w-2xl">
                  From discovery and concept ideation to construction, bespoke furnishings, and
                  long-term aftercare, LIKAH Design Studio aligns architecture and interior living
                  around the distinct rhythm of every client.
                </p>

                {/* Quiet 7-Stage Process Strip */}
                <div className="mt-10 pt-6 border-t border-[#FAF8F4]/16 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#DDD6CB]/85">
                  {PROCESS_STAGES.map((stage, i) => (
                    <React.Fragment key={stage.number}>
                      <span className="whitespace-nowrap">
                        <span className="text-[#B59168] tabular-nums mr-1.5">{stage.number}</span>
                        {stage.title}
                      </span>
                      {i < PROCESS_STAGES.length - 1 && (
                        <span aria-hidden="true" className="text-[#6E6357]">·</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SCENE 09 OVERLAY — FINAL CINEMATIC MOMENT */}
        <AnimatePresence>
          {activeScene.index === 8 && (
            <motion.div
              key="overlay-scene-09"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE_CINEMA }}
              className="absolute inset-0 z-20 flex flex-col justify-center items-start max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-20 pb-14"
            >
              <div className="max-w-4xl">
                <div className="flex items-center gap-3 text-xs tracking-[0.24em] text-[#B59168] mb-5">
                  <span className="tabular-nums">09</span>
                  <span aria-hidden="true">·</span>
                  <span>LIKAH DESIGN STUDIO</span>
                </div>
                <h2 className="font-editorial text-[clamp(2.6rem,5.6vw,5.4rem)] leading-[1.02] font-light text-[#FAF8F4] text-balance">
                  LET&apos;S CREATE A SPACE
                  <span className="block text-[#DDD6CB]">THAT FEELS LIKE YOURS.</span>
                </h2>

                <div className="mt-10 flex flex-wrap items-center gap-4 sm:gap-5">
                  <button
                    type="button"
                    onClick={() => jumpToScene(5)}
                    className="px-7 py-3.5 border border-[#FAF8F4]/40 text-[#FAF8F4] text-xs font-medium tracking-[0.18em] hover:border-[#B59168] hover:text-[#B59168] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    EXPLORE PROJECTS
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenInquiry('New Architectural / Interior Project')}
                    className="inline-flex items-center gap-3 bg-[#FAF8F4] text-[#141311] px-7 py-3.5 text-xs font-medium tracking-[0.18em] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>START A PROJECT</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* RIGHT-EDGE QUIET ARCHITECTURAL SCENE CHAPTER RAIL (Desktop) */}
        <nav
          aria-label="Architectural film scenes"
          className="hidden lg:flex fixed right-7 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2.5"
        >
          {TOUR_SCENES.map((scene) => {
            const isCurrent = scene.index === activeScene.index;
            return (
              <button
                key={scene.number}
                type="button"
                onClick={() => jumpToScene(scene.index)}
                aria-label={`Jump to Scene ${scene.number}: ${scene.label}`}
                className="group flex items-center gap-3 py-0.5 cursor-pointer"
              >
                <span
                  className={`text-[11px] tracking-[0.14em] transition-opacity duration-200 ${
                    isCurrent
                      ? 'opacity-100 text-[#FAF8F4]'
                      : 'opacity-0 group-hover:opacity-85 text-[#DDD6CB]'
                  }`}
                >
                  {scene.label}
                </span>
                <span
                  className={`text-[11px] tabular-nums transition-colors ${
                    isCurrent ? 'text-[#B59168] font-medium' : 'text-[#C7BEB1]/45 group-hover:text-[#FAF8F4]'
                  }`}
                >
                  {scene.number}
                </span>
                <span
                  className={`h-px transition-all duration-300 ${
                    isCurrent ? 'w-7 bg-[#B59168]' : 'w-3 bg-[#FAF8F4]/30 group-hover:w-5'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* SUBTLE CONTINUOUS SCROLL PROGRESS BAR AT BOTTOM EDGE */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 z-30 h-[2px] bg-[#FAF8F4]/12">
          <div
            style={{
              transform: `scaleX(${Math.max(0.02, progress)})`,
              transformOrigin: 'left center',
            }}
            className="w-full h-full bg-[#B59168]"
          />
        </div>

        {/* DISCREET ACTIVE VIDEO SCRUB INDICATOR (ONLY IF REAL VIDEO ASSET IS ATTACHED) */}
        {activeVideoSlot?.videoUrl && (
          <div className="pointer-events-none absolute top-24 right-6 lg:right-16 z-30 inline-flex items-center gap-2 text-[11px] tracking-[0.16em] text-[#DDD6CB]/80">
            <Film className="w-3.5 h-3.5 text-[#B59168]" />
            <span>Scroll-Scrubbed Sequence</span>
          </div>
        )}
      </div>
    </div>
  );
};
