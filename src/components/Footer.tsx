import React from 'react';
import { ArrowUpRight, Box, ShieldCheck } from 'lucide-react';
import {
  DEFAULT_CLIENT_PRESENTATION,
  STUDIO_INFO,
  type ServiceItem,
  type SiteSettingsRecord,
} from '../data/studioData';

interface FooterProps {
  services: ServiceItem[];
  settings: SiteSettingsRecord;
  onNavigateSection: (sectionId?: string) => void;
  onSelectService: (service: ServiceItem) => void;
  onOpenInquiry: () => void;
  onOpenPresentation: (shareCode: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  services,
  settings,
  onNavigateSection,
  onSelectService,
  onOpenInquiry,
  onOpenPresentation,
  onOpenAdmin,
}) => {
  const phones = [
    settings.primaryPhone || STUDIO_INFO.phones[0],
    settings.secondaryPhone || STUDIO_INFO.phones[1],
  ].filter(Boolean);
  const hours = settings.studioHours || STUDIO_INFO.hours;
  const tagline = settings.studioTagline || STUDIO_INFO.tagline;

  return (
    <footer className="relative z-20 w-full bg-[#141311] text-[#FAF8F4] border-t border-[#FAF8F4]/10">
      {/* Studio Index & Verified Contact Details */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-16 lg:py-20 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-4">
          <button
            type="button"
            onClick={() => onNavigateSection(undefined)}
            className="cursor-pointer font-editorial text-3xl tracking-[0.26em] font-light text-[#FAF8F4] hover:text-[#B59168] transition-colors"
          >
            LIKAH
          </button>
          <p className="mt-4 text-sm text-[#C7BEB1]/80 leading-relaxed max-w-xs font-light">
            {tagline}. Experience your space before it exists — crafted in Kerala.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onOpenInquiry}
              className="cursor-pointer group inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#FAF8F4] border-b border-[#B59168] pb-1 hover:text-[#B59168] transition-colors"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenPresentation(DEFAULT_CLIENT_PRESENTATION.shareCode)}
              className="cursor-pointer inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#B59168] hover:text-[#FAF8F4] transition-colors"
            >
              <Box className="w-3.5 h-3.5" />
              <span>Client 3D Portal</span>
            </button>
          </div>
        </div>

        <div className="md:col-span-4">
          <span className="text-xs uppercase tracking-[0.18em] text-[#B59168] block mb-4">
            Disciplines
          </span>
          <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#DDD6CB]/85">
            {services.map((service) => (
              <li key={service.id}>
                <button
                  type="button"
                  onClick={() => onSelectService(service)}
                  className="cursor-pointer hover:text-[#FAF8F4] transition-colors text-left"
                >
                  {service.title}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <span className="text-xs uppercase tracking-[0.18em] text-[#B59168] block mb-4">
            Studio Address
          </span>
          <address className="not-italic text-sm text-[#DDD6CB]/85 leading-relaxed space-y-2.5 font-light">
            <p>{STUDIO_INFO.address}</p>
            <p>
              <a
                href={`tel:${phones[0]?.replace(/\s+/g, '')}`}
                className="hover:text-[#FAF8F4] transition-colors"
              >
                {phones[0]}
              </a>
              {phones[1] && (
                <>
                  <span className="mx-2 text-[#6E6357]">·</span>
                  <a
                    href={`tel:${phones[1]?.replace(/\s+/g, '')}`}
                    className="hover:text-[#FAF8F4] transition-colors"
                  >
                    {phones[1]}
                  </a>
                </>
              )}
            </p>
            <p className="text-xs text-[#8B7F71]">{hours}</p>
          </address>
        </div>
      </div>

      {/* Quiet Bottom Legal, Section Index & Admin CMS Entry */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-6 border-t border-[#FAF8F4]/8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8B7F71]">
        <span>© {new Date().getFullYear()} LIKAH Design Studio. All rights reserved.</span>
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigateSection('experience-3d')}
            className="cursor-pointer hover:text-[#DDD6CB] transition-colors"
          >
            3D Studio
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('projects')}
            className="cursor-pointer hover:text-[#DDD6CB] transition-colors"
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('ai-discovery')}
            className="cursor-pointer hover:text-[#DDD6CB] transition-colors"
          >
            AI Design Brief
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="cursor-pointer inline-flex items-center gap-1.5 text-[#B59168]/90 hover:text-[#FAF8F4] transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Dashboard &amp; CMS</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
