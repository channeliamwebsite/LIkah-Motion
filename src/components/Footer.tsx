import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES, STUDIO_INFO, type ServiceItem } from '../data/studioData';

interface FooterProps {
  onNavigateHome: (sectionId?: string) => void;
  onSelectService: (service: ServiceItem) => void;
  onOpenInquiry: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateHome,
  onSelectService,
  onOpenInquiry,
}) => {
  return (
    <footer className="w-full bg-[#141311] text-[#FAF8F4] border-t border-[#FAF8F4]/10">
      {/* Studio Invitation Band */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-20 lg:py-28 border-b border-[#FAF8F4]/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <span className="text-xs tracking-[0.22em] text-[#B59168]">Private Commissions</span>
            <h2 className="font-editorial text-[clamp(2.5rem,5vw,4.8rem)] leading-[1.03] font-light text-[#FAF8F4] mt-4 text-balance">
              Let Us Shape an Architectural World Around You.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <button
              type="button"
              onClick={onOpenInquiry}
              data-cursor="Explore"
              className="group inline-flex items-center gap-3 bg-[#FAF8F4] text-[#141311] px-8 py-4 text-xs font-medium tracking-[0.16em] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors whitespace-nowrap"
            >
              <span>Book a Studio Consultation</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Studio Index & Verified Contact Details */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-4">
          <button
            type="button"
            onClick={() => onNavigateHome()}
            className="font-editorial text-3xl tracking-[0.24em] font-light text-[#FAF8F4]"
          >
            LIKAH
          </button>
          <p className="mt-4 text-sm text-[#C7BEB1]/80 leading-relaxed max-w-xs font-light">
            {STUDIO_INFO.tagline}. Designing thoughtful residential, commercial, and public spaces.
          </p>
        </div>

        <div className="md:col-span-4">
          <span className="text-xs tracking-[0.18em] text-[#B59168] block mb-4">Disciplines</span>
          <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#DDD6CB]/85">
            {SERVICES.map((service) => (
              <li key={service.id}>
                <button
                  type="button"
                  onClick={() => onSelectService(service)}
                  className="hover:text-[#FAF8F4] transition-colors text-left"
                >
                  {service.title}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <span className="text-xs tracking-[0.18em] text-[#B59168] block mb-4">Studio Address</span>
          <address className="not-italic text-sm text-[#DDD6CB]/85 leading-relaxed space-y-2.5 font-light">
            <p>{STUDIO_INFO.address}</p>
            <p>
              <a href="tel:+918848731477" className="hover:text-[#FAF8F4] transition-colors">
                {STUDIO_INFO.phones[0]}
              </a>
              <span className="mx-2 text-[#6E6357]">·</span>
              <a href="tel:+919744375229" className="hover:text-[#FAF8F4] transition-colors">
                {STUDIO_INFO.phones[1]}
              </a>
            </p>
            <p className="text-xs text-[#8B7F71]">{STUDIO_INFO.hours}</p>
          </address>
        </div>
      </div>

      {/* Quiet Bottom Legal Line */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-6 border-t border-[#FAF8F4]/8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8B7F71]">
        <span>© {new Date().getFullYear()} LIKAH Design Studio. All rights reserved.</span>
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigateHome('spatial-experience')}
            className="hover:text-[#DDD6CB] transition-colors"
          >
            3D Pavilion
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('projects')}
            className="hover:text-[#DDD6CB] transition-colors"
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('process')}
            className="hover:text-[#DDD6CB] transition-colors"
          >
            Process
          </button>
        </div>
      </div>
    </footer>
  );
};
