"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play, Volume2, VolumeX } from "lucide-react";
import {
  VIDEO_HERO,
  buildYouTubeEmbedUrl,
  getYouTubeThumbnail,
} from "@/data/video-hero";

// ============================================================
// YouTube Background Video — Full Bleed, Mobile-Perfect
// Strategy:
//   Desktop: YouTube iframe with precision scaling (HD quality)
//   Mobile:  YouTube iframe with mobile-optimized sizing +
//            Poster thumbnail fallback while loading / iOS tap-to-play
// ============================================================

function YouTubeBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [iframeStyle, setIframeStyle] = useState<React.CSSProperties>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  // Detect iOS/Safari on initial render — no effect needed
  const [needsTapToPlay] = useState(() => {
    if (typeof navigator === "undefined") return false;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    return isIOS || isSafari;
  });

  // Calculate iframe size to cover viewport (object-cover behavior)
  useEffect(() => {
    const calc = () => {
      const el = containerRef.current;
      if (!el) return;
      const cw = el.clientWidth;
      const ch = el.clientHeight;

      const VW = 16;
      const VH = 9;

      // Cover scale: ensure no black bars
      const coverScale = Math.max(cw / VW, ch / VH);

      // Quality hint: larger iframe = YouTube serves higher res
      // Mobile gets moderate quality for faster loading
      const isMobile = cw < 768;
      const QUALITY_HINT_PX = isMobile ? Math.max(1280, cw * 1.5) : 2560;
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

  const embedUrl = buildYouTubeEmbedUrl(VIDEO_HERO.videoId);
  const thumbnailUrl = getYouTubeThumbnail(VIDEO_HERO.videoId);

  const handleTapPlay = () => {
    setHasPlayed(true);
  };

  return (
    <div ref={containerRef} className="absolute inset-0">
      {/* Poster thumbnail — shown while iframe loads or on iOS before tap */}
      <div
        className={cn(
          "absolute inset-0 bg-cover bg-center transition-opacity duration-1000",
          isLoaded && !needsTapToPlay ? "opacity-0" : "opacity-100"
        )}
        style={{ backgroundImage: `url(${thumbnailUrl})` }}
      />

      {/* YouTube iframe */}
      {(hasPlayed || !needsTapToPlay) && (
        <iframe
          src={embedUrl}
          title="NusaParadise Video"
          style={iframeStyle}
          className={cn(
            "transition-opacity duration-1000",
            isLoaded ? "opacity-100" : "opacity-0"
          )}
          allow="autoplay; encrypted-media"
          allowFullScreen
          playsInline
          onLoad={() => setIsLoaded(true)}
        />
      )}

      {/* iOS / Safari tap-to-play overlay */}
      {needsTapToPlay && !hasPlayed && (
        <button
          onClick={handleTapPlay}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/30 backdrop-blur-sm transition-all duration-300 active:scale-95"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center mb-4 shadow-2xl">
            <Play className="size-7 sm:size-8 text-white ml-1" fill="white" />
          </div>
          <span className="text-sm font-semibold text-white/80">Tap untuk putar video</span>
        </button>
      )}
    </div>
  );
}

// Simple cn utility (avoid import issues)
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// ============================================================
// Cinematic Overlays
// ============================================================
function CinematicOverlay() {
  return (
    <div className="absolute inset-0 z-20 pointer-events-none">
      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 50%, rgba(0,0,0,0.4) 100%)",
        }}
      />
      {/* Top gradient for header readability */}
      <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-black/50 via-black/20 to-transparent" />
      {/* Bottom gradient for scroll hint */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
    </div>
  );
}

// ============================================================
// Title Overlay — Elegant & Readable on All Devices
// ============================================================
function TitleOverlay() {
  return (
    <div className="absolute inset-0 z-[23] pointer-events-none flex items-end">
      <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 sm:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
          className="max-w-2xl"
        >
          {VIDEO_HERO.locationBadge && (
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-[10px] sm:text-[11px] font-medium text-white/70 mb-3"
            >
              {VIDEO_HERO.locationBadge}
            </motion.span>
          )}
          <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-white drop-shadow-lg leading-tight mb-2 sm:mb-3">
            {VIDEO_HERO.title}
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-white/50 leading-relaxed max-w-lg">
            {VIDEO_HERO.subtitle}
          </p>
        </motion.div>
      </div>
    </div>
  );
}

// ============================================================
// Scroll Hint — Subtle down arrow
// ============================================================
function ScrollHint() {
  return (
    <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[24] pointer-events-none">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.8 }}
      >
        <motion.div
          animate={{ y: [0, 5, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-[1px] h-5 sm:h-6 bg-white/40"
        />
      </motion.div>
    </div>
  );
}

// ============================================================
// VIDEO HERO — Main Export
// Single YouTube video, full viewport, mobile-optimized
// ============================================================
export default function VideoHeroSlider() {
  return (
    <section className="relative w-full h-[100vh] min-h-[500px] sm:min-h-[600px] overflow-hidden bg-black">
      {/* YouTube Background Video */}
      <YouTubeBackground />

      {/* Cinematic Overlays */}
      <CinematicOverlay />

      {/* Title Overlay */}
      <TitleOverlay />

      {/* Scroll Hint */}
      <ScrollHint />
    </section>
  );
}
