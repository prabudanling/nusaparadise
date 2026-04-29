"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, ChevronDown } from "lucide-react";
import { YouTubeEmbed } from "@next/third-parties/google";
import {
  VIDEO_HERO,
  getYouTubeThumbnail,
} from "@/data/video-hero";

// ============================================================
// Floating Particles
// ============================================================
function FloatingParticles() {
  const particles = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    size: 2 + (i % 3),
    x: 10 + (i * 15) % 80,
    y: 20 + (i * 17) % 60,
    delay: i * 0.8,
    duration: 8 + (i % 3) * 2,
  }));

  return (
    <div className="absolute inset-0 z-[22] pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white/10"
          style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%` }}
          animate={{ y: [0, -30, 0], opacity: [0.1, 0.3, 0.1], scale: [1, 1.3, 1] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

// ============================================================
// YouTube Background Video
// Uses @next/third-parties/google YouTubeEmbed
// Simple: just auto-activate lite-youtube, nothing else
// ============================================================
function YouTubeBackground() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const activatedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Responsive
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Auto-activate lite-youtube after mount — this triggers iframe + autoplay
  useEffect(() => {
    let attempts = 0;

    const tryActivate = (): boolean => {
      if (activatedRef.current) return true;

      const liteEl = wrapperRef.current?.querySelector("lite-youtube") as
        | (HTMLElement & { activate?: () => void })
        | null;

      if (liteEl && typeof liteEl.activate === "function") {
        liteEl.activate();
        activatedRef.current = true;
        setIsPlaying(true);
        return true;
      }
      return false;
    };

    // Try immediately
    if (tryActivate()) return;

    // Poll every 300ms for up to ~6 seconds (20 attempts)
    const interval = setInterval(() => {
      attempts++;
      if (tryActivate() || attempts >= 20) {
        clearInterval(interval);
      }
    }, 300);

    // Also use customElements.whenDefined for instant activation
    if (typeof customElements !== "undefined") {
      customElements.whenDefined("lite-youtube").then(() => {
        tryActivate();
      });
    }

    return () => clearInterval(interval);
  }, []);

  // Manual play fallback
  const handlePlayClick = () => {
    const liteEl = wrapperRef.current?.querySelector("lite-youtube") as
      | (HTMLElement & { activate?: () => void })
      | null;
    if (liteEl && typeof liteEl.activate === "function") {
      liteEl.activate();
      activatedRef.current = true;
      setIsPlaying(true);
    }
  };

  const thumbnailUrl = getYouTubeThumbnail(VIDEO_HERO.videoId);

  // YouTube params — autoplay always forced by lite-youtube, playsinline always forced
  const ytParams = [
    "mute=1",
    "loop=1",
    `playlist=${VIDEO_HERO.videoId}`,
    "controls=0",
    "modestbranding=1",
    "rel=0",
    "iv_load_policy=3",
  ].join("&");

  return (
    <div ref={wrapperRef} className="absolute inset-0 overflow-hidden">
      {/* Poster thumbnail */}
      <div
        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 z-[2] ${
          isPlaying ? "opacity-0" : "opacity-100"
        }`}
        style={{ backgroundImage: `url(${thumbnailUrl})` }}
      />

      {/* YouTubeEmbed wrapper */}
      <div
        className={`absolute z-[1] ${
          isMobile ? "inset-x-0 top-1/2 -translate-y-1/2" : "inset-0"
        }`}
        style={
          isMobile
            ? { width: "100%", aspectRatio: "16 / 9" }
            : { width: "100vw", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }
        }
      >
        {/* Desktop: cover scaling */}
        {!isMobile && (
          <style
            dangerouslySetInnerHTML={{
              __html: `
                [data-ntpc="YouTubeEmbed"] {
                  width: 100vw !important;
                  height: 100vh !important;
                  overflow: hidden !important;
                }
                [data-ntpc="YouTubeEmbed"] lite-youtube {
                  position: absolute !important;
                  top: 50% !important;
                  left: 50% !important;
                  width: 177.78vh !important;
                  height: 100vh !important;
                  transform: translate(-50%, -50%) !important;
                  padding-bottom: 0 !important;
                  background-size: cover !important;
                }
                [data-ntpc="YouTubeEmbed"] lite-youtube .lyt-playbtn {
                  display: none !important;
                }
                [data-ntpc="YouTubeEmbed"] lite-youtube iframe {
                  position: absolute !important;
                  top: 0 !important;
                  left: 0 !important;
                  width: 100% !important;
                  height: 100% !important;
                }
              `,
            }}
          />
        )}

        {/* Mobile: contain scaling */}
        {isMobile && (
          <style
            dangerouslySetInnerHTML={{
              __html: `
                [data-ntpc="YouTubeEmbed"] {
                  width: 100% !important;
                  height: auto !important;
                  overflow: hidden !important;
                }
                [data-ntpc="YouTubeEmbed"] lite-youtube {
                  position: relative !important;
                  width: 100% !important;
                  height: 100% !important;
                  padding-bottom: 0 !important;
                  background-size: cover !important;
                }
                [data-ntpc="YouTubeEmbed"] lite-youtube .lyt-playbtn {
                  display: none !important;
                }
                [data-ntpc="YouTubeEmbed"] lite-youtube iframe {
                  position: absolute !important;
                  top: 0 !important;
                  left: 0 !important;
                  width: 100% !important;
                  height: 100% !important;
                }
              `,
            }}
          />
        )}

        <YouTubeEmbed
          videoid={VIDEO_HERO.videoId}
          params={ytParams}
          playlabel="Play NusaParadise Video"
          style="background-color: transparent;"
        />
      </div>

      {/* Mobile letterbox bars */}
      {isMobile && isPlaying && (
        <>
          <div className="absolute top-0 left-0 right-0 z-[5] bg-gradient-to-b from-black via-black/95 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 z-[5] bg-gradient-to-t from-black via-black/95 to-transparent pointer-events-none" />
        </>
      )}

      {/* Mobile border glow */}
      {isMobile && isPlaying && (
        <div className="absolute inset-0 z-[6] pointer-events-none">
          <div
            className="absolute left-0 top-0 bottom-0 w-[2px] animate-pulse"
            style={{ background: "linear-gradient(to bottom, transparent, rgba(37,99,235,0.6), transparent)" }}
          />
          <div
            className="absolute right-0 top-0 bottom-0 w-[2px] animate-pulse"
            style={{ background: "linear-gradient(to bottom, transparent, rgba(37,99,235,0.6), transparent)", animationDelay: "1s" }}
          />
        </div>
      )}

      {/* Play button — only if not yet activated */}
      <AnimatePresence>
        {!isPlaying && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            onClick={handlePlayClick}
            className="absolute inset-0 z-[10] flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm cursor-pointer"
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-blue-500/30 to-blue-700/30 backdrop-blur-md border border-white/20 flex items-center justify-center mb-5 shadow-2xl shadow-blue-500/20"
            >
              <Play className="size-8 sm:size-10 text-white ml-1" fill="white" />
            </motion.div>
            <span className="text-sm font-semibold text-white/80 tracking-wide">
              Tap untuk putar video
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================
// Cinematic Overlays
// ============================================================
function CinematicOverlay({ isMobile }: { isMobile: boolean }) {
  return (
    <div className="absolute inset-0 z-20 pointer-events-none">
      {isMobile ? (
        <>
          <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-black/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
        </>
      ) : (
        <>
          <div
            className="absolute inset-0"
            style={{
              background: "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 50%, rgba(0,0,0,0.4) 100%)",
            }}
          />
          <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-black/50 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
        </>
      )}
    </div>
  );
}

// ============================================================
// Title Overlay
// ============================================================
function TitleOverlay({ isMobile }: { isMobile: boolean }) {
  return (
    <div className="absolute inset-0 z-[23] pointer-events-none flex items-end">
      <div className={`w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 ${isMobile ? "pb-24 sm:pb-20" : "pb-16 sm:pb-20"}`}>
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600/20 backdrop-blur-md border border-blue-400/20 text-[10px] sm:text-[11px] font-medium text-blue-300 mb-3"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              {VIDEO_HERO.locationBadge}
            </motion.span>
          )}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className={`font-bold text-white leading-tight mb-2 sm:mb-3 ${
              isMobile ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl lg:text-4xl xl:text-5xl"
            }`}
            style={{ textShadow: "0 2px 20px rgba(0,0,0,0.5), 0 0 40px rgba(37,99,235,0.15)" }}
          >
            {VIDEO_HERO.title}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className={`text-white/50 leading-relaxed max-w-lg ${isMobile ? "text-[11px] sm:text-xs" : "text-xs sm:text-sm lg:text-base"}`}
          >
            {VIDEO_HERO.subtitle}
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}

// ============================================================
// Scroll Hint
// ============================================================
function ScrollHint() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2.5, duration: 0.8 }}
      className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[24] pointer-events-none flex flex-col items-center gap-1"
    >
      <span className="text-[9px] text-white/30 tracking-widest uppercase font-medium">Scroll</span>
      <motion.div animate={{ y: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}>
        <ChevronDown className="size-4 text-white/30" />
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// VIDEO HERO — Main Export
// ============================================================
export default function VideoHeroSlider() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <section
      id="hero-video"
      className="relative w-full overflow-hidden bg-black"
      style={{ height: "100vh", minHeight: isMobile ? "100dvh" : "600px" }}
    >
      <YouTubeBackground />
      <FloatingParticles />
      <CinematicOverlay isMobile={isMobile} />
      <TitleOverlay isMobile={isMobile} />
      <ScrollHint />
    </section>
  );
}
