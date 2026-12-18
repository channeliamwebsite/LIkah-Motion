import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { ChevronDown, ChevronUp, Sun, Sunset, Moon, Compass, X, Eye } from 'lucide-react';
import { STUDIO_IMAGES } from '../data/studioData';
import { AnimatedTypography } from './AnimatedTypography';
import {
  CAMERA_PRESETS,
  PAVILION_HOTSPOTS,
  type CameraPresetId,
  type HotspotId,
  type LightingMood,
} from './three/PavilionCanvas';

const LazyPavilionCanvas = lazy(() => import('./three/PavilionCanvas'));

function detectWebGlCapabilities(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof window === 'undefined') return { supported: false, isSoftwareGl: true };
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export const ArchitecturalScene3D: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef<number>(0.5);

  const [inProximity, setInProximity] = useState(false);
  const [webglState, setWebglState] = useState<{ supported: boolean; isSoftwareGl: boolean }>({
    supported: true,
    isSoftwareGl: false,
  });
  const [useFallbackImage, setUseFallbackImage] = useState(false);
  const [mood, setMood] = useState<LightingMood>('golden');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotId | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    scrollProgressRef.current = latest;
  });

  useEffect(() => {
    const caps = detectWebGlCapabilities();
    setWebglState(caps);
    const isSmallMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!caps.supported || isSmallMobile || reducedMotion) {
      setUseFallbackImage(true);
    }
  }, []);

  // Lazy-load 3D scene only when scrolled near viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInProximity(true);
          observer.disconnect();
        }
      },
      { rootMargin: '280px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeSpotData = selectedHotspot
    ? PAVILION_HOTSPOTS.find((h) => h.id === selectedHotspot) ?? null
    : null;

  return (
    <section
      id="spatial-experience"
      ref={sectionRef}
      className="relative w-full bg-[#141311] text-[#FAF8F4] py-20 lg:py-28"
    >
      {/* Editorial Section Header Above the Viewport */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 mb-10 lg:mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 text-xs tracking-[0.2em] text-[#B59168] mb-4">
              <span>Interactive Spatial Study</span>
              <span aria-hidden="true">·</span>
              <span>Real-Time 3D Pavilion</span>
            </div>
            <AnimatedTypography
              as="h2"
              mode="words"
              text="Experience Architecture in Real Time"
              className="font-editorial text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.06] font-light text-[#FAF8F4] text-balance"
            />
          </div>

          <div className="lg:col-span-5 lg:pl-8">
            <p className="text-sm sm:text-base text-[#DDD6CB]/80 leading-relaxed font-light">
              Step inside a contemporary LIKAH living pavilion crafted in honed travertine, Burmese
              teak louvers, and brushed bronze. Drag to orbit, shift daylight from morning to dusk,
              or select architectural elements to inspect materiality.
            </p>
          </div>
        </div>
      </div>

      {/* Full-Bleed Architectural 3D Viewport Container */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16">
        <div
          data-cursor={useFallbackImage ? 'Explore' : 'Drag'}
          className="relative w-full h-[72vh] min-h-[540px] max-h-[820px] bg-[#1C1916] border border-[#FAF8F4]/10 overflow-hidden"
        >
          {/* Isolated WebGL Canvas Mount OR High-Res Architectural Fallback */}
          {!useFallbackImage && inProximity ? (
            <div className="absolute inset-0">
              <Suspense
                fallback={
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#181613] text-[#DDD6CB]">
                    <span className="font-editorial text-2xl tracking-[0.22em]">LIKAH</span>
                    <span className="mt-2 text-xs tracking-[0.18em] text-[#8B7F71]">
                      Preparing 3D Living Pavilion
                    </span>
                  </div>
                }
              >
                <LazyPavilionCanvas
                  mood={mood}
                  cameraPreset={cameraPreset}
                  selectedHotspot={selectedHotspot}
                  onSelectHotspot={setSelectedHotspot}
                  scrollProgressRef={scrollProgressRef}
                  isSoftwareGl={webglState.isSoftwareGl}
                  onContextLost={() => setUseFallbackImage(true)}
                />
              </Suspense>
            </div>
          ) : (
            /* High-Quality Architectural Photographic Fallback for Mobile / Reduced Motion / Non-WebGL */
            <div className="absolute inset-0">
              <img
                src={STUDIO_IMAGES.livingSanctuary}
                alt="LIKAH contemporary living pavilion architectural interior"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/85 via-[#141311]/20 to-[#141311]/35" />

              {/* Interactive Hotspot Pins on Fallback Image */}
              <div className="absolute inset-0">
                {[
                  { id: 'hearth' as HotspotId, left: '78%', top: '54%' },
                  { id: 'sofa' as HotspotId, left: '42%', top: '70%' },
                  { id: 'table' as HotspotId, left: '58%', top: '74%' },
                  { id: 'screen' as HotspotId, left: '84%', top: '38%' },
                  { id: 'luminaire' as HotspotId, left: '50%', top: '24%' },
                ].map((pin) => (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() =>
                      setSelectedHotspot(selectedHotspot === pin.id ? null : pin.id)
                    }
                    style={{ left: pin.left, top: pin.top }}
                    aria-label={`Inspect ${pin.id}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border flex items-center justify-center transition-transform duration-200 hover:scale-110 ${
                      selectedHotspot === pin.id
                        ? 'bg-[#FAF8F4] border-[#FAF8F4] text-[#141311]'
                        : 'bg-[#141311]/85 border-[#B59168] text-[#FAF8F4]'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-current" />
                  </button>
                ))}
              </div>

              {webglState.supported && (
                <div className="absolute top-5 right-5 z-20">
                  <button
                    type="button"
                    onClick={() => {
                      setInProximity(true);
                      setUseFallbackImage(false);
                    }}
                    className="inline-flex items-center gap-2 bg-[#141311] border border-[#9E7B56]/60 text-[#FAF8F4] px-4 py-2 text-xs tracking-wider hover:bg-[#9E7B56] transition-colors whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Launch Live 3D View</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Minimal Top-Left Spatial Title (Unobtrusive, No Backdrop Blur over WebGL) */}
          <div className="pointer-events-none absolute top-5 left-5 z-10 bg-[#141311]/88 border border-[#FAF8F4]/12 px-4 py-2.5">
            <p className="font-editorial text-lg leading-none text-[#FAF8F4]">
              Pavilion 01 · Living Sanctuary
            </p>
            <p className="mt-1 text-[11px] text-[#C7BEB1] tracking-wide">
              Travertine · Burmese Teak · Brushed Bronze
            </p>
          </div>

          {/* Unified Collapsible Bottom Control Dock (Zero Viewport Center Occlusion, Solid rgba Surface) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-[920px] flex flex-col items-center">
            {/* Collapse / Expand Toggle */}
            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 bg-[#141311]/92 border border-b-0 border-[#FAF8F4]/14 px-3.5 py-1.5 text-[11px] tracking-[0.14em] text-[#DDD6CB] hover:text-[#FAF8F4] transition-colors whitespace-nowrap"
            >
              {dockExpanded ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-[#B59168]" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5 text-[#B59168]" />
                  <span>Show Controls</span>
                </>
              )}
            </button>

            <AnimatePresence initial={false}>
              {dockExpanded && (
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 18 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full bg-[#141311]/94 border border-[#FAF8F4]/14 text-[#FAF8F4]"
                >
                  {/* Selected Architectural Element Specification Strip (appears inside dock on object click) */}
                  <AnimatePresence>
                    {activeSpotData && (
                      <motion.div
                        key={activeSpotData.id}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden border-b border-[#FAF8F4]/12"
                      >
                        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] tracking-[0.16em] text-[#B59168]">
                              <span>{activeSpotData.discipline}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#DDD6CB]">{activeSpotData.material}</span>
                            </div>
                            <h3 className="font-editorial text-2xl text-[#FAF8F4] mt-1">
                              {activeSpotData.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-[#DDD6CB]/85 mt-1.5 max-w-2xl leading-relaxed">
                              {activeSpotData.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedHotspot(null)}
                            aria-label="Close material specification"
                            className="self-start p-1.5 text-[#DDD6CB] hover:text-[#FAF8F4] border border-[#FAF8F4]/15 hover:border-[#9E7B56] transition-colors shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Primary Dock Row: Camera Presets + Lighting Atmosphere + Quick Element Inspect */}
                  <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    {/* Camera Vantage Presets */}
                    <div className="flex items-center gap-1 overflow-x-auto">
                      <Compass className="w-3.5 h-3.5 text-[#B59168] mr-1.5 shrink-0" />
                      {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetKey) => {
                        const active = !selectedHotspot && cameraPreset === presetKey;
                        return (
                          <button
                            key={presetKey}
                            type="button"
                            onClick={() => {
                              setSelectedHotspot(null);
                              setCameraPreset(presetKey);
                            }}
                            className={`px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                              active
                                ? 'bg-[#FAF8F4] text-[#141311] font-medium'
                                : 'text-[#DDD6CB] hover:text-[#FAF8F4] hover:bg-[#FAF8F4]/8'
                            }`}
                          >
                            {CAMERA_PRESETS[presetKey].label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Lighting Atmosphere Switcher */}
                    <div className="flex items-center gap-1 border-t sm:border-t-0 sm:border-l border-[#FAF8F4]/12 pt-2 sm:pt-0 sm:pl-3">
                      {[
                        { id: 'morning' as LightingMood, label: 'Morning', icon: Sun },
                        { id: 'golden' as LightingMood, label: 'Golden Hour', icon: Sunset },
                        { id: 'evening' as LightingMood, label: 'Evening', icon: Moon },
                      ].map((item) => {
                        const Icon = item.icon;
                        const active = mood === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setMood(item.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                              active
                                ? 'bg-[#9E7B56] text-[#FAF8F4] font-medium'
                                : 'text-[#DDD6CB] hover:text-[#FAF8F4] hover:bg-[#FAF8F4]/8'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Quiet Materiality Legend Below Viewport */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#C7BEB1]/75">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>Inspect elements directly in 3D:</span>
            {PAVILION_HOTSPOTS.map((spot, idx) => (
              <button
                key={spot.id}
                type="button"
                onClick={() => {
                  setDockExpanded(true);
                  setSelectedHotspot(selectedHotspot === spot.id ? null : spot.id);
                }}
                className={`transition-colors whitespace-nowrap ${
                  selectedHotspot === spot.id
                    ? 'text-[#B59168] underline underline-offset-4'
                    : 'hover:text-[#FAF8F4]'
                }`}
              >
                0{idx + 1}. {spot.title.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
          </div>
          {!useFallbackImage && (
            <span className="text-[#8B7F71]">Drag to orbit · Scroll to glide camera</span>
          )}
        </div>
      </div>
    </section>
  );
};
