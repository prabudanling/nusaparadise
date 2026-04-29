"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Volume2, VolumeX, ChevronDown } from "lucide-react";
import { YouTubeEmbed } from "@next/third-parties/google";
import {
  VIDEO_HERO,
  getYouTubeThumbnail,
} from "@/data/video-hero";

// ============================================================
// YouTube Player API Types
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
  getCurrentTime: () => number;
}

interface YTPlayerEvent {
  target: YTPlayer;
  data: number;
}

declare global {
  interface Window {
    YT: {
      Player: new (
        elementOrId: string | HTMLElement,
        config: {
          videoId?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: YTPlayerEvent) => void;
            onError?: (event: YTPlayerEvent) => void;
          };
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
    onYouTubeIframeAPIReady: (() => void) | undefined;
  }
}

// YT PlayerState constants (in case API hasn't loaded yet)
const YT_PLAYING = 1;
const YT_PAUSED = 2;
const YT_ENDED = 0;
const YT_BUFFERING = 3;
const YT_UNSTARTED = -1;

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
// Load YouTube IFrame API — returns a promise that resolves
// when window.YT.Player is available
// ============================================================
let ytApiPromise: Promise<void> | null = null;

function loadYTApi(): Promise<void> {
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    // Already loaded?
    if (window.YT?.Player) {
      resolve();
      return;
    }

    // Save existing callback
    const prevCb = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (prevCb) prevCb();
      resolve();
    };

    // Inject script if not present
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    }
  });

  return ytApiPromise;
}

