import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { STUDIO_IMAGES, STUDIO_INFO } from '../data/studioData';
import { AnimatedTypography } from './AnimatedTypography';
import { ScrollReveal } from './ScrollReveal';

interface AboutStoryProps {
  onOpenInquiry: () => void;
}

export const AboutStory: React.FC<AboutStoryProps> = ({ onOpenInquiry }) => {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.4,
  });

  // Expanding primary architectural portrait & layered secondary material study
  const mainImageScale = useTransform(smoothProgress, [0.05, 0.55], [0.92, 1.03]);
  const mainImageY = useTransform(smoothProgress, [0, 1], [48, -48]);
  const secondaryImageY = useTransform(smoothProgress, [0, 1], [85, -75]);
  const bgColor = useTransform(
    smoothProgress,
    [0.15, 0.55, 0.85],
    ['#F5F1EA', '#ECE5DA', '#F5F1EA']
  );

  return (
    <motion.section
      id="about"
      ref={sectionRef}
      style={{ backgroundColor: bgColor }}
      className="relative w-full text-[#141311] py-24 lg:py-36 overflow-hidden border-t border-[#141311]/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-stretch">
          {/* Left Column: Monumental Magazine Typography & Studio Narrative */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="flex items-center gap-3 text-xs tracking-[0.22em] text-[#6E6357] mb-6">
                <span>About LIKAH</span>
                <span aria-hidden="true">·</span>
                <span>Architectural Story</span>
              </div>

              <AnimatedTypography
                as="h2"
                mode="lines"
                text={"Architecture Shaped by\nLight, Craft & Quiet\nPermanence."}
                className="font-editorial text-[clamp(2.5rem,4.6vw,4.35rem)] leading-[1.04] font-light text-[#141311] tracking-[-0.015em]"
              />

              <ScrollReveal delay={0.18} className="mt-9 space-y-6 max-w-xl">
                <p className="text-base sm:text-lg leading-relaxed text-[#2D2924] font-light">
                  LIKAH Design Studio is a multidisciplinary architecture, interior design, and
                  design-build practice rooted in Kerala. We craft residential, commercial, and
                  public environments where structural clarity meets warm, human stillness.
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-[#6E6357] font-light">
                  From initial site study and 3D spatial ideation to civil execution, custom
                  furniture fabrication, and final styling, every detail is authored within one
                  cohesive studio—preserving spatial symmetry, natural ventilation, and tactile
                  honesty across natural stone, seasoned timber, and brushed bronze.
                </p>
              </ScrollReveal>
            </div>

            {/* Editorial Architectural Studio Pillars (Clean Unboxed Hairlines — No Cards-in-Cards) */}
            <ScrollReveal delay={0.28} className="mt-12 pt-9 border-t border-[#141311]/12">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                <div>
                  <span className="font-editorial text-3xl text-[#9E7B56] tabular-nums">01</span>
                  <h3 className="mt-2 text-sm font-medium text-[#141311]">Integrated Build</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6357]">
                    Architecture, interiors, construction, and bespoke furnishings aligned under one
                    studio.
                  </p>
                </div>
                <div>
                  <span className="font-editorial text-3xl text-[#9E7B56] tabular-nums">02</span>
                  <h3 className="mt-2 text-sm font-medium text-[#141311]">Spatial Symmetry</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6357]">
                    Intelligent storage, clean sightlines, and purposeful partitioning tailored to
                    daily living.
                  </p>
                </div>
                <div>
                  <span className="font-editorial text-3xl text-[#9E7B56] tabular-nums">03</span>
                  <h3 className="mt-2 text-sm font-medium text-[#141311]">Studio Craft</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E6357]">
                    {STUDIO_INFO.region} · {STUDIO_INFO.hours}.
                  </p>
                </div>
              </div>

              <div className="mt-10">
                <button
                  type="button"
                  onClick={onOpenInquiry}
                  data-cursor="Discover"
                  className="inline-flex items-center gap-3 text-sm font-medium text-[#141311] pb-1.5 border-b border-[#141311] hover:text-[#9E7B56] hover:border-[#9E7B56] transition-colors whitespace-nowrap"
                >
                  <span>Begin a Conversation with the Studio</span>
                </button>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Expanding Parallax Materiality Monograph Composition */}
          <div className="lg:col-span-6 relative min-h-[480px] lg:min-h-[680px] flex items-center">
            <div className="relative w-full h-full flex items-center justify-end">
              {/* Primary Expanding Architectural Photograph */}
              <motion.div
                style={{ scale: mainImageScale }}
                className="relative w-full lg:w-[86%] h-[480px] sm:h-[580px] lg:h-[660px] overflow-hidden bg-[#221F1B]"
              >
                <motion.img
                  style={{ y: mainImageY }}
                  src={STUDIO_IMAGES.aboutMateriality}
                  alt="Raking natural daylight across honed travertine stone, fluted teak joinery, and brushed bronze architectural reveal"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-[116%] -mt-[8%] object-cover will-change-transform"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#141311]/70 via-[#141311]/20 to-transparent px-6 py-5">
                  <p className="text-xs tracking-[0.14em] text-[#FAF8F4]/90">
                    Material Study · Honed Travertine, Fluted Teak &amp; Bronze Reveal
                  </p>
                </div>
              </motion.div>

              {/* Secondary Layered Architectural Perspective Floating on Separate Parallax Speed */}
              <motion.div
                style={{ y: secondaryImageY }}
                className="hidden sm:block absolute -left-2 lg:-left-6 bottom-10 w-56 lg:w-64 bg-[#141311] p-2.5 shadow-2xl border border-[#FAF8F4]/10"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#221F1B]">
                  <img
                    src={STUDIO_IMAGES.commercialAtelier}
                    alt="LIKAH architectural studio gallery and material table"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="pt-2.5 pb-1 px-1 flex items-center justify-between text-[11px] text-[#DDD6CB]">
                  <span>Atelier &amp; Materiality</span>
                  <span className="text-[#B59168] tabular-nums">01 / 04</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
