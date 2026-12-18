import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { TRANSFORMATION_PAIRS } from '../data/studioData';
import { ScrollReveal } from './ScrollReveal';

export const TransformationSlider: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(52);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const current = TRANSFORMATION_PAIRS[activeIndex];

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(4, Math.min(96, pct)));
  };

  return (
    <section
      id="transformation"
      className="relative w-full bg-[#141311] text-[#FAF8F4] py-24 lg:py-32 border-t border-[#FAF8F4]/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div className="lg:col-span-7">
            <span className="text-xs uppercase tracking-[0.24em] text-[#B59168]">
              04 · Spatial Elevation
            </span>
            <ScrollReveal className="mt-3">
              <h2 className="font-editorial text-[clamp(2.5rem,5vw,4.8rem)] leading-[1.02] font-light text-[#FAF8F4]">
                EXPERIENCE THE TRANSFORMATION.
              </h2>
            </ScrollReveal>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[#DDD6CB]/80 font-light leading-relaxed">
              Drag the architectural comparison veil to inspect how proportion studies, lighting
              layers, custom timber joinery, and tailored furnishings bring warmth and life into
              every volume.
            </p>
          </div>
        </div>

        {/* Comparison Pair Selector */}
        <div className="flex flex-wrap items-center gap-3 mb-7">
          {TRANSFORMATION_PAIRS.map((pair, idx) => (
            <button
              key={pair.id}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setSliderPos(52);
              }}
              className={`cursor-pointer px-4 py-2 text-xs uppercase tracking-[0.14em] border transition-colors ${
                idx === activeIndex
                  ? 'bg-[#FAF8F4] text-[#141311] border-[#FAF8F4]'
                  : 'border-[#FAF8F4]/18 text-[#DDD6CB] hover:border-[#B59168]'
              }`}
            >
              0{idx + 1} · {pair.roomLabel}
            </button>
          ))}
        </div>

        {/* Interactive Drag Comparison Stage */}
        <div
          ref={stageRef}
          onPointerDown={(e) => {
            setDragging(true);
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (dragging) updateFromClientX(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className="relative w-full aspect-[16/9] min-h-[340px] max-h-[680px] overflow-hidden select-none cursor-ew-resize border border-[#FAF8F4]/12 bg-[#1E1C19]"
        >
          {/* AFTER (Completed LIKAH Interior — Base Layer) */}
          <img
            src={current.afterImage}
            alt={`${current.projectTitle} — ${current.afterLabel}`}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* BEFORE (Clipped Structural Shell / Monochrome Study Layer) */}
          <div
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            className="absolute inset-0"
          >
            <img
              src={current.beforeImage}
              alt={`${current.projectTitle} — ${current.beforeLabel}`}
              draggable={false}
              style={{ filter: current.beforeStyleFilter }}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Labels */}
          <span className="pointer-events-none absolute top-5 left-5 bg-[#141311]/88 border border-[#FAF8F4]/15 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#DDD6CB]">
            {current.beforeLabel}
          </span>
          <span className="pointer-events-none absolute top-5 right-5 bg-[#141311]/88 border border-[#B59168]/45 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#FAF8F4]">
            {current.afterLabel}
          </span>

          {/* Vertical Divider Handle */}
          <div
            style={{ left: `${sliderPos}%` }}
            className="pointer-events-none absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center justify-center"
          >
            <div className="w-px flex-1 bg-[#FAF8F4]/85" />
            <div className="w-11 h-11 bg-[#FAF8F4] text-[#141311] border border-[#141311]/20 flex items-center justify-center shadow-lg">
              <MoveHorizontal className="w-4 h-4" />
            </div>
            <div className="w-px flex-1 bg-[#FAF8F4]/85" />
          </div>
        </div>

        {/* Accessible Range Control + Project Caption */}
        <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-[#C7BEB1] font-light max-w-2xl">
            <strong className="text-[#FAF8F4] font-medium">{current.projectTitle}</strong> ·{' '}
            {current.note}
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="transformation-range" className="text-[11px] uppercase tracking-[0.16em] text-[#8B7F71]">
              Compare
            </label>
            <input
              id="transformation-range"
              type="range"
              min={4}
              max={96}
              value={Math.round(sliderPos)}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="w-36 accent-[#B59168] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
