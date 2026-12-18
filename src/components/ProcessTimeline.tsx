import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_STAGES } from '../data/studioData';
import { AnimatedTypography } from './AnimatedTypography';
import { ScrollReveal } from './ScrollReveal';

gsap.registerPlugin(ScrollTrigger);

export const ProcessTimeline: React.FC = () => {
  const pinSectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const container = pinSectionRef.current;
      const track = trackRef.current;
      if (!container || !track) return;

      const getScrollAmount = () => Math.max(0, track.scrollWidth - container.clientWidth + 120);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: () => `+=${getScrollAmount() * 1.15}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            setProgress(self.progress);
            const idx = Math.min(
              PROCESS_STAGES.length - 1,
              Math.floor(self.progress * PROCESS_STAGES.length)
            );
            setActiveStage((prev) => (prev === idx ? prev : idx));
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      id="process"
      className="relative w-full bg-[#F5F1EA] text-[#141311] border-t border-[#141311]/10"
    >
      {/* =================================================================
          DESKTOP: HORIZONTAL SCROLL-DRIVEN ARCHITECTURAL TIMELINE
         ================================================================= */}
      <div
        ref={pinSectionRef}
        className="hidden lg:flex flex-col justify-between h-screen w-full overflow-hidden py-16"
      >
        {/* Top Editorial Header + Active Stage Counter */}
        <div className="max-w-[1440px] w-full mx-auto px-16 pt-8 flex items-end justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 text-xs tracking-[0.22em] text-[#6E6357] mb-3">
              <span>Our Design Process</span>
              <span aria-hidden="true">·</span>
              <span>Seven Disciplined Stages</span>
            </div>
            <h2 className="font-editorial text-5xl xl:text-6xl leading-[1.04] font-light text-[#141311]">
              Choreographed From First Line to Handover
            </h2>
          </div>

          <div className="text-right shrink-0">
            <div className="font-editorial text-5xl text-[#9E7B56] tabular-nums leading-none">
              {PROCESS_STAGES[activeStage].number}
              <span className="text-2xl text-[#8B7F71]"> / 07</span>
            </div>
            <p className="mt-1.5 text-xs tracking-[0.16em] text-[#6E6357]">
              {PROCESS_STAGES[activeStage].title}
            </p>
          </div>
        </div>

        {/* Horizontal Scrubbed Architectural Stage Rail */}
        <div className="relative w-full my-auto overflow-visible">
          {/* Continuous Architectural Datum Line */}
          <div className="absolute top-[52px] inset-x-0 h-px bg-[#141311]/12 pointer-events-none" />

          <div
            ref={trackRef}
            className="flex items-stretch gap-10 pl-16 xl:pl-24 pr-32 will-change-transform"
          >
            {PROCESS_STAGES.map((stage, idx) => {
              const isActive = idx === activeStage;
              const isPast = idx < activeStage;
              return (
                <article
                  key={stage.number}
                  className={`relative w-[420px] xl:w-[460px] shrink-0 pt-2 transition-opacity duration-300 ${
                    isActive ? 'opacity-100' : isPast ? 'opacity-65' : 'opacity-45'
                  }`}
                >
                  {/* Precision Architectural Node on the Datum Line */}
                  <div className="flex items-center gap-4 mb-8">
                    <span
                      className={`font-editorial text-4xl tabular-nums transition-colors duration-300 ${
                        isActive ? 'text-[#9E7B56]' : 'text-[#8B7F71]'
                      }`}
                    >
                      {stage.number}
                    </span>
                    <span
                      className={`w-3 h-3 border transition-colors duration-300 ${
                        isActive
                          ? 'bg-[#9E7B56] border-[#9E7B56]'
                          : isPast
                            ? 'bg-[#141311] border-[#141311]'
                            : 'bg-[#F5F1EA] border-[#8B7F71]'
                      }`}
                    />
                  </div>

                  {/* Stage Content Block */}
                  <div
                    className={`p-8 border transition-colors duration-300 ${
                      isActive
                        ? 'bg-[#FAF8F4] border-[#141311]/20'
                        : 'bg-[#F5F1EA] border-[#141311]/10'
                    }`}
                  >
                    <p className="text-xs tracking-[0.16em] text-[#9E7B56]">
                      {stage.subtitle}
                    </p>
                    <h3 className="font-editorial text-4xl font-light text-[#141311] mt-2">
                      {stage.title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#6E6357] font-light">
                      {stage.description}
                    </p>
                    <div className="mt-7 pt-4 border-t border-[#141311]/10 flex items-center justify-between text-xs text-[#141311]">
                      <span className="text-[#8B7F71]">Milestone</span>
                      <span className="font-medium">{stage.deliverable}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom Architectural Progress Track */}
        <div className="max-w-[1440px] w-full mx-auto px-16 pb-2">
          <div className="flex items-center justify-between text-xs text-[#6E6357] mb-3">
            <div className="flex items-center gap-6">
              {PROCESS_STAGES.map((stage, idx) => (
                <span
                  key={stage.number}
                  className={`tabular-nums transition-colors ${
                    idx === activeStage ? 'text-[#141311] font-medium' : 'text-[#8B7F71]'
                  }`}
                >
                  {stage.number} {stage.title}
                </span>
              ))}
            </div>
            <span className="tabular-nums">{Math.round(progress * 100)}%</span>
          </div>
          <div className="w-full h-[2px] bg-[#141311]/12 overflow-hidden">
            <div
              style={{
                transform: `scaleX(${Math.max(0.05, progress)})`,
                transformOrigin: 'left center',
              }}
              className="w-full h-full bg-[#9E7B56] transition-transform duration-100"
            />
          </div>
        </div>
      </div>

      {/* =================================================================
          MOBILE / TABLET: VERTICAL ARCHITECTURAL TIMELINE
         ================================================================= */}
      <div className="lg:hidden py-20 px-6 sm:px-10">
        <div className="mb-12">
          <div className="flex items-center gap-3 text-xs tracking-[0.22em] text-[#6E6357] mb-3">
            <span>Our Design Process</span>
            <span aria-hidden="true">·</span>
            <span>01 — 07</span>
          </div>
          <AnimatedTypography
            as="h2"
            mode="words"
            text="Choreographed From First Line to Handover"
            className="font-editorial text-4xl sm:text-5xl leading-[1.06] font-light text-[#141311]"
          />
        </div>

        <div className="relative pl-8 border-l border-[#141311]/18 space-y-10">
          {PROCESS_STAGES.map((stage, idx) => (
            <ScrollReveal key={stage.number} delay={idx * 0.05}>
              <article className="relative bg-[#FAF8F4] border border-[#141311]/10 p-6">
                <span
                  aria-hidden="true"
                  className="absolute -left-[37px] top-7 w-2.5 h-2.5 bg-[#9E7B56]"
                />
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-editorial text-3xl text-[#9E7B56] tabular-nums">
                    {stage.number}
                  </span>
                  <span className="text-[11px] tracking-[0.14em] text-[#6E6357]">
                    {stage.subtitle}
                  </span>
                </div>
                <h3 className="font-editorial text-3xl font-light text-[#141311] mt-1">
                  {stage.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#6E6357]">
                  {stage.description}
                </p>
                <div className="mt-5 pt-3 border-t border-[#141311]/10 text-xs text-[#141311] flex justify-between gap-2">
                  <span className="text-[#8B7F71]">Milestone</span>
                  <span className="font-medium text-right">{stage.deliverable}</span>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
