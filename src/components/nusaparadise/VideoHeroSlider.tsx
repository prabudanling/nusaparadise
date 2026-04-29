"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Volume2, VolumeX, ChevronDown } from "lucide-react";
import { YouTubeEmbed } from "@next/third-parties/google";
import {
  VIDEO_HERO,
  getYouTubeThumbnail,
} from "@/data/video-hero";

// ============================================================
// YouTube Player API Types (for post-activation control)
// ============================================================
interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (vol: number) => void;
  getPlayerState: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
}

declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string | HTMLElement,
        config: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: Record<string, (event: { target: YTPlayer; data: number }) => void>;
        }
      ) => YTPlayer;
      PlayerState: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
        BUFFERING: number;
        CUED: number;
        UNSTARTED: number;
      };
    };
  }
}

// ============================================================
// Floating Particles — Elegant ambient decoration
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
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.1, 0.3, 0.1],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// ============================================================
// YouTube Background Video — Using @next/third-parties/google
// YouTubeEmbed component with programmatic auto-activation
//
// Strategy:
//   Mobile  → CONTAIN (full frame visible, no crop)
//   Desktop → COVER (cinematic full-bleed)
//   Auto-activates lite-youtube after mount for autoplay
// ============================================================
function YouTubeBackground() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isActivated, setIsActivated] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const ytPlayerRef = useRef<YTPlayer | null>(null);

  // Responsive detection
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Auto-activate the lite-youtube element after scripts load
  useEffect(() => {
    let cancelled = false;

    const tryActivate = () => {
      if (cancelled) return;

      const liteEl = wrapperRef.current?.querySelector("lite-youtube") as HTMLElement & {
        activate?: () => void;
        neutraliseFrame?: () => void;
      } | null;

      if (liteEl && typeof liteEl.activate === "function") {
        // Auto-activate: triggers iframe creation + autoplay (muted)
        liteEl.activate();
        setIsActivated(true);
        return true;
      }
      return false;
    };

    // Try immediately (in case script already loaded)
    if (tryActivate()) return;

    // Wait for lite-youtube custom element to be defined
    const checkInterval = setInterval(() => {
      if (tryActivate()) {
        clearInterval(checkInterval);
      }
    }, 300);

    // Also listen for customElements.whenDefined
    if (typeof customElements !== "undefined") {
      customElements.whenDefined("lite-youtube").then(() => {
        if (!cancelled) tryActivate();
      });
    }

    // Timeout: stop trying after 15 seconds
    setTimeout(() => {
      clearInterval(checkInterval);
    }, 15000);

    return () => {
      cancelled = true;
      clearInterval(checkInterval);
    };
  }, []);

  // After activation, monitor playback via YouTube IFrame API
  useEffect(() => {
    if (!isActivated) return;

    const tryConnectPlayer = () => {
      const iframe = wrapperRef.current?.querySelector("iframe");
      if (!iframe) return false;

      // If YT API is available, create a player instance for control
      if (window.YT && window.YT.Player) {
        try {
          // The lite-youtube already created the iframe, just attach to it
          const player = new window.YT.Player(iframe, {
            events: {
              onStateChange: (event: { target: YTPlayer; data: number }) => {
                if (event.data === window.YT.PlayerState.PLAYING) {
                  setIsPlaying(true);
                } else if (event.data === window.YT.PlayerState.PAUSED) {
                  setIsPlaying(false);
                } else if (event.data === window.YT.PlayerState.ENDED) {
                  // Loop: restart
                  event.target.seekTo(0, true);
                  event.target.playVideo();
                }
              },
            },
          });
          ytPlayerRef.current = player;
          return true;
        } catch {
          return false;
        }
      }
      // If no YT API yet, just mark as playing optimistically
      setIsPlaying(true);
      return true;
    };

    const connectInterval = setInterval(() => {
      if (tryConnectPlayer()) {
        clearInterval(connectInterval);
      }
    }, 500);

    setTimeout(() => clearInterval(connectInterval), 10000);

    return () => clearInterval(connectInterval);
  }, [isActivated]);

  // Toggle mute/unmute
  const toggleMute = () => {
    if (ytPlayerRef.current) {
      try {
        if (isMuted) {
          ytPlayerRef.current.unMute();
          ytPlayerRef.current.setVolume(30);
        } else {
          ytPlayerRef.current.mute();
        }
      } catch {
        // Player not ready yet
      }
    }
    setIsMuted(!isMuted);
  };

  // Manual play button click (fallback)
  const handlePlayClick = () => {
    const liteEl = wrapperRef.current?.querySelector("lite-youtube") as HTMLElement & {
      activate?: () => void;
    } | null;
    if (liteEl && typeof liteEl.activate === "function") {
      liteEl.activate();
      setIsActivated(true);
    }
    if (ytPlayerRef.current) {
      try {
        ytPlayerRef.current.mute();
        ytPlayerRef.current.playVideo();
      } catch {
        // ignore
      }
    }
  };

  const thumbnailUrl = getYouTubeThumbnail(VIDEO_HERO.videoId);

  // Build YouTube params string (URL query format)
  const ytParams = [
    "mute=1",
    "loop=1",
    `playlist=${VIDEO_HERO.videoId}`,
    "controls=0",
    "modestbranding=1",
    "rel=0",
    "iv_load_policy=3",
    "showinfo=0",
  ].join("&");

  return (
    <div ref={wrapperRef} className="absolute inset-0 overflow-hidden">
      {/* Poster thumbnail — shown while video loads */}
      <div
        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 z-[2] ${
          isPlaying ? "opacity-0" : "opacity-100"
        }`}
        style={{ backgroundImage: `url(${thumbnailUrl})` }}
      />

      {/* YouTubeEmbed wrapper — responsive positioning */}
      <div
        className={`absolute z-[1] ${
          isMobile
            ? "inset-x-0 top-1/2 -translate-y-1/2" // Mobile: contain, centered
            : "inset-0" // Desktop: cover, full viewport
        }`}
        style={
          isMobile
            ? {
                // Mobile CONTAIN: width = 100%, height = auto (16:9)
                width: "100%",
                aspectRatio: "16 / 9",
              }
            : {
                // Desktop COVER: scale up to fill viewport
                width: "100vw",
                height: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }
        }
      >
        {/* Desktop: scale container to cover (like object-cover) */}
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
                  width: 177.78vh !important; /* 100vh * 16/9 */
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

        {/* Mobile: scale container for contain */}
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

      {/* Mobile letterbox bars — elegant gradient fills above/below video */}
      {isMobile && isPlaying && (
        <>
          <div
            className="absolute top-0 left-0 right-0 z-[5] bg-gradient-to-b from-black via-black/95 to-transparent pointer-events-none"
          />
          <div
            className="absolute bottom-0 left-0 right-0 z-[5] bg-gradient-to-t from-black via-black/95 to-transparent pointer-events-none"
          />
        </>
      )}

      {/* Cinematic animated border glow — mobile only */}
      {isMobile && isPlaying && (
        <div className="absolute inset-0 z-[6] pointer-events-none">
          <div
            className="absolute left-0 top-0 bottom-0 w-[2px] animate-pulse"
            style={{
              background: "linear-gradient(to bottom, transparent, rgba(37,99,235,0.6), transparent)",
            }}
          />
          <div
            className="absolute right-0 top-0 bottom-0 w-[2px] animate-pulse"
            style={{
              background: "linear-gradient(to bottom, transparent, rgba(37,99,235,0.6), transparent)",
              animationDelay: "1s",
            }}
          />
        </div>
      )}

      {/* Manual play overlay — shown if auto-activation hasn't happened yet */}
      <AnimatePresence>
        {!isActivated && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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

      {/* Sound toggle button */}
      {isActivated && (
        <button
          onClick={toggleMute}
          className="absolute top-4 right-4 z-[25] w-9 h-9 rounded-full bg-black/30 backdrop-blur-sm border border-white/10 flex items-center justify-center transition-all duration-300 hover:bg-black/50 hover:border-white/20 cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="size-4 text-white/70" />
          ) : (
            <Volume2 className="size-4 text-white/70" />
          )}
        </button>
      )}
    </div>
  );
}

// ============================================================
// Cinematic Overlays — Smart for mobile vs desktop
// ============================================================
function CinematicOverlay({ isMobile }: { isMobile: boolean }) {
  return (
    <div className="absolute inset-0 z-20 pointer-events-none">
      {isMobile ? (
        <>
          {/* Mobile: lighter overlays so video frame stays visible */}
          <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-black/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
        </>
      ) : (
        <>
          {/* Desktop: cinematic vignette + gradients */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 50%, rgba(0,0,0,0.4) 100%)",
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
// Title Overlay — Adaptive for mobile vs desktop
// ============================================================
function TitleOverlay({ isMobile }: { isMobile: boolean }) {
  return (
    <div className="absolute inset-0 z-[23] pointer-events-none flex items-end">
      <div
        className={`w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 ${
          isMobile ? "pb-24 sm:pb-20" : "pb-16 sm:pb-20"
        }`}
      >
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
              isMobile
                ? "text-xl sm:text-2xl"
                : "text-2xl sm:text-3xl lg:text-4xl xl:text-5xl"
            }`}
            style={{
              textShadow:
                "0 2px 20px rgba(0,0,0,0.5), 0 0 40px rgba(37,99,235,0.15)",
            }}
          >
            {VIDEO_HERO.title}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className={`text-white/50 leading-relaxed max-w-lg ${
              isMobile
                ? "text-[11px] sm:text-xs"
                : "text-xs sm:text-sm lg:text-base"
            }`}
          >
            {VIDEO_HERO.subtitle}
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}

// ============================================================
// Scroll Hint — Animated chevron
// ============================================================
function ScrollHint() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2.5, duration: 0.8 }}
      className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[24] pointer-events-none flex flex-col items-center gap-1"
    >
      <span className="text-[9px] text-white/30 tracking-widest uppercase font-medium">
        Scroll
      </span>
      <motion.div
        animate={{ y: [0, 4, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChevronDown className="size-4 text-white/30" />
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// VIDEO HERO — Main Export
// Using @next/third-parties/google YouTubeEmbed
// Mobile: CONTAIN (full frame), Desktop: COVER (cinematic)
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
      {/* YouTube Background Video — @next/third-parties/google */}
      <YouTubeBackground />

      {/* Floating Particles */}
      <FloatingParticles />

      {/* Cinematic Overlays */}
      <CinematicOverlay isMobile={isMobile} />

      {/* Title Overlay */}
      <TitleOverlay isMobile={isMobile} />

      {/* Scroll Hint */}
      <ScrollHint />
    </section>
  );
}
