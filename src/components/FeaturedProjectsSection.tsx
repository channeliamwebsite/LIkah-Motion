import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Box, Film } from 'lucide-react';
import type { ProjectItem } from '../data/studioData';
import { ScrollReveal } from './ScrollReveal';

interface FeaturedProjectsSectionProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

export const FeaturedProjectsSection: React.FC<FeaturedProjectsSectionProps> = ({
  projects,
  onSelectProject,
}) => {
  return (
    <section
      id="projects"
      className="relative w-full bg-[#F5F1EA] text-[#141311] py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Editorial Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-14 border-b border-[#141311]/12">
          <div className="lg:col-span-7">
            <span className="text-xs uppercase tracking-[0.24em] text-[#9E7B56]">
              03 · Featured Portfolio Exhibition
            </span>
            <ScrollReveal className="mt-3">
              <h2 className="font-editorial text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-light text-[#141311]">
                Authentic Built Spaces Across Kerala.
              </h2>
            </ScrollReveal>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[#524A41] font-light leading-relaxed">
              Every residence presented here is documented from completed LIKAH Design Studio
              commissions—pairing spatial discipline, tactile timber craftsmanship, and quiet
              daylight.
            </p>
          </div>
        </div>

        {/* Asymmetric Editorial Monograph Rows (Zero generic 3-column card grids) */}
        <div className="mt-16 space-y-24 lg:space-y-32">
          {projects.map((project, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onSelectProject(project)}
                className="group cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
              >
                {/* Asymmetric Large Architectural Photograph */}
                <div
                  className={`lg:col-span-7 overflow-hidden bg-[#1E1C19] relative ${
                    reversed ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={project.heroImage}
                      alt={project.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/45 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity duration-500" />
                  <span className="absolute bottom-4 left-5 font-editorial text-4xl text-[#FAF8F4]/90 tabular-nums">
                    {project.number}
                  </span>
                </div>

                {/* Editorial Monograph Details with Subtle Hover Typography Movement */}
                <div
                  className={`lg:col-span-5 ${
                    reversed ? 'lg:order-1 lg:pr-4' : 'lg:order-2 lg:pl-4'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#8B7F71]">
                    <span className="text-[#9E7B56]">{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.location}</span>
                  </div>

                  <h3 className="mt-3 font-editorial text-[clamp(2.2rem,3.6vw,3.4rem)] leading-[1.06] font-light text-[#141311] transition-transform duration-300 group-hover:translate-x-1.5">
                    {project.title}
                  </h3>

                  <p className="mt-4 text-sm sm:text-base text-[#524A41] font-light leading-relaxed">
                    {project.summary}
                  </p>

                  <div className="mt-5 pt-5 border-t border-[#141311]/12">
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#8B7F71] mb-1.5">
                      Design Concept
                    </span>
                    <p className="text-xs sm:text-sm text-[#2D2924] font-light leading-relaxed">
                      {project.designConcept}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-5 text-[11px] uppercase tracking-[0.14em] text-[#6E6357]">
                    {project.has3DModel && (
                      <span className="inline-flex items-center gap-1.5 text-[#141311]">
                        <Box className="w-3.5 h-3.5 text-[#9E7B56]" />
                        <span>3D Spatial Model</span>
                      </span>
                    )}
                    {project.transitionVideoUrl && (
                      <span className="inline-flex items-center gap-1.5 text-[#141311]">
                        <Film className="w-3.5 h-3.5 text-[#9E7B56]" />
                        <span>Video Walkthrough</span>
                      </span>
                    )}
                    <span>{project.secondaryImages.length} Gallery Plates</span>
                  </div>

                  <div className="mt-8">
                    <span className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] font-medium text-[#141311] border-b border-[#141311] pb-1.5 group-hover:text-[#9E7B56] group-hover:border-[#9E7B56] transition-colors">
                      <span>Open Project Monograph</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
