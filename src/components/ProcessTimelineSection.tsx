import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { PROCESS_STAGES } from '../data/studioData';
import { ScrollReveal } from './ScrollReveal';

gsap.registerPlugin(ScrollTrigger);

export const ProcessTimelineSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const bar = progressBarRef.current;
    if (!section || !bar) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bar,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 65%',
            end: 'bottom 75%',
            scrub: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative w-full bg-[#FAF8F4] text-[#141311] py-24 lg:py-32 border-t border-[#141311]/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-14 border-b border-[#141311]/12">
          <div className="lg:col-span-7">
            <span className="text-xs uppercase tracking-[0.24em] text-[#9E7B56]">
              07 · Seven-Stage Architectural Method
            </span>
            <ScrollReveal className="mt-3">
              <h2 className="font-editorial text-[clamp(2.6rem,5vw,4.8rem)] leading-[1.02] font-light text-[#141311]">
                From First Sketch to Key Handover.
              </h2>
            </ScrollReveal>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[#524A41] font-light leading-relaxed">
              Every commission moves through seven transparent milestones—ensuring creative
              clarity, realistic costing, disciplined execution, and lasting aftercare.
            </p>
          </div>
        </div>

        {/* Scroll-Scrubbed Vertical Process Spine + 7 Stages */}
        <div className="relative mt-16 pl-7 sm:pl-12">
          <div className="absolute left-0 sm:left-2 top-2 bottom-2 w-px bg-[#141311]/12" />
          <div
            ref={progressBarRef}
            style={{ transformOrigin: 'top center' }}
            className="absolute left-0 sm:left-2 top-2 bottom-2 w-[2px] bg-[#9E7B56]"
          />

          <div className="divide-y divide-[#141311]/10">
            {PROCESS_STAGES.map((stage, idx) => (
              <motion.div
                key={stage.number}
                initial={{ opacity: 0, x: 18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="py-7 sm:py-9 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
              >
                <div className="md:col-span-2">
                  <span className="font-editorial text-4xl sm:text-5xl font-light text-[#9E7B56] tabular-nums">
                    {stage.number}
                  </span>
                </div>
                <div className="md:col-span-4">
                  <h3 className="font-editorial text-3xl sm:text-4xl font-light text-[#141311]">
                    {stage.title}
                  </h3>
                </div>
                <div className="md:col-span-6">
                  <p className="text-sm sm:text-base text-[#524A41] font-light leading-relaxed max-w-xl">
                    {stage.detail}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
