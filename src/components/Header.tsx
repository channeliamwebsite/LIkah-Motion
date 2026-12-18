import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';

interface HeaderProps {
  isHome: boolean;
  onNavigateSection: (sectionId?: string) => void;
  onOpenInquiry: () => void;
}

const NAV_LINKS = [
  { label: '3D Studio', sectionId: 'experience-3d' },
  { label: 'Projects', sectionId: 'projects' },
  { label: 'AI Brief', sectionId: 'ai-discovery' },
  { label: 'Expertise', sectionId: 'services' },
  { label: 'Enquiry', sectionId: 'enquiry' },
] as const;

export const Header: React.FC<HeaderProps> = ({
  isHome,
  onNavigateSection,
  onOpenInquiry,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) {
      setActiveSection('');
      return;
    }

    const ids = NAV_LINKS.map((l) => l.sectionId);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  const handleNavClick = (sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled || !isHome
            ? 'bg-[#141311]/92 backdrop-blur-md border-b border-[#FAF8F4]/10 py-3.5'
            : 'bg-gradient-to-b from-[#141311]/75 to-transparent py-5'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick(undefined)}
            className="cursor-pointer font-editorial text-2xl sm:text-[1.7rem] tracking-[0.26em] font-light text-[#FAF8F4] hover:text-[#B59168] transition-colors whitespace-nowrap shrink-0"
          >
            LIKAH
          </button>

          {/* Zone 2: 5 Single-Line Editorial Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-[12px] uppercase tracking-[0.16em] text-[#DDD6CB]"
          >
            {NAV_LINKS.map((item) => {
              const isActive = isHome && activeSection === item.sectionId;
              return (
                <button
                  key={item.sectionId}
                  type="button"
                  onClick={() => handleNavClick(item.sectionId)}
                  className={`cursor-pointer relative py-1 transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-px after:bg-[#B59168] after:origin-left after:transition-transform after:duration-250 ${
                    isActive
                      ? 'text-[#FAF8F4] after:scale-x-100'
                      : 'hover:text-[#FAF8F4] after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Consultation Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenInquiry}
              className="cursor-pointer px-5 py-2 text-xs uppercase tracking-[0.16em] font-medium bg-[#FAF8F4] text-[#141311] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Start a Project
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="cursor-pointer md:hidden p-2 text-[#FAF8F4] border border-[#FAF8F4]/20"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Full-Height Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 bg-[#141311] text-[#FAF8F4] pt-28 px-8 pb-10 flex flex-col justify-between md:hidden"
          >
            <nav className="flex flex-col gap-6">
              {NAV_LINKS.map((item, idx) => (
                <button
                  key={item.sectionId}
                  type="button"
                  onClick={() => handleNavClick(item.sectionId)}
                  className="cursor-pointer text-left flex items-baseline gap-4 border-b border-[#FAF8F4]/12 pb-4"
                >
                  <span className="font-editorial text-xl text-[#9E7B56] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span className="font-editorial text-4xl font-light text-[#FAF8F4]">
                    {item.label}
                  </span>
                </button>
              ))}
            </nav>

            <div className="text-xs text-[#C7BEB1] space-y-1.5">
              <p>Mulanthuruthy, Ernakulam · Kerala</p>
              <p>{STUDIO_INFO.phones.join(' · ')}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