// ============================================================
// YouTube Background Video
//
// Uses @next/third-parties/google YouTubeEmbed for Web Vitals
// + YouTube IFrame Player API for reliable autoplay control
//
// Strategy:
//   1. YouTubeEmbed renders <lite-youtube> (fast LCP)
//   2. On mount → auto-activate lite-youtube
//   3. After iframe appears → load YT API & attach YT.Player
//   4. YT.Player gives full control: play/pause/mute/loop/seek
//   5. Heartbeat + visibility change → auto-restart if paused
//   6. Mobile: CONTAIN (full frame), Desktop: COVER (cinematic)
// ============================================================
function YouTubeBackground() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const activatedRef = useRef(false);
  const playerAttachedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showPlayBtn, setShowPlayBtn] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // ---- Responsive ----
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // ---- Step 1: Auto-activate lite-youtube after mount ----
  useEffect(() => {
    let cancelled = false;
    let attempts = 0;

    const tryActivate = (): boolean => {
      if (cancelled || activatedRef.current) return true;

      const liteEl = wrapperRef.current?.querySelector("lite-youtube") as
        | (HTMLElement & { activate?: () => void })
        | null;

      if (liteEl && typeof liteEl.activate === "function") {
        liteEl.activate();
        activatedRef.current = true;
        return true;
      }
      return false;
    };

    // Try immediately
    if (tryActivate()) {
      // activated right away
    } else {
      // Poll every 200ms up to 20 attempts (4 seconds)
      const interval = setInterval(() => {
        attempts++;
        if (tryActivate() || attempts >= 20) {
          clearInterval(interval);
        }
      }, 200);

      // Also use customElements.whenDefined
      if (typeof customElements !== "undefined") {
        customElements.whenDefined("lite-youtube").then(() => {
          if (!cancelled) tryActivate();
        });
      }

      return () => {
        cancelled = true;
        clearInterval(interval);
      };
    }
  }, []);

  // ---- Step 2: After activation, wait for iframe, attach YT.Player ----
  useEffect(() => {
    let cancelled = false;

    const tryAttachPlayer = async () => {
      if (cancelled || playerAttachedRef.current) return;

      // Wait for iframe to appear
      const iframe = wrapperRef.current?.querySelector("iframe");
      if (!iframe) return;

      // Load YT IFrame API
      try {
        await loadYTApi();
      } catch {
        return;
      }

      if (cancelled || playerAttachedRef.current) return;

      // Attach YT.Player to the EXISTING iframe (not creating a new one)
      try {
        const player = new window.YT.Player(iframe, {
          events: {
            onReady: (event: { target: YTPlayer }) => {
              // Force mute + play on ready
              event.target.mute();
              event.target.playVideo();
              playerRef.current = event.target;
              playerAttachedRef.current = true;
              setIsPlaying(true);
              setShowPlayBtn(false);
            },
            onStateChange: (event: YTPlayerEvent) => {
              const state = event.data;

              if (state === YT_PLAYING) {
                setIsPlaying(true);
                setShowPlayBtn(false);
              } else if (state === YT_PAUSED) {
                // Auto-restart: video paused unexpectedly → play again
                setIsPlaying(false);
                setTimeout(() => {
                  if (playerRef.current && !cancelled) {
                    try {
                      playerRef.current.playVideo();
                    } catch {
                      // ignore
                    }
                  }
                }, 500);
              } else if (state === YT_ENDED) {
                // Loop: seek to start and play
                setIsPlaying(false);
                setTimeout(() => {
                  if (playerRef.current && !cancelled) {
                    try {
                      playerRef.current.seekTo(0, true);
                      playerRef.current.playVideo();
                    } catch {
                      // ignore
                    }
                  }
                }, 200);
              } else if (state === YT_BUFFERING) {
                // Buffering is fine, just note it
              }
            },
            onError: (event: YTPlayerEvent) => {
              console.warn("YT Player error:", event.data);
              // Retry play after error
              setTimeout(() => {
                if (playerRef.current && !cancelled) {
                  try {
                    playerRef.current.mute();
                    playerRef.current.playVideo();
                  } catch {
                    // ignore
                  }
                }
              }, 3000);
            },
          },
        });

        // Store ref as backup (onReady will set it properly)
        if (!playerRef.current) {
          playerRef.current = player;
        }
      } catch (err) {
        console.warn("Failed to attach YT Player:", err);
      }
    };

    // Poll for iframe after activation
    const pollInterval = setInterval(() => {
      if (cancelled || playerAttachedRef.current) {
        clearInterval(pollInterval);
        return;
      }
      tryAttachPlayer();
    }, 500);

    // Stop polling after 20 seconds
    setTimeout(() => clearInterval(pollInterval), 20000);

    return () => {
      cancelled = true;
      clearInterval(pollInterval);
    };
  }, []);

  // ---- Step 3: Heartbeat — ensure video keeps playing ----
  useEffect(() => {
    heartbeatRef.current = setInterval(() => {
      if (!playerRef.current) return;
      try {
        const state = playerRef.current.getPlayerState();
        // If not playing and not buffering, restart
        if (state !== YT_PLAYING && state !== YT_BUFFERING) {
          playerRef.current.mute();
          playerRef.current.playVideo();
        }
      } catch {
        // player not ready
      }
    }, 5000); // Check every 5 seconds

    return () => {
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
    };
  }, []);

  // ---- Step 4: Visibility change — re-play when tab becomes visible ----
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && playerRef.current) {
        try {
          const state = playerRef.current.getPlayerState();
          if (state !== YT_PLAYING && state !== YT_BUFFERING) {
            playerRef.current.mute();
            playerRef.current.playVideo();
          }
        } catch {
          // ignore
        }
      }
    };

    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // ---- Controls ----
  const toggleMute = () => {
    if (playerRef.current) {
      try {
        if (isMuted) {
          playerRef.current.unMute();
          playerRef.current.setVolume(30);
        } else {
          playerRef.current.mute();
        }
      } catch {
        // ignore
      }
    }
    setIsMuted(!isMuted);
  };

  const handlePlayClick = () => {
    // Try activating lite-youtube first
    const liteEl = wrapperRef.current?.querySelector("lite-youtube") as
      | (HTMLElement & { activate?: () => void })
      | null;
    if (liteEl && typeof liteEl.activate === "function" && !activatedRef.current) {
      liteEl.activate();
      activatedRef.current = true;
    }
    // Then try YT Player
    if (playerRef.current) {
      try {
        playerRef.current.mute();
        playerRef.current.playVideo();
      } catch {
        // ignore
      }
    }
    setShowPlayBtn(false);
  };

  const thumbnailUrl = getYouTubeThumbnail(VIDEO_HERO.videoId);

  // YouTube params for YouTubeEmbed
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

      {/* Cinematic animated border glow — mobile only */}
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

      {/* Play button overlay — shown until video starts playing */}
      <AnimatePresence>
        {showPlayBtn && (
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

      {/* Sound toggle */}
      {!showPlayBtn && (
        <button
          onClick={toggleMute}
          className="absolute top-4 right-4 z-[25] w-9 h-9 rounded-full bg-black/30 backdrop-blur-sm border border-white/10 flex items-center justify-center transition-all duration-300 hover:bg-black/50 hover:border-white/20 cursor-pointer"
        >
          {isMuted ? <VolumeX className="size-4 text-white/70" /> : <Volume2 className="size-4 text-white/70" />}
        </button>
      )}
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
