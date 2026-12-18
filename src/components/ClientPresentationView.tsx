import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  Check,
  Copy,
  Eye,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
} from 'lucide-react';
import {
  DEFAULT_CLIENT_PRESENTATION,
  type ClientPresentationItem,
} from '../data/studioData';
import { fetchClientPresentationByCode } from '../lib/cmsService';
import { ArchitecturalViewer3D, type RoomKey } from './three/ArchitecturalViewer3D';

interface ClientPresentationViewProps {
  shareCode: string;
  onBack: () => void;
  onOpenInquiry: (subject?: string) => void;
}

export const ClientPresentationView: React.FC<ClientPresentationViewProps> = ({
  shareCode,
  onBack,
  onOpenInquiry,
}) => {
  const [presentation, setPresentation] = useState<ClientPresentationItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeRoom, setActiveRoom] = useState<RoomKey>('living');
  const [activeMediaTab, setActiveMediaTab] = useState<'3d' | 'panorama' | 'video'>('3d');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchClientPresentationByCode(shareCode, true)
      .then((res) => {
        if (!cancelled) {
          setPresentation(res);
          if (res?.rooms?.[0]?.cameraPreset) {
            setActiveRoom(res.rooms[0].cameraPreset);
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [shareCode]);

  const handleCopyShareLink = () => {
    const url = `${window.location.origin}${window.location.pathname}#presentation/${shareCode}`;
    void navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#141311] text-[#FAF8F4] flex items-center justify-center pt-24">
        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#B59168]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading Private Client Presentation...</span>
        </div>
      </div>
    );
  }

  if (!presentation) {
    return (
      <div className="min-h-screen bg-[#141311] text-[#FAF8F4] flex flex-col items-center justify-center px-6 pt-24 text-center">
        <Lock className="w-8 h-8 text-[#B59168] mb-4" />
        <h1 className="font-editorial text-4xl font-light">Presentation Not Found</h1>
        <p className="mt-3 text-sm text-[#C7BEB1] max-w-md font-light">
          The presentation code <strong className="text-[#FAF8F4]">{shareCode}</strong> is either
          inactive or unavailable. Please verify the private link shared by your LIKAH architect.
        </p>
        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer px-6 py-3 bg-[#FAF8F4] text-[#141311] text-xs uppercase tracking-[0.16em]"
          >
            Return to LIKAH
          </button>
        </div>
      </div>
    );
  }

  const activeRoomMeta =
    presentation.rooms.find((r) => r.cameraPreset === activeRoom) ?? presentation.rooms[0];

  return (
    <article className="min-h-screen w-full bg-[#141311] text-[#FAF8F4] pt-28 pb-24">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-14">
        {/* Top Client Portal Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#FAF8F4]/12">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="cursor-pointer inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#C7BEB1] hover:text-[#FAF8F4] mb-6"
            >
              <ArrowLeft className="w-4 h-4 text-[#B59168]" />
              <span>Exit Client Portal</span>
            </button>

            <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#B59168]">
              <span>Private Client Presentation</span>
              <span aria-hidden="true">·</span>
              <span>{presentation.clientName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#C7BEB1]">{presentation.location}</span>
            </div>

            <h1 className="mt-2.5 font-editorial text-[clamp(2.4rem,4.8vw,4.4rem)] leading-[1.03] font-light text-[#FAF8F4]">
              {presentation.projectTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 border border-[#FAF8F4]/14 px-3.5 py-2 text-xs text-[#C7BEB1] tabular-nums">
              <Eye className="w-3.5 h-3.5 text-[#B59168]" />
              <span>{presentation.viewCount} Views</span>
            </span>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="cursor-pointer inline-flex items-center gap-2 border border-[#FAF8F4]/25 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#FAF8F4] hover:border-[#B59168]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#B59168]" /> : <Copy className="w-3.5 h-3.5 text-[#B59168]" />}
              <span>{copied ? 'Link Copied' : 'Copy Private Link'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenInquiry(
                  `Client Presentation Feedback: ${presentation.projectTitle} (${presentation.shareCode})`
                )
              }
              className="cursor-pointer inline-flex items-center gap-2 bg-[#FAF8F4] text-[#141311] px-5 py-2 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors"
            >
              <span>Approve / Share Feedback</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Interactive Media Mode Switcher (3D Model / 360° Panorama / Video Presentation) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveMediaTab('3d')}
                className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.16em] border transition-colors ${
                  activeMediaTab === '3d'
                    ? 'bg-[#FAF8F4] text-[#141311] border-[#FAF8F4]'
                    : 'border-[#FAF8F4]/18 text-[#DDD6CB] hover:border-[#B59168]'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>Interactive 3D Model</span>
              </button>

              {presentation.panoramaUrl && (
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('panorama')}
                  className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.16em] border transition-colors ${
                    activeMediaTab === 'panorama'
                      ? 'bg-[#FAF8F4] text-[#141311] border-[#FAF8F4]'
                      : 'border-[#FAF8F4]/18 text-[#DDD6CB] hover:border-[#B59168]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>360° Panorama</span>
                </button>
              )}

              {presentation.videoUrl && (
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('video')}
                  className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.16em] border transition-colors ${
                    activeMediaTab === 'video'
                      ? 'bg-[#FAF8F4] text-[#141311] border-[#FAF8F4]'
                      : 'border-[#FAF8F4]/18 text-[#DDD6CB] hover:border-[#B59168]'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Video Presentation</span>
                </button>
              )}
            </div>

            <span className="text-xs text-[#8B7F71]">
              Share Code: <span className="text-[#DDD6CB]">{presentation.shareCode}</span>
            </span>
          </div>

          {activeMediaTab === '3d' && (
            <ArchitecturalViewer3D
              initialRoom={activeRoom}
              externalGlbUrl={presentation.model3dUrl}
              onRoomChange={(room) => setActiveRoom(room)}
              showUploadTester={false}
            />
          )}

          {activeMediaTab === 'panorama' && presentation.panoramaUrl && (
            <div className="w-full h-[64vh] min-h-[460px] overflow-x-auto bg-[#1B1916] border border-[#FAF8F4]/14 relative">
              <img
                src={presentation.panoramaUrl}
                alt="360-degree architectural panorama"
                className="h-full min-w-[180%] object-cover"
              />
              <span className="sticky bottom-4 left-4 inline-block bg-[#141311]/90 px-3 py-1.5 text-xs text-[#DDD6CB]">
                Scroll horizontally to pan 360° architectural panorama
              </span>
            </div>
          )}

          {activeMediaTab === 'video' && presentation.videoUrl && (
            <div className="w-full aspect-video bg-[#1B1916] border border-[#FAF8F4]/14">
              <video
                src={presentation.videoUrl}
                controls
                playsInline
                className="w-full h-full object-contain"
              />
            </div>
          )}
        </div>

        {/* Room Navigation & Architect's Design Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <span className="text-xs uppercase tracking-[0.2em] text-[#B59168]">
              Room-by-Room Spatial Guide
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(presentation.rooms.length > 0
                ? presentation.rooms
                : DEFAULT_CLIENT_PRESENTATION.rooms
              ).map((room) => {
                const isSelected = room.cameraPreset === activeRoom;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      setActiveMediaTab('3d');
                      setActiveRoom(room.cameraPreset);
                    }}
                    className={`cursor-pointer text-left p-5 border transition-colors ${
                      isSelected
                        ? 'bg-[#1E1C19] border-[#B59168]'
                        : 'bg-[#181614] border-[#FAF8F4]/12 hover:border-[#FAF8F4]/30'
                    }`}
                  >
                    <p className="font-editorial text-2xl font-light text-[#FAF8F4]">{room.name}</p>
                    <p className="mt-1.5 text-xs text-[#C7BEB1] font-light leading-relaxed">
                      {room.note}
                    </p>
                  </button>
                );
              })}
            </div>

            {activeRoomMeta && (
              <div className="bg-[#1B1916] border border-[#FAF8F4]/12 p-6">
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#B59168]">
                  Studio Design Notes
                </span>
                <p className="mt-2.5 text-sm text-[#E7E0D5]/90 font-light leading-relaxed">
                  {presentation.designNotes}
                </p>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Approved Material Specification Board */}
          <div className="lg:col-span-5 bg-[#FAF8F4] text-[#141311] p-7 sm:p-9 space-y-5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#9E7B56]">
              <Layers className="w-4 h-4" />
              <span>Approved Material &amp; Finish Schedule</span>
            </div>
            <div className="divide-y divide-[#141311]/12 border-y border-[#141311]/12">
              {presentation.materials.map((mat) => (
                <div key={mat.name} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span
                      style={{ backgroundColor: mat.swatchHex }}
                      className="w-7 h-7 border border-[#141311]/20 shrink-0"
                    />
                    <div>
                      <p className="text-sm font-medium text-[#141311]">{mat.name}</p>
                      <p className="text-xs text-[#6E6357]">{mat.category}</p>
                    </div>
                  </div>
                  <span className="text-xs text-[#8B7F71] text-right">{mat.finish}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reference Photography Gallery */}
        {presentation.gallery.length > 0 && (
          <div className="pt-8 border-t border-[#FAF8F4]/12 space-y-6">
            <span className="text-xs uppercase tracking-[0.2em] text-[#B59168]">
              Reference Photography &amp; Mood Plates
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {presentation.gallery.map((img, i) => (
                <figure key={i} className="bg-[#1B1916] border border-[#FAF8F4]/12 overflow-hidden">
                  <img
                    src={img.src}
                    alt={img.caption}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <figcaption className="px-4 py-3 text-xs text-[#C7BEB1] font-light">
                    {img.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
