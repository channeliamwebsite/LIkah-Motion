import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import type { ProjectItem, ServiceItem } from '../data/studioData';
import { AnimatedTypography } from './AnimatedTypography';
import { ScrollReveal } from './ScrollReveal';

interface ServiceDetailViewProps {
  service: ServiceItem;
  services: ServiceItem[];
  projects: ProjectItem[];
  onBack: () => void;
  onSelectService: (service: ServiceItem) => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenInquiry: (subject?: string) => void;
}

export const ServiceDetailView: React.FC<ServiceDetailViewProps> = ({
  service,
  services,
  projects,
  onBack,
  onSelectService,
  onSelectProject,
  onOpenInquiry,
}) => {
  const relatedProjects = projects.filter((p) => service.relatedProjectIds.includes(p.id));

  return (
    <article className="w-full bg-[#F5F1EA] text-[#141311]">
      {/* Authentic Architectural Discipline Hero */}
      <section className="relative w-full h-[76vh] min-h-[520px] bg-[#141311] text-[#FAF8F4] overflow-hidden flex flex-col justify-end">
        <motion.div
          initial={{ scale: 1.07 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <img
            src={service.image}
            alt={service.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/92 via-[#141311]/45 to-[#141311]/45" />
        </motion.div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 lg:px-16 pb-14 pt-28">
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#DDD6CB] hover:text-[#FAF8F4] mb-10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#B59168]" />
            <span>Back to Expertise Tour</span>
          </button>

          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-[#B59168] mb-3">
            <span className="tabular-nums">Discipline {service.number}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#DDD6CB]">LIKAH Design Studio</span>
          </div>

          <AnimatedTypography
            as="h1"
            mode="words"
            immediate
            text={service.title}
            className="font-editorial text-[clamp(2.8rem,5.6vw,5.4rem)] leading-[1.02] font-light text-[#FAF8F4]"
          />

          <p className="mt-5 text-base sm:text-lg text-[#E7E0D5]/85 font-light max-w-2xl">
            {service.shortDesc}
          </p>
        </div>
      </section>

      {/* Service Philosophy & Deliverables */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-6">
            <span className="text-xs uppercase tracking-[0.2em] text-[#6E6357]">
              Studio Philosophy
            </span>
            <ScrollReveal className="mt-5">
              <p className="font-editorial text-3xl sm:text-4xl leading-[1.24] font-light text-[#141311]">
                {service.philosophy}
              </p>
            </ScrollReveal>

            <div className="mt-10 pt-8 border-t border-[#141311]/12">
              <span className="text-xs uppercase tracking-[0.2em] text-[#9E7B56]">
                Material &amp; Craft Focus
              </span>
              <p className="mt-3 text-base leading-relaxed text-[#524A41] font-light">
                {service.craftFocus}
              </p>
            </div>

            <div className="mt-10">
              <button
                type="button"
                onClick={() => onOpenInquiry(`Service Consultation: ${service.title}`)}
                className="cursor-pointer inline-flex items-center gap-3 bg-[#141311] text-[#FAF8F4] px-7 py-3.5 text-xs uppercase tracking-[0.16em] hover:bg-[#9E7B56] transition-colors whitespace-nowrap"
              >
                <span>Schedule a {service.title} Consultation</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-10">
            <div className="bg-[#FAF8F4] border border-[#141311]/12 p-8 sm:p-10">
              <span className="text-xs uppercase tracking-[0.2em] text-[#9E7B56]">
                Scope &amp; Deliverables
              </span>
              <h2 className="font-editorial text-3xl font-light text-[#141311] mt-2">
                What Our Studio Authors
              </h2>

              <ul className="mt-8 divide-y divide-[#141311]/10">
                {service.deliverables.map((item, idx) => (
                  <li key={idx} className="py-4 flex items-start gap-4">
                    <Check className="w-4 h-4 text-[#9E7B56] mt-0.5 shrink-0" />
                    <span className="text-sm sm:text-base text-[#2D2924] font-light">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* All Six Disciplines Quick Switcher */}
        <div className="mt-20 pt-10 border-t border-[#141311]/12">
          <span className="text-xs uppercase tracking-[0.2em] text-[#6E6357] block mb-5">
            Explore Other Disciplines
          </span>
          <div className="flex flex-wrap gap-3">
            {services.map((item) => {
              const active = item.id === service.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectService(item)}
                  className={`cursor-pointer px-4 py-2 text-xs tracking-[0.12em] transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#141311] text-[#FAF8F4]'
                      : 'border border-[#141311]/18 text-[#2D2924] hover:border-[#9E7B56] hover:text-[#9E7B56]'
                  }`}
                >
                  {item.number} · {item.title}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Related Completed LIKAH Spaces */}
      {relatedProjects.length > 0 && (
        <section className="w-full bg-[#141311] text-[#FAF8F4] py-20 lg:py-28">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
            <span className="text-xs uppercase tracking-[0.2em] text-[#B59168]">
              Applied in Practice
            </span>
            <h2 className="font-editorial text-4xl sm:text-5xl font-light mt-2 mb-12">
              Selected {service.title} Works
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {relatedProjects.map((rel) => (
                <article
                  key={rel.id}
                  onClick={() => onSelectProject(rel)}
                  className="group cursor-pointer"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#1E1C19]">
                    <img
                      src={rel.heroImage}
                      alt={rel.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-editorial text-3xl font-light text-[#FAF8F4] mt-5 group-hover:text-[#B59168] transition-colors">
                    {rel.title}
                  </h3>
                  <p className="mt-2 text-xs tracking-[0.14em] text-[#C7BEB1]">{rel.scope}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
};
