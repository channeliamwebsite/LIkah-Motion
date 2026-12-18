import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Box, Lock, Play, Quote } from 'lucide-react';
import {
  DEFAULT_CLIENT_PRESENTATION,
  LIKAH_IMAGES,
  STUDIO_INFO,
  type JournalItem,
  type TestimonialItem,
} from '../data/studioData';
import { ScrollReveal } from './ScrollReveal';

interface StudioStoryAndTestimonialsProps {
  testimonials: TestimonialItem[];
  journal: JournalItem[];
  onOpenPresentation: (shareCode: string) => void;
  onOpenAdminPresentations: () => void;
}

export const StudioStoryAndTestimonials: React.FC<StudioStoryAndTestimonialsProps> = ({
  testimonials,
  journal,
  onOpenPresentation,
  onOpenAdminPresentations,
}) => {
  const [shareCodeInput, setShareCodeInput] = useState(DEFAULT_CLIENT_PRESENTATION.shareCode);

  const handleOpenPrivateLink = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = shareCodeInput.trim();
    if (!trimmed) return;
    onOpenPresentation(trimmed);
  };

  return (
    <>
      {/* SECTION 08: PRIVATE CLIENT 3D PRESENTATION SYSTEM */}
      <section
        id="client-presentations"
        className="relative w-full bg-[#141311] text-[#FAF8F4] py-24 lg:py-32 border-t border-[#FAF8F4]/10"
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="text-xs uppercase tracking-[0.24em] text-[#B59168]">
                08 · Client 3D Presentation Portal
              </span>
              <ScrollReveal className="mt-3">
                <h2 className="font-editorial text-[clamp(2.4rem,4.8vw,4.5rem)] leading-[1.03] font-light text-[#FAF8F4]">
                  Private Design Rooms Built Exclusively for Each Client.
                </h2>
              </ScrollReveal>
              <p className="mt-5 text-sm sm:text-base text-[#DDD6CB]/82 font-light leading-relaxed max-w-xl">
                Every LIKAH commission receives a secure, shareable client presentation portal
                hosting studio-approved 3D models, room navigation, 360° panoramas, material boards,
                project photography, video walkthroughs, and architectural design notes.
              </p>

              {/* Open Presentation by Share Code */}
              <form
                onSubmit={handleOpenPrivateLink}
                className="mt-8 bg-[#1E1C19] border border-[#FAF8F4]/14 p-5 space-y-3 max-w-lg"
              >
                <label
                  htmlFor="client-share-code"
                  className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#B59168]"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Enter Private Presentation Code</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="client-share-code"
                    type="text"
                    value={shareCodeInput}
                    onChange={(e) => setShareCodeInput(e.target.value)}
                    placeholder="e.g. LIKAH-SURUMI-3D"
                    className="flex-1 bg-[#141311] border border-[#FAF8F4]/20 px-3.5 py-2.5 text-xs text-[#FAF8F4] tracking-wider focus:outline-none focus:border-[#B59168]"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer inline-flex items-center justify-center gap-2 bg-[#FAF8F4] text-[#141311] px-5 py-2.5 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors whitespace-nowrap"
                  >
                    <span>Open Portal</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-[#8B7F71]">
                  Demo code pre-filled: <span className="text-[#DDD6CB]">LIKAH-SURUMI-3D</span>
                </p>
              </form>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={onOpenAdminPresentations}
                  className="cursor-pointer inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#C7BEB1] hover:text-[#B59168] border-b border-[#FAF8F4]/25 pb-1 transition-colors"
                >
                  <Box className="w-3.5 h-3.5 text-[#B59168]" />
                  <span>Admin → Manage Client Presentations</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative border border-[#FAF8F4]/14 bg-[#1E1C19] overflow-hidden">
                <img
                  src={LIKAH_IMAGES.surumiDiningOpen}
                  alt="LIKAH private client 3D presentation preview"
                  loading="lazy"
                  className="w-full aspect-[16/10] object-cover opacity-85"
                />
                <div className="p-6 sm:p-8 border-t border-[#FAF8F4]/12 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="block text-[#B59168] font-editorial text-2xl">3D</span>
                    <span className="text-[#C7BEB1] text-[11px]">GLB / GLTF Viewer</span>
                  </div>
                  <div>
                    <span className="block text-[#B59168] font-editorial text-2xl">360°</span>
                    <span className="text-[#C7BEB1] text-[11px]">Panorama Mode</span>
                  </div>
                  <div>
                    <span className="block text-[#B59168] font-editorial text-2xl">04</span>
                    <span className="text-[#C7BEB1] text-[11px]">Room Presets</span>
                  </div>
                  <div>
                    <span className="block text-[#B59168] font-editorial text-2xl">Live</span>
                    <span className="text-[#C7BEB1] text-[11px]">Material Boards</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 09: STUDIO STORY & JOURNAL */}
      <section
        id="story"
        className="relative w-full bg-[#F5F1EA] text-[#141311] py-24 lg:py-32"
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="text-xs uppercase tracking-[0.24em] text-[#9E7B56]">
                09 · The LIKAH Studio Story
              </span>
              <ScrollReveal className="mt-3">
                <h2 className="font-editorial text-[clamp(2.5rem,4.8vw,4.5rem)] leading-[1.03] font-light text-[#141311]">
                  Rooted in Kerala Craft, Built Around Modern Living.
                </h2>
              </ScrollReveal>
              <p className="mt-6 text-base text-[#524A41] font-light leading-relaxed">
                Headquartered in Mulanthuruthy, Ernakulam, LIKAH Design Studio unites architects,
                interior designers, civil execution teams, and furniture artisans under one
                accountable roof.
              </p>
              <p className="mt-4 text-sm sm:text-base text-[#524A41] font-light leading-relaxed">
                We believe enduring spaces are never assembled from catalog templates—they emerge
                from honest proportion, climate-responsive architecture, natural wood and stone, and
                disciplined on-site execution backed by long-term aftercare.
              </p>

              <div className="mt-8 pt-6 border-t border-[#141311]/12 grid grid-cols-2 gap-6 text-xs">
                <div>
                  <span className="block uppercase tracking-[0.16em] text-[#8B7F71]">Studio Desk</span>
                  <span className="mt-1 block text-sm text-[#141311]">{STUDIO_INFO.region}</span>
                </div>
                <div>
                  <span className="block uppercase tracking-[0.16em] text-[#8B7F71]">Practice Model</span>
                  <span className="mt-1 block text-sm text-[#141311]">End-to-End Design &amp; Build</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <img
                  src={LIKAH_IMAGES.studioWhoWeAre}
                  alt="LIKAH Design Studio architecture and interiors"
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover"
                />
                <img
                  src={LIKAH_IMAGES.studioApproach}
                  alt="LIKAH Design Studio approach and spatial planning"
                  loading="lazy"
                  className="w-full aspect-[4/5] object-cover"
                />
              </div>
              <div className="space-y-4 pt-8">
                <img
                  src={LIKAH_IMAGES.studioWhyLikah}
                  alt="Why clients choose LIKAH Design Studio"
                  loading="lazy"
                  className="w-full aspect-[4/5] object-cover"
                />
                <img
                  src={LIKAH_IMAGES.studioAftercare}
                  alt="LIKAH Design Studio aftercare and detailing"
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </div>
          </div>

          {/* Studio Journal Excerpts */}
          {journal.length > 0 && (
            <div className="mt-20 pt-14 border-t border-[#141311]/12">
              <span className="text-xs uppercase tracking-[0.22em] text-[#9E7B56]">
                Studio Journal &amp; Perspectives
              </span>
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-10">
                {journal.slice(0, 2).map((entry) => (
                  <article key={entry.id} className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                    <div className="sm:col-span-5 aspect-[4/3] overflow-hidden bg-[#1E1C19]">
                      <img
                        src={entry.coverImageUrl}
                        alt={entry.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-[#9E7B56]">
                        {entry.category}
                      </span>
                      <h3 className="mt-1.5 font-editorial text-2xl font-light text-[#141311]">
                        {entry.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#524A41] font-light leading-relaxed">
                        {entry.excerpt}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 10: VERIFIED CLIENT TESTIMONIALS (TEXT, IMAGE & VIDEO SUPPORT) */}
      <section
        id="testimonials"
        className="relative w-full bg-[#141311] text-[#FAF8F4] py-24 lg:py-32 border-t border-[#FAF8F4]/10"
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="pb-12 border-b border-[#FAF8F4]/12">
            <span className="text-xs uppercase tracking-[0.24em] text-[#B59168]">
              10 · Client Perspectives
            </span>
            <ScrollReveal className="mt-3">
              <h2 className="font-editorial text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[1.04] font-light text-[#FAF8F4]">
                Voices From Completed LIKAH Spaces.
              </h2>
            </ScrollReveal>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <motion.blockquote
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className="bg-[#1B1916] border border-[#FAF8F4]/12 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {t.mediaType === 'image' && t.mediaUrl && (
                    <div className="aspect-[16/10] overflow-hidden bg-[#141311]">
                      <img
                        src={t.mediaUrl}
                        alt={t.projectName}
                        loading="lazy"
                        className="w-full h-full object-cover opacity-90"
                      />
                    </div>
                  )}

                  {t.mediaType === 'video' && t.mediaUrl && (
                    <div className="aspect-[16/10] bg-[#141311] relative">
                      <video
                        src={t.mediaUrl}
                        controls
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                      <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1 bg-[#141311]/85 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#B59168]">
                        <Play className="w-3 h-3" />
                        <span>Video Story</span>
                      </span>
                    </div>
                  )}

                  <div className="p-7">
                    <Quote className="w-5 h-5 text-[#9E7B56] mb-4" />
                    <p className="font-editorial text-xl sm:text-2xl font-light text-[#FAF8F4] leading-snug">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                </div>

                <footer className="px-7 py-5 border-t border-[#FAF8F4]/10 text-xs">
                  <p className="font-medium text-[#FAF8F4]">{t.clientName}</p>
                  <p className="text-[#8B7F71] mt-0.5">
                    {t.projectName} · {t.location}
                  </p>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
