import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Maximize2, X } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/studioData';
import { AnimatedTypography } from './AnimatedTypography';
import { ParallaxImage } from './ParallaxImage';
import { ScrollReveal } from './ScrollReveal';

interface ProjectDetailViewProps {
  project: ProjectItem;
  onBack: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenInquiry: (subject?: string) => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  onBack,
  onSelectProject,
  onOpenInquiry,
}) => {
  const [lightboxImage, setLightboxImage] = useState<{ src: string; caption: string } | null>(
    null
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const relatedProjects = PROJECTS.filter((p) => p.id !== project.id).slice(0, 2);

  return (
    <article className="w-full bg-[#F5F1EA] text-[#141311]">
      {/* 1. Cinematic Full-Bleed Architectural Hero */}
      <section className="relative w-full h-[86vh] min-h-[580px] bg-[#141311] text-[#FAF8F4] overflow-hidden flex flex-col justify-end">
        <motion.div
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <img
            src={project.heroImage}
            alt={project.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/90 via-[#141311]/35 to-[#141311]/45" />
        </motion.div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 lg:px-16 pb-14 pt-28">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2.5 text-xs tracking-[0.18em] text-[#DDD6CB] hover:text-[#FAF8F4] mb-10 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#B59168]" />
            <span>Return to Studio</span>
          </button>

          <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.2em] text-[#B59168] mb-4">
            <span className="tabular-nums">Project {project.number}</span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#DDD6CB]">{project.location}</span>
          </div>

          <AnimatedTypography
            as="h1"
            mode="words"
            immediate
            text={project.title}
            className="font-editorial text-[clamp(2.6rem,5.4vw,5.2rem)] leading-[1.02] font-light text-[#FAF8F4] max-w-4xl text-balance"
          />

          <p className="mt-5 text-base sm:text-lg text-[#E7E0D5]/85 font-light max-w-2xl">
            {project.subtitle}
          </p>
        </div>
      </section>

      {/* 2. Architectural Monograph Specification & Editorial Narrative */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left 4 Cols: Structured Architectural Specifications */}
          <div className="lg:col-span-4 space-y-6 border-t border-[#141311]/15 pt-6">
            <div>
              <span className="block text-[11px] tracking-[0.18em] text-[#8B7F71]">Typology</span>
              <span className="mt-1 block text-sm font-medium text-[#141311]">
                {project.typology}
              </span>
            </div>
            <div className="pt-4 border-t border-[#141311]/10">
              <span className="block text-[11px] tracking-[0.18em] text-[#8B7F71]">
                Studio Scope
              </span>
              <span className="mt-1 block text-sm text-[#141311]">{project.scope}</span>
            </div>
            <div className="pt-4 border-t border-[#141311]/10">
              <span className="block text-[11px] tracking-[0.18em] text-[#8B7F71]">Region</span>
              <span className="mt-1 block text-sm text-[#141311]">{project.location}</span>
            </div>
            <div className="pt-4 border-t border-[#141311]/10">
              <span className="block text-[11px] tracking-[0.18em] text-[#8B7F71]">
                Material Palette
              </span>
              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#2D2924]">
                {project.materials.map((mat, i) => (
                  <React.Fragment key={mat}>
                    <span>{mat}</span>
                    {i < project.materials.length - 1 && (
                      <span aria-hidden="true" className="text-[#9E7B56]">·</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onOpenInquiry(`Project Inquiry: ${project.title}`)}
                className="inline-flex items-center gap-2.5 bg-[#141311] text-[#FAF8F4] px-6 py-3 text-xs tracking-[0.16em] hover:bg-[#9E7B56] transition-colors whitespace-nowrap"
              >
                <span>Commission a Similar Space</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right 8 Cols: Editorial Storytelling & Spatial Principles */}
          <div className="lg:col-span-8">
            <ScrollReveal>
              <p className="font-editorial text-2xl sm:text-3xl lg:text-[2.15rem] leading-[1.3] font-light text-[#141311]">
                {project.summary}
              </p>
            </ScrollReveal>

            <div className="mt-8 space-y-6 text-base leading-relaxed text-[#524A41] font-light">
              {project.narrative.map((para, idx) => (
                <ScrollReveal key={idx} delay={0.1 * (idx + 1)}>
                  <p>{para}</p>
                </ScrollReveal>
              ))}
            </div>

            <div className="mt-14 pt-10 border-t border-[#141311]/12 grid grid-cols-1 md:grid-cols-3 gap-8">
              {project.spatialPrinciples.map((principle, idx) => (
                <ScrollReveal key={principle.label} delay={0.08 * idx}>
                  <span className="font-editorial text-2xl text-[#9E7B56] tabular-nums">
                    0{idx + 1}
                  </span>
                  <h2 className="mt-2 text-sm font-medium text-[#141311]">{principle.label}</h2>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#6E6357]">
                    {principle.detail}
                  </p>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Large Architectural Photography Monograph Gallery */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pb-24 space-y-12">
        {project.secondaryImages.map((img, idx) => (
          <div
            key={idx}
            onClick={() => setLightboxImage({ src: img.src, caption: img.caption })}
            data-cursor="Explore"
            className={`group relative cursor-pointer ${
              img.aspect === 'portrait' ? 'max-w-3xl mx-auto' : 'w-full'
            }`}
          >
            <ParallaxImage
              src={img.src}
              alt={img.caption}
              speed={32}
              className={
                img.aspect === 'portrait'
                  ? 'aspect-[4/5] w-full'
                  : img.aspect === 'wide'
                    ? 'aspect-[16/9] w-full'
                    : 'aspect-[16/10] w-full'
              }
            />
            <div className="mt-3.5 flex items-center justify-between gap-4 text-xs text-[#6E6357]">
              <span>
                Plate 0{idx + 1} · {img.caption}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#141311] group-hover:text-[#9E7B56] transition-colors shrink-0">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Expand</span>
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* 4. Related Architectural Environments */}
      <section className="w-full bg-[#141311] text-[#FAF8F4] py-20 lg:py-28">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="flex items-end justify-between gap-6 pb-10 border-b border-[#FAF8F4]/12">
            <div>
              <span className="text-xs tracking-[0.2em] text-[#B59168]">Continue Exploring</span>
              <h2 className="font-editorial text-4xl sm:text-5xl font-light mt-2">
                Related Architectural Works
              </h2>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="text-xs tracking-[0.16em] text-[#DDD6CB] hover:text-[#FAF8F4] border-b border-[#FAF8F4]/30 pb-1 whitespace-nowrap"
            >
              All Projects
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-10">
            {relatedProjects.map((rel) => (
              <article
                key={rel.id}
                onClick={() => onSelectProject(rel)}
                data-cursor="View Project"
                className="group cursor-pointer"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#1F1C18]">
                  <img
                    src={rel.heroImage}
                    alt={rel.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <span className="font-editorial text-2xl text-[#9E7B56] tabular-nums">
                    {rel.number}
                  </span>
                  <span className="text-xs tracking-[0.14em] text-[#C7BEB1]">
                    {rel.category} · {rel.location}
                  </span>
                </div>
                <h3 className="font-editorial text-3xl font-light text-[#FAF8F4] mt-1 group-hover:text-[#B59168] transition-colors">
                  {rel.title}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox Viewer */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[130] bg-[#141311]/96 flex flex-col items-center justify-center p-6 sm:p-12"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close lightbox"
              className="absolute top-6 right-6 p-3 text-[#FAF8F4] border border-[#FAF8F4]/25 hover:border-[#9E7B56] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.35 }}
              src={lightboxImage.src}
              alt={lightboxImage.caption}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] max-w-full object-contain"
            />
            <p className="mt-5 text-xs sm:text-sm text-[#DDD6CB] text-center max-w-xl">
              {lightboxImage.caption}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
};
