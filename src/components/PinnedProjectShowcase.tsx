import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/studioData';

gsap.registerPlugin(ScrollTrigger);

interface PinnedProjectShowcaseProps {
  onSelectProject: (project: ProjectItem) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const PinnedProjectShowcase: React.FC<PinnedProjectShowcaseProps> = ({
  onSelectProject,
}) => {
  const desktopPinRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollFraction, setScrollFraction] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const container = desktopPinRef.current;
      if (!container) return;

      const trigger = ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: () => `+=${PROJECTS.length * 95}%`,
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          setScrollFraction(progress);
          const idx = Math.min(
            PROJECTS.length - 1,
            Math.floor(progress * PROJECTS.length)
          );
          setActiveIndex((prev) => (prev === idx ? prev : idx));
        },
      });

      return () => {
        trigger.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  const currentProject = PROJECTS[activeIndex];
  // Dynamic expanding architectural image scale within each chapter
  const chapterProgress = (scrollFraction * PROJECTS.length) % 1;
  const subtleFrameScale = 1.02 + chapterProgress * 0.06;

  return (
    <section
      id="signature-showcase"
      className="relative w-full bg-[#141311] text-[#FAF8F4]"
    >
      {/* =================================================================
          DESKTOP: GSAP SCROLLTRIGGER PINNED ARCHITECTURAL ENVIRONMENTS
         ================================================================= */}
      <div
        ref={desktopPinRef}
        style={{ backgroundColor: currentProject.atmosphereTone }}
        className="hidden lg:flex relative w-full h-screen overflow-hidden transition-colors duration-700"
      >
        {/* Left Atmospheric Editorial Panel (42% width) */}
        <div className="relative z-20 w-[44%] h-full flex flex-col justify-between px-14 xl:px-20 py-14 border-r border-[#FAF8F4]/10">
          {/* Top Kicker & Animated Chapter Counter */}
          <div className="flex items-center justify-between pt-8">
            <div className="flex items-center gap-3 text-xs tracking-[0.22em] text-[#B59168]">
              <span>Signature Showcase</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#DDD6CB]">Scroll Environments</span>
            </div>
            <div className="text-xs text-[#C7BEB1] tabular-nums tracking-[0.18em]">
              <span className="text-[#FAF8F4] font-medium">{currentProject.number}</span>
              <span className="mx-1.5 text-[#6E6357]">/</span>
              <span>0{PROJECTS.length}</span>
            </div>
          </div>

          {/* Center Animated Project Monograph */}
          <div className="my-auto py-8">
            <div className="overflow-hidden mb-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`num-${currentProject.id}`}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="font-editorial text-7xl xl:text-8xl leading-none font-light text-[#9E7B56] tabular-nums"
                >
                  {currentProject.number}
                </motion.div>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`content-${currentProject.id}`}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.55, ease: EASE_OUT }}
              >
                <div className="flex flex-wrap items-center gap-2.5 text-xs tracking-[0.16em] text-[#C7BEB1] mb-4">
                  <span>{currentProject.category}</span>
                  <span aria-hidden="true" className="text-[#9E7B56]">·</span>
                  <span>{currentProject.location}</span>
                </div>

                <h2 className="font-editorial text-4xl xl:text-5xl leading-[1.06] font-light text-[#FAF8F4] text-balance">
                  {currentProject.title}
                </h2>

                <p className="mt-5 text-sm xl:text-base leading-relaxed text-[#DDD6CB]/80 font-light max-w-md">
                  {currentProject.summary}
                </p>

                <div className="mt-6 pt-5 border-t border-[#FAF8F4]/12 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#C7BEB1]/80">
                  {currentProject.materials.slice(0, 3).map((mat, i) => (
                    <React.Fragment key={mat}>
                      <span>{mat}</span>
                      {i < 2 && <span aria-hidden="true" className="text-[#6E6357]">·</span>}
                    </React.Fragment>
                  ))}
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => onSelectProject(currentProject)}
                    data-cursor="View Project"
                    className="group inline-flex items-center gap-3 bg-[#FAF8F4] text-[#141311] px-6 py-3 text-xs font-medium tracking-[0.12em] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors whitespace-nowrap"
                  >
                    <span>Explore Environment</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Interactive Environment Selector & Progress Line */}
          <div>
            <div className="flex items-center gap-6 mb-4">
              {PROJECTS.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`text-xs tracking-[0.16em] pb-1.5 border-b transition-colors tabular-nums ${
                    idx === activeIndex
                      ? 'text-[#FAF8F4] border-[#9E7B56]'
                      : 'text-[#8B7F71] border-transparent hover:text-[#DDD6CB]'
                  }`}
                >
                  {proj.number}
                </button>
              ))}
            </div>
            <div className="w-full h-px bg-[#FAF8F4]/15 overflow-hidden">
              <div
                style={{
                  transform: `scaleX(${Math.max(0.06, scrollFraction)})`,
                  transformOrigin: 'left center',
                }}
                className="w-full h-full bg-[#B59168] transition-transform duration-100"
              />
            </div>
          </div>
        </div>

        {/* Right Full-Height Expanding Architectural Image Stage (56% width) */}
        <div
          onClick={() => onSelectProject(currentProject)}
          data-cursor="View Project"
          className="relative w-[56%] h-full overflow-hidden cursor-pointer group"
        >
          <AnimatePresence mode="sync">
            <motion.div
              key={currentProject.id}
              initial={{ clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.9 }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.85, ease: EASE_OUT }}
              className="absolute inset-0"
            >
              <img
                src={currentProject.heroImage}
                alt={currentProject.title}
                referrerPolicy="no-referrer"
                style={{ transform: `scale(${subtleFrameScale})` }}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 will-change-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/70 via-transparent to-[#141311]/20" />
            </motion.div>
          </AnimatePresence>

          {/* Architectural Caption Overlay */}
          <div className="absolute bottom-10 left-10 right-10 z-10 flex items-end justify-between pointer-events-none">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#DDD6CB]">
                {currentProject.scope}
              </p>
              <p className="font-editorial text-2xl text-[#FAF8F4] mt-1">
                {currentProject.subtitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================
          MOBILE / TABLET: EDITORIAL STACKED ARCHITECTURAL ENVIRONMENTS
         ================================================================= */}
      <div className="lg:hidden py-20 px-6 sm:px-10 space-y-16">
        <div>
          <span className="text-xs tracking-[0.22em] text-[#B59168]">Signature Environments</span>
          <h2 className="font-editorial text-4xl font-light text-[#FAF8F4] mt-3">
            Spaces Designed to Be Felt
          </h2>
        </div>

        <div className="space-y-14">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              onClick={() => onSelectProject(project)}
              className="group border-b border-[#FAF8F4]/12 pb-12 cursor-pointer"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#1E1C19] mb-6">
                <img
                  src={project.heroImage}
                  alt={project.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-editorial text-3xl text-[#9E7B56] tabular-nums">
                  {project.number}
                </span>
                <span className="text-xs tracking-[0.16em] text-[#C7BEB1]">
                  {project.category} · {project.location}
                </span>
              </div>
              <h3 className="font-editorial text-3xl font-light text-[#FAF8F4] mt-2">
                {project.title}
              </h3>
              <p className="mt-3 text-sm text-[#DDD6CB]/80 leading-relaxed">{project.summary}</p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectProject(project);
                }}
                className="mt-5 inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#FAF8F4] border-b border-[#9E7B56] pb-1"
              >
                <span>View Project</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#B59168]" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
