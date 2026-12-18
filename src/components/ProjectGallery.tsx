import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/studioData';
import { AnimatedTypography } from './AnimatedTypography';
import { ParallaxImage } from './ParallaxImage';

interface ProjectGalleryProps {
  onSelectProject: (project: ProjectItem) => void;
}

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Residential',
  'Interiors',
  'Commercial',
  'Landscape',
];

export const ProjectGallery: React.FC<ProjectGalleryProps> = ({ onSelectProject }) => {
  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>('All');

  const filtered =
    activeCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === activeCategory);

  return (
    <section
      id="projects"
      className="relative w-full bg-[#F5F1EA] text-[#141311] py-24 lg:py-36 border-t border-[#141311]/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Editorial Header & Interactive Category Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-[#141311]/12">
          <div>
            <div className="flex items-center gap-3 text-xs tracking-[0.22em] text-[#6E6357] mb-4">
              <span>Selected Portfolio</span>
              <span aria-hidden="true">·</span>
              <span>Asymmetric Archive</span>
            </div>
            <AnimatedTypography
              as="h2"
              mode="words"
              text="Curated Architectural Works"
              className="font-editorial text-[clamp(2.4rem,4.4vw,4.1rem)] leading-[1.04] font-light text-[#141311]"
            />
          </div>

          {/* Functional Segmented Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter projects by discipline"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 text-xs tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#141311] text-[#FAF8F4] font-medium'
                      : 'text-[#6E6357] hover:text-[#141311] hover:bg-[#141311]/6'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Gallery Grid (Never Uniform 3-Column Cards) */}
        <AnimatePresence mode="popLayout">
          <div className="mt-14 lg:mt-20 space-y-20 lg:space-y-28">
            {filtered.map((project, index) => {
              const isReversed = index % 2 === 1;
              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => onSelectProject(project)}
                  data-cursor="View Project"
                  className="group cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
                >
                  {/* Large Asymmetric Photography Plate */}
                  <div
                    className={`${
                      isReversed
                        ? 'lg:col-span-7 lg:col-start-6 lg:order-2'
                        : 'lg:col-span-8 lg:order-1'
                    }`}
                  >
                    <div className="relative overflow-hidden">
                      <ParallaxImage
                        src={project.heroImage}
                        alt={project.title}
                        speed={34}
                        className={
                          isReversed
                            ? 'aspect-[4/3] w-full'
                            : 'aspect-[16/10] w-full'
                        }
                        imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  </div>

                  {/* Asymmetric Editorial Monograph Details */}
                  <div
                    className={`${
                      isReversed
                        ? 'lg:col-span-5 lg:col-start-1 lg:order-1 lg:pr-8'
                        : 'lg:col-span-4 lg:order-2 lg:pl-6'
                    } flex flex-col justify-center`}
                  >
                    <div className="flex items-baseline gap-4 mb-4">
                      <span className="font-editorial text-4xl sm:text-5xl text-[#9E7B56] font-light tabular-nums">
                        {project.number}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.14em] text-[#6E6357]">
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.location}</span>
                      </div>
                    </div>

                    <h3 className="font-editorial text-3xl sm:text-4xl leading-[1.08] font-light text-[#141311] group-hover:text-[#9E7B56] transition-colors duration-200">
                      {project.title}
                    </h3>

                    <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#6E6357] font-light">
                      {project.summary}
                    </p>

                    <div className="mt-6 pt-5 border-t border-[#141311]/12 text-xs text-[#6E6357] tracking-wide">
                      {project.scope}
                    </div>

                    <div className="mt-7">
                      <span className="inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.16em] text-[#141311] pb-1.5 border-b border-[#141311]/40 group-hover:border-[#9E7B56] group-hover:text-[#9E7B56] transition-colors">
                        <span>Enter Monograph</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </AnimatePresence>
      </div>
    </section>
  );
};
