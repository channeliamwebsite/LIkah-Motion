import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ArchitecturalViewer3D } from './three/ArchitecturalViewer3D';
import { ScrollReveal } from './ScrollReveal';

interface Interactive3DExperienceProps {
  onOpenPresentationDemo: () => void;
}

export const Interactive3DExperience: React.FC<Interactive3DExperienceProps> = ({
  onOpenPresentationDemo,
}) => {
  return (
    <section
      id="experience-3d"
      className="relative w-full bg-[#141311] text-[#FAF8F4] py-20 lg:py-28 border-t border-[#FAF8F4]/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div className="lg:col-span-7">
            <span className="text-xs uppercase tracking-[0.24em] text-[#B59168]">
              02 · Interactive 3D Design Studio
            </span>
            <ScrollReveal className="mt-3">
              <h2 className="font-editorial text-[clamp(2.5rem,5vw,4.8rem)] leading-[1.02] font-light text-[#FAF8F4]">
                STEP INSIDE OUR WORLD.
              </h2>
            </ScrollReveal>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <p className="text-sm sm:text-base text-[#DDD6CB]/80 font-light leading-relaxed lg:ml-auto max-w-md">
              Orbit, zoom, pan, switch camera perspectives, and inspect tactile finishes across four
              spatial suites—or load any approved LIKAH <span className="text-[#FAF8F4]">.GLB/.GLTF</span> model directly.
            </p>
            <div className="mt-5 flex lg:justify-end">
              <button
                type="button"
                onClick={onOpenPresentationDemo}
                className="cursor-pointer inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#B59168] hover:text-[#FAF8F4] border-b border-[#B59168]/50 pb-1 transition-colors"
              >
                <span>Open Client 3D Presentation Preview</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <ArchitecturalViewer3D initialRoom="living" showUploadTester />

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#8B7F71]">
          <span>
            Drag to orbit · Scroll to zoom · Right-drag to pan · Toggle Photo View anytime on mobile.
          </span>
          <span>
            Interactive viewer uses clearly labelled sample rooms until studio-approved GLB assets are attached via CMS.
          </span>
        </div>
      </div>
    </section>
  );
};
