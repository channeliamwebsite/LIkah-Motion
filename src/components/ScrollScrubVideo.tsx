import React, { useEffect, useRef, useState } from 'react';

interface ScrollScrubVideoProps {
  videoUrl: string | null;
  posterImageUrl: string;
  alt: string;
  /** Normalized scroll progress for this layer (0 to 1) */
  progress: number;
  opacity: number;
  scale?: number;
  translateY?: number;
  objectPosition?: string;
  className?: string;
  priority?: boolean;
}

/**
 * Scroll-controlled architectural media layer.
 * - Renders the authentic high-resolution LIKAH photograph immediately (never waits for video downloads).
 * - When a genuine MP4/WebM transition video URL is supplied via Firebase CMS / Storage,
 *   scrubs `video.currentTime` smoothly forward and backward in sync with scroll progress.
 */
export const ScrollScrubVideo: React.FC<ScrollScrubVideoProps> = ({
  videoUrl,
  posterImageUrl,
  alt,
  progress,
  opacity,
  scale = 1.04,
  translateY = 0,
  objectPosition = 'center center',
  className = '',
  priority = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const targetTimeRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    setVideoReady(false);
    setVideoFailed(false);
  }, [videoUrl]);

  // Smooth forward & reverse scroll-based video frame scrubbing
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl || !videoReady || videoFailed) return;
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;

    const clamped = Math.max(0, Math.min(1, progress));
    targetTimeRef.current = clamped * Math.max(0, video.duration - 0.04);

    if (rafIdRef.current !== null) return;

    const syncFrame = () => {
      rafIdRef.current = null;
      const v = videoRef.current;
      if (!v || !Number.isFinite(v.duration)) return;
      const diff = targetTimeRef.current - v.currentTime;
      if (Math.abs(diff) > 0.016) {
        try {
          if (!v.seeking) {
            v.currentTime = v.currentTime + diff * 0.45;
          }
        } catch {
          // Ignore transient decode seek states on mobile Safari
        }
        rafIdRef.current = window.requestAnimationFrame(syncFrame);
      }
    };

    rafIdRef.current = window.requestAnimationFrame(syncFrame);

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [progress, videoUrl, videoReady, videoFailed]);

  const isVisible = opacity > 0.005;

  return (
    <div
      aria-hidden={!isVisible}
      style={{
        opacity,
        visibility: isVisible ? 'visible' : 'hidden',
      }}
      className={`absolute inset-0 overflow-hidden will-change-[opacity] ${className}`}
    >
      {/* Always-present authentic high-resolution LIKAH photograph (poster & zero-latency fallback) */}
      {!imgFailed ? (
        <img
          src={posterImageUrl}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{
            transform: `translate3d(0, ${translateY}%, 0) scale(${scale})`,
            objectPosition,
          }}
          className="absolute inset-0 w-full h-full object-cover will-change-transform select-none"
        />
      ) : (
        <div className="absolute inset-0 bg-[#1B1815]" />
      )}

      {/* Optional Real Scroll-Scrubbed Image-to-Video Transition Clip */}
      {videoUrl && !videoFailed && (
        <video
          ref={videoRef}
          src={videoUrl}
          poster={posterImageUrl}
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          style={{
            opacity: videoReady ? 1 : 0,
            transform: `translate3d(0, ${translateY * 0.4}%, 0) scale(${Math.max(1.01, scale * 0.99)})`,
            objectPosition,
          }}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 will-change-transform"
        />
      )}
    </div>
  );
};
