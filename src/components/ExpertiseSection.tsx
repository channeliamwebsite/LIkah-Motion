import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { ServiceItem } from '../data/studioData';
import { ScrollReveal } from './ScrollReveal';

interface ExpertiseSectionProps {
  services: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
}

export const ExpertiseSection: React.FC<ExpertiseSectionProps> = ({
  services,
  onSelectService,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = services[activeIdx] ?? services[0];

  return (
    <section
      id="services"
      className="relative w-full bg-[#141311] text-[#FAF8F4] py-24 lg:py-32 border-t border-[#FAF8F4]/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-12 border-b border-[#FAF8F4]/12">
          <div className="lg:col-span-7">
            <span className="text-xs uppercase tracking-[0.24em] text-[#B59168]">
              06 · Our Expertise
            </span>
            <ScrollReveal className="mt-3">
              <h2 className="font-editorial text-[clamp(2.6rem,5vw,4.8rem)] leading-[1.02] font-light text-[#FAF8F4]">
                Six Integrated Disciplines Under One Studio.
              </h2>
            </ScrollReveal>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[#DDD6CB]/80 font-light leading-relaxed">
              Architecture, interior craft, turnkey construction, landscape choreography, and custom
              furniture authored together so every detail endures.
            </p>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left 7 Cols: Interactive Editorial Discipline Index */}
          <div className="lg:col-span-7 divide-y divide-[#FAF8F4]/14 border-y border-[#FAF8F4]/14">
            {services.map((svc, idx) => {
              const isCurrent = idx === activeIdx;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onFocus={() => setActiveIdx(idx)}
                  onClick={() => onSelectService(svc)}
                  className="cursor-pointer w-full py-6 flex items-center justify-between gap-6 text-left group"
                >
                  <div className="flex items-baseline gap-5 sm:gap-7">
                    <span
                      className={`font-editorial text-2xl tabular-nums transition-colors ${
                        isCurrent ? 'text-[#B59168]' : 'text-[#8B7F71]'
                      }`}
                    >
                      {svc.number}
                    </span>
                    <div>
                      <span
                        className={`block font-editorial text-3xl sm:text-4xl font-light transition-transform duration-250 ${
                          isCurrent
                            ? 'text-[#FAF8F4] translate-x-2'
                            : 'text-[#DDD6CB]/65 group-hover:text-[#FAF8F4]'
                        }`}
                      >
                        {svc.title}
                      </span>
                      <span className="mt-1.5 block text-xs sm:text-sm text-[#C7BEB1]/75 font-light max-w-lg">
                        {svc.shortDesc}
                      </span>
                    </div>
                  </div>

                  <ArrowUpRight
                    className={`w-5 h-5 shrink-0 transition-all ${
                      isCurrent
                        ? 'text-[#B59168] translate-x-0.5 -translate-y-0.5'
                        : 'text-[#6E6357]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right 5 Cols: Large Synchronized Authentic Photographic Frame */}
          {active && (
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#1E1C19] border border-[#FAF8F4]/12">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={active.id}
                    src={active.image}
                    alt={active.title}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/92 via-[#141311]/20 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-7">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#B59168]">
                    Discipline {active.number}
                  </span>
                  <h3 className="font-editorial text-3xl font-light text-[#FAF8F4] mt-1">
                    {active.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#E7E0D5]/85 font-light leading-relaxed">
                    {active.craftFocus}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectService(active)}
                    className="cursor-pointer mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#FAF8F4] border-b border-[#B59168] pb-1 hover:text-[#B59168] transition-colors"
                  >
                    <span>Explore {active.title}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
