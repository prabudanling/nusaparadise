"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  VIDEO_PLAYLIST,
  SLIDER_CONFIG,
  extractYouTubeId,
  buildYouTubeEmbedUrl,
  type VideoSlide,
} from "@/data/video-playlist";

// ============================================================
// YouTube Video Layer — Dynamic Precision Scaling
// Mobile-aware: uses object-cover approach for smaller screens
// ============================================================
function YouTubeLayer({
  video,
  isActive,
}: {
  video: VideoSlide;
  isActive: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [iframeStyle, setIframeStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    const calc = () => {
      const el = containerRef.current;
      if (!el) return;
      const cw = el.clientWidth;
      const ch = el.clientHeight;

      const VW = 16;
      const VH = 9;

      // Minimum scale to cover the entire viewport (no black bars)
      const coverScale = Math.max(cw / VW, ch / VH);

      // On mobile (<768px), use a moderate quality hint to save bandwidth
      const isMobile = cw < 768;
      const QUALITY_HINT_PX = isMobile ? 1280 : 2560;
      const qualityScale = QUALITY_HINT_PX / VW;

      const finalScale = Math.max(coverScale, qualityScale);

      const iw = VW * finalScale;
      const ih = VH * finalScale;

      setIframeStyle({
        width: `${iw}px`,
        height: `${ih}px`,
        position: "absolute",
        left: `${(cw - iw) / 2}px`,
        top: `${(ch - ih) / 2}px`,
        border: "none",
        pointerEvents: "none",
      });
    };

    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  const videoId = extractYouTubeId(video.url);
  if (!videoId) return null;

  const embedUrl = buildYouTubeEmbedUrl(videoId);

  return (
    <div
      ref={containerRef}
      className={cn(
        "absolute inset-0 transition-opacity duration-[1500ms] ease-in-out",
        isActive ? "opacity-100 z-10" : "opacity-0 z-0"
      )}
    >
      <iframe
        src={embedUrl}
        title=""
        style={iframeStyle}
        allow="autoplay; encrypted-media"
        allowFullScreen
        playsInline
      />
    </div>
  );
}

// ============================================================
// MP4 Video Layer — Cinematic Full Bleed (Mobile-Optimized)
// ============================================================
function MP4Layer({
  video,
  isActive,
  isMuted,
}: {
  video: VideoSlide;
  isActive: boolean;
  isMuted: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    if (isActive) {
      vid.currentTime = 0;
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isActive]);

  return (
    <div
      className={cn(
        "absolute inset-0 transition-opacity duration-[1500ms] ease-in-out",
        isActive ? "opacity-100 z-10" : "opacity-0 z-0"
      )}
    >
      <video
        ref={videoRef}
        src={video.url}
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay={isActive}
        muted={isMuted}
        loop
        playsInline
        preload="auto"
      />
    </div>
  );
}

// ============================================================
// Cinematic Vignette — Mobile-friendly
// ============================================================
function CinematicVignette() {
  return (
    <div className="absolute inset-0 z-20 pointer-events-none">
      {/* Subtle vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 50%, rgba(0,0,0,0.35) 100%)",
        }}
      />
      {/* Bottom gradient for control visibility */}
      <div className="absolute bottom-0 left-0 right-0 h-32 sm:h-40 bg-gradient-to-t from-black/30 to-transparent" />
      {/* Top gradient for header readability on mobile */}
      <div className="absolute top-0 left-0 right-0 h-20 sm:h-24 bg-gradient-to-b from-black/40 to-transparent" />
    </div>
  );
}

// ============================================================
// Film Grain Texture — Cinematic Warmth (disabled on mobile for perf)
// ============================================================
function FilmGrain() {
  return (
    <div className="absolute inset-0 z-[22] pointer-events-none opacity-[0.03] hidden sm:block">
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </div>
  );
}

// ============================================================
// Letterbox Bars — Hidden on mobile (saves precious screen space)
// ============================================================
function LetterboxBars() {
  return (
    <>
      <div className="hidden sm:block absolute top-0 left-0 right-0 h-[2.5vh] bg-black z-[25] pointer-events-none" />
      <div className="hidden sm:block absolute bottom-0 left-0 right-0 h-[2.5vh] bg-black z-[25] pointer-events-none" />
    </>
  );
}

// ============================================================
// Mobile Touch Controls — Always partially visible on mobile
// ============================================================
function MobileTouchControls({
  currentIndex,
  totalSlides,
  onGoPrev,
  onGoNext,
  onGoToSlide,
}: {
  currentIndex: number;
  totalSlides: number;
  onGoPrev: () => void;
  onGoNext: () => void;
  onGoToSlide: (i: number) => void;
}) {
  return (
    <div className="absolute inset-0 z-30 sm:hidden">
      {/* Touch areas — left/right halves for prev/next */}
      <button
        onClick={onGoPrev}
        className="absolute left-0 top-0 bottom-0 w-1/3 z-10"
        aria-label="Previous slide"
      />
      <button
        onClick={onGoNext}
        className="absolute right-0 top-0 bottom-0 w-1/3 z-10"
        aria-label="Next slide"
      />

      {/* Bottom dots — always visible on mobile */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {Array.from({ length: totalSlides }).map((_, index) => (
          <button
            key={index}
            onClick={() => onGoToSlide(index)}
            className={cn(
              "rounded-full transition-all duration-500",
              index === currentIndex
                ? "w-5 h-1 bg-white/60"
                : "w-1 h-1 bg-white/30"
            )}
            aria-label={`Slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute top-14 right-4 z-20">
        <span className="text-[10px] text-white/40 font-mono tracking-widest">
          {String(currentIndex + 1).padStart(2, "0")}/{String(totalSlides).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

// ============================================================
// Ghost Controls — Appear Only on Hover (Desktop)
// ============================================================
function GhostControls({
  isPlaying,
  isMuted,
  currentIndex,
  totalSlides,
  progress,
  onTogglePlay,
  onToggleMute,
  onGoPrev,
  onGoNext,
  onGoToSlide,
}: {
  isPlaying: boolean;
  isMuted: boolean;
  currentIndex: number;
  totalSlides: number;
  progress: number;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onGoPrev: () => void;
  onGoNext: () => void;
  onGoToSlide: (i: number) => void;
}) {
  return (
    <div className="hidden sm:block absolute inset-0 z-30 pointer-events-none opacity-0 hover:opacity-100 transition-opacity duration-700 ease-out">
      {/* Left: Play/Mute */}
      <div className="absolute bottom-[3.5vh] left-6 sm:left-8 flex items-center gap-2 pointer-events-auto">
        <button
          onClick={onTogglePlay}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-all duration-300"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          <svg className="size-3" viewBox="0 0 24 24" fill="currentColor">
            {isPlaying ? (
              <rect x="6" y="4" width="4" height="16" rx="1" />
            ) : (
              <polygon points="6,4 20,12 6,20" />
            )}
          </svg>
        </button>
        <button
          onClick={onToggleMute}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-all duration-300"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {isMuted ? (
              <>
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </>
            ) : (
              <>
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Right: Prev/Next */}
      <div className="absolute bottom-[3.5vh] right-6 sm:right-8 flex items-center gap-2 pointer-events-auto">
        <button
          onClick={onGoPrev}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-all duration-300"
          aria-label="Previous"
        >
          <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button
          onClick={onGoNext}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-all duration-300"
          aria-label="Next"
        >
          <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 6 15 12 9 18" />
          </svg>
        </button>
      </div>

      {/* Center: Dots */}
      <div className="absolute bottom-[3.5vh] left-1/2 -translate-x-1/2 flex items-center gap-2 pointer-events-auto">
        {Array.from({ length: totalSlides }).map((_, index) => (
          <button
            key={index}
            onClick={() => onGoToSlide(index)}
            className={cn(
              "rounded-full transition-all duration-500",
              index === currentIndex
                ? "w-6 h-1 bg-white/60"
                : "w-1 h-1 bg-white/30 hover:bg-white/50"
            )}
            aria-label={`Slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute top-[3.5vh] right-6 sm:right-8 pointer-events-none">
        <span className="text-[10px] text-white/30 font-mono tracking-widest">
          {String(currentIndex + 1).padStart(2, "0")}/{String(totalSlides).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

// ============================================================
// Ultra-Thin Progress Line — Bottom Edge
// ============================================================
function ProgressLine({ progress }: { progress: number }) {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-[2px] z-[26] pointer-events-none">
      <motion.div
        className="h-full bg-gradient-to-r from-cyan-400/60 via-white/40 to-cyan-400/60"
        style={{ width: `${progress}%` }}
        transition={{ duration: 0.15, ease: "linear" }}
      />
    </div>
  );
}

// ============================================================
// Animated Title Overlay — Subtle destination name on video
// ============================================================
function SlideTitleOverlay({
  slide,
  isActive,
}: {
  slide: VideoSlide;
  isActive: boolean;
}) {
  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute bottom-10 sm:bottom-14 left-6 sm:left-10 z-[23] pointer-events-none max-w-xs sm:max-w-sm"
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center gap-2 mb-2"
          >
            {slide.locationBadge && (
              <span className="px-2 py-0.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-[9px] sm:text-[10px] font-medium text-white/70">
                {slide.locationBadge}
              </span>
            )}
          </motion.div>
          <h3 className="text-lg sm:text-2xl lg:text-3xl font-bold text-white drop-shadow-lg leading-tight mb-1">
            {slide.title}
          </h3>
          <p className="text-[10px] sm:text-xs text-white/50 leading-relaxed line-clamp-2">
            {slide.subtitle}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ============================================================
// VIDEO HERO SLIDER — Full Bleed + Mobile Optimized
// ============================================================
export default function VideoHeroSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(SLIDER_CONFIG.autoPlay);
  const [isMuted, setIsMuted] = useState(SLIDER_CONFIG.muted);
  const [progress, setProgress] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressRef = useRef<NodeJS.Timeout | null>(null);

  const slides = VIDEO_PLAYLIST;
  const totalSlides = slides.length;

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (progressRef.current) clearInterval(progressRef.current);
    setProgress(0);

    const tickInterval = 100;
    const totalTicks = (SLIDER_CONFIG.slideDuration * 1000) / tickInterval;
    let tick = 0;

    progressRef.current = setInterval(() => {
      tick++;
      setProgress((tick / totalTicks) * 100);
    }, tickInterval);

    timerRef.current = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, SLIDER_CONFIG.slideDuration * 1000);
  }, [totalSlides]);

  useEffect(() => {
    if (isPlaying) {
      startTimer();
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, [currentIndex, isPlaying, startTimer]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);
  const toggleMute = useCallback(() => setIsMuted((p) => !p), []);

  return (
    <section
      className="relative w-full h-[100vh] min-h-[500px] overflow-hidden bg-black"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Video Layers */}
      {slides.map((slide, index) => {
        if (slide.type === "youtube") {
          return (
            <YouTubeLayer
              key={slide.id}
              video={slide}
              isActive={index === currentIndex}
            />
          );
        }
        return (
          <MP4Layer
            key={slide.id}
            video={slide}
            isActive={index === currentIndex}
            isMuted={isMuted}
          />
        );
      })}

      {/* Cinematic Layers */}
      <CinematicVignette />
      <FilmGrain />
      <LetterboxBars />

      {/* Slide Title Overlay — Visible on all devices */}
      {slides.map((slide, index) => (
        <SlideTitleOverlay
          key={slide.id}
          slide={slide}
          isActive={index === currentIndex}
        />
      ))}

      {/* Mobile Touch Controls — Always active on small screens */}
      <MobileTouchControls
        currentIndex={currentIndex}
        totalSlides={totalSlides}
        onGoPrev={goPrev}
        onGoNext={goNext}
        onGoToSlide={goToSlide}
      />

      {/* Desktop Ghost Controls — Only on hover */}
      <AnimatePresence>
        {isHovering && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-30"
          >
            <GhostControls
              isPlaying={isPlaying}
              isMuted={isMuted}
              currentIndex={currentIndex}
              totalSlides={totalSlides}
              progress={progress}
              onTogglePlay={togglePlay}
              onToggleMute={toggleMute}
              onGoPrev={goPrev}
              onGoNext={goNext}
              onGoToSlide={goToSlide}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ultra-Thin Progress Line */}
      <ProgressLine progress={progress} />

      {/* Scroll Hint — Desktop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3, duration: 1 }}
        className="hidden sm:block absolute bottom-[4vh] left-1/2 -translate-x-1/2 z-[24] pointer-events-none"
      >
        <motion.div
          animate={{ y: [0, 6, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-[1px] h-6 bg-white/40"
        />
      </motion.div>

      {/* Scroll Hint — Mobile (more visible, shorter delay) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="sm:hidden absolute bottom-14 left-1/2 -translate-x-1/2 z-[24] pointer-events-none"
      >
        <motion.div
          animate={{ y: [0, 5, 0], opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-[1px] h-5 bg-white/30"
        />
      </motion.div>
    </section>
  );
}
