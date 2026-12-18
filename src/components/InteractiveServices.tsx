import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES, type ServiceItem } from '../data/studioData';
import { AnimatedTypography } from './AnimatedTypography';

interface InteractiveServicesProps {
  onSelectService: (service: ServiceItem) => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const InteractiveServices: React.FC<InteractiveServicesProps> = ({
  onSelectService,
}) => {
  const [activeId, setActiveId] = useState<string>(SERVICES[0].id);
  const activeService = SERVICES.find((s) => s.id === activeId) ?? SERVICES[0];

  return (
    <section
      id="services"
      className="relative w-full bg-[#141311] text-[#FAF8F4] py-24 lg:py-36 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Section Heading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-12 lg:pb-16 border-b border-[#FAF8F4]/12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 text-xs tracking-[0.22em] text-[#B59168] mb-4">
              <span>Six Disciplines</span>
              <span aria-hidden="true">·</span>
              <span>End-to-End Studio</span>
            </div>
            <AnimatedTypography
              as="h2"
              mode="words"
              text="From Spatial Vision to Built Reality"
              className="font-editorial text-[clamp(2.4rem,4.4vw,4.1rem)] leading-[1.04] font-light text-[#FAF8F4]"
            />
          </div>
          <div className="lg:col-span-5 lg:pl-8">
            <p className="text-sm sm:text-base text-[#DDD6CB]/75 leading-relaxed font-light">
              Hover across each discipline to preview its material atmosphere, or select any panel
              to explore deliverables, methodology, and related studio works.
            </p>
          </div>
        </div>

        {/* Interactive Split: 6 Architectural Service Panels + Dynamic Visual Preview */}
        <div className="mt-10 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left 7 Columns: Large Interactive Service Panels */}
          <div className="lg:col-span-7 divide-y divide-[#FAF8F4]/12 border-b border-[#FAF8F4]/12">
            {SERVICES.map((service) => {
              const isActive = activeId === service.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onMouseEnter={() => setActiveId(service.id)}
                  onFocus={() => setActiveId(service.id)}
                  onClick={() => onSelectService(service)}
                  data-cursor="Explore"
                  className={`group w-full text-left py-7 sm:py-8 px-4 sm:px-6 transition-colors duration-300 flex items-center justify-between gap-6 ${
                    isActive ? 'bg-[#1F1C18]' : 'hover:bg-[#1A1815]'
                  }`}
                >
                  <div className="flex items-baseline gap-5 sm:gap-8 min-w-0">
                    <span
                      className={`font-editorial text-2xl sm:text-3xl tabular-nums transition-colors duration-200 ${
                        isActive ? 'text-[#B59168]' : 'text-[#6E6357]'
                      }`}
                    >
                      {service.number}
                    </span>
                    <div className="min-w-0">
                      <motion.h3
                        animate={{ x: isActive ? 10 : 0 }}
                        transition={{ duration: 0.28, ease: EASE_OUT }}
                        className={`font-editorial text-3xl sm:text-4xl lg:text-[2.65rem] leading-tight font-light transition-colors duration-200 ${
                          isActive ? 'text-[#FAF8F4]' : 'text-[#DDD6CB]/75'
                        }`}
                      >
                        {service.title}
                      </motion.h3>
                      <p
                        className={`mt-2 text-xs sm:text-sm leading-relaxed max-w-lg transition-colors duration-200 ${
                          isActive ? 'text-[#DDD6CB]/90' : 'text-[#8B7F71]'
                        }`}
                      >
                        {service.shortDesc}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-11 h-11 border flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isActive
                        ? 'border-[#9E7B56] bg-[#9E7B56] text-[#FAF8F4]'
                        : 'border-[#FAF8F4]/15 text-[#DDD6CB]'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right 5 Columns: Sticky Architectural Visual Preview Stage */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div
              onClick={() => onSelectService(activeService)}
              data-cursor="Explore"
              className="relative aspect-[4/5] w-full overflow-hidden bg-[#1E1C19] border border-[#FAF8F4]/10 cursor-pointer group"
            >
              <AnimatePresence mode="sync">
                <motion.div
                  key={activeService.id}
                  initial={{ clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.4, scale: 1.07 }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: EASE_OUT }}
                  className="absolute inset-0"
                >
                  <img
                    src={activeService.image}
                    alt={`${activeService.title} by LIKAH Design Studio`}
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: activeService.imageFocus }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/92 via-[#141311]/30 to-transparent" />
                </motion.div>
              </AnimatePresence>

              {/* Dynamic Service Craft Caption */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-7 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`meta-${activeService.id}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE_OUT }}
                  >
                    <span className="text-xs tracking-[0.2em] text-[#B59168]">
                      Discipline {activeService.number}
                    </span>
                    <h4 className="font-editorial text-3xl text-[#FAF8F4] mt-1">
                      {activeService.title}
                    </h4>
                    <p className="mt-2.5 text-xs sm:text-sm text-[#DDD6CB]/85 leading-relaxed">
                      {activeService.craftFocus}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#FAF8F4] border-b border-[#9E7B56] pb-1">
                      <span>Open Service Detail</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#B59168]" />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
