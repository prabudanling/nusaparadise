"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Volume2, VolumeX, ChevronDown } from "lucide-react";
import {
  VIDEO_HERO,
  getYouTubeThumbnail,
} from "@/data/video-hero";

// ============================================================
// YouTube IFrame Player API Types
// ============================================================
interface YTPlayerEvent {
  target: YTPlayer;
  data: number;
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (vol: number) => void;
  getVolume: () => number;
  destroy: () => void;
  getPlayerState: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
}

declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string,
        config: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: YTPlayerEvent) => void;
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
    onYouTubeIframeAPIReady: () => void;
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
// YouTube Background Video — Smart Scaling
// Mobile: CONTAIN (full frame visible, no crop)
// Desktop: COVER (cinematic full-bleed)
// ============================================================
function YouTubeBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerCreatedRef = useRef(false);
  const apiLoadAttemptRef = useRef(0);

  const isLoadedRef = useRef(false);
  const isPlayingRef = useRef(false);

  const [iframeStyle, setIframeStyle] = useState<React.CSSProperties>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Sync refs
  useEffect(() => { isLoadedRef.current = isLoaded; }, [isLoaded]);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  // Calculate iframe size — CONTAIN on mobile, COVER on desktop
  useEffect(() => {
    const calc = () => {
      const el = containerRef.current;
      if (!el) return;
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      const mobile = cw < 768;
      setIsMobile(mobile);

      const VW = 16;
      const VH = 9;

      let iw: number, ih: number;

      if (mobile) {
        // ✅ CONTAIN on mobile — full frame visible, NO cropping
        const containScale = Math.min(cw / VW, ch / VH);
        iw = VW * containScale;
        ih = VH * containScale;
      } else {
        // ✅ COVER on desktop — cinematic full-bleed
        const coverScale = Math.max(cw / VW, ch / VH);
        // Quality hint for higher res
        const QUALITY_HINT_PX = 2560;
        const qualityScale = QUALITY_HINT_PX / VW;
        const finalScale = Math.max(coverScale, qualityScale);
        iw = VW * finalScale;
        ih = VH * finalScale;
      }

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

  // Create YouTube Player using IFrame API
  const createPlayer = useCallback(() => {
    if (!playerContainerRef.current || playerCreatedRef.current) return;
    playerCreatedRef.current = true;

    const playerEl = document.createElement("div");
    playerEl.id = "yt-hero-player-" + Date.now();
    playerContainerRef.current.innerHTML = "";
    playerContainerRef.current.appendChild(playerEl);

    const player = new window.YT.Player(playerEl.id, {
      videoId: VIDEO_HERO.videoId,
      playerVars: {
        autoplay: 1,
        mute: 1,
        controls: 0,
        showinfo: 0,
        rel: 0,
        modestbranding: 1,
        iv_load_policy: 3,
        fs: 0,
        disablekb: 1,
        playlist: VIDEO_HERO.videoId,
        loop: 1,
        playsinline: 1,
        origin: window.location.origin,
      },
      events: {
        onReady: (event: YTPlayerEvent) => {
          event.target.mute();
          event.target.playVideo();
          setIsLoaded(true);
        },
        onStateChange: (event: YTPlayerEvent) => {
          const state = event.data;
          if (state === window.YT.PlayerState.PLAYING) {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          } else if (state === window.YT.PlayerState.PAUSED) {
            setIsPlaying(false);
          } else if (state === window.YT.PlayerState.ENDED) {
            event.target.seekTo(0, true);
            event.target.playVideo();
          } else if (
            state === window.YT.PlayerState.UNSTARTED &&
            isLoadedRef.current &&
            !isPlayingRef.current
          ) {
            setAutoplayBlocked(true);
          }
        },
        onError: (event: YTPlayerEvent) => {
          console.warn("YouTube Player Error code:", event.data);
          if (apiLoadAttemptRef.current < 2) {
            apiLoadAttemptRef.current++;
            setTimeout(() => {
              if (playerRef.current) {
                playerRef.current.mute();
                playerRef.current.playVideo();
              }
            }, 2000);
          }
        },
      },
    });

    playerRef.current = player;
  }, []);

  // Load YouTube IFrame API script
  useEffect(() => {
    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousCallback) previousCallback();
      createPlayer();
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }

    return () => {
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch { /* ignore */ }
        playerRef.current = null;
      }
      playerCreatedRef.current = false;
    };
  }, [createPlayer]);

  const handlePlayClick = () => {
    if (playerRef.current) {
      playerRef.current.mute();
      playerRef.current.playVideo();
    }
    setAutoplayBlocked(false);
  };

  const toggleMute = () => {
    if (playerRef.current) {
      if (isMuted) {
        playerRef.current.unMute();
        playerRef.current.setVolume(30);
      } else {
        playerRef.current.mute();
      }
      setIsMuted(!isMuted);
    }
  };

  const thumbnailUrl = getYouTubeThumbnail(VIDEO_HERO.videoId);

  return (
    <div ref={containerRef} className="absolute inset-0">
      {/* Poster thumbnail — shown while video loads */}
      <div
        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
          isLoaded && isPlaying ? "opacity-0" : "opacity-100"
        }`}
        style={{ backgroundImage: `url(${thumbnailUrl})` }}
      />

      {/* YouTube Player Container */}
      <div
        ref={playerContainerRef}
        className="absolute inset-0"
        style={iframeStyle}
      />

      {/* Mobile letterbox bars — elegant gradient fills above/below video */}
      {isMobile && isPlaying && (
        <>
          <div className="absolute top-0 left-0 right-0 z-[5] bg-gradient-to-b from-black via-black/95 to-transparent pointer-events-none"
               style={{ height: "calc((100vh - (100vw * 9 / 16)) / 2)" }} />
          <div className="absolute bottom-0 left-0 right-0 z-[5] bg-gradient-to-t from-black via-black/95 to-transparent pointer-events-none"
               style={{ height: "calc((100vh - (100vw * 9 / 16)) / 2)" }} />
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

      {/* Autoplay blocked overlay */}
      <AnimatePresence>
        {autoplayBlocked && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handlePlayClick}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm cursor-pointer"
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
    <div className={`absolute inset-0 z-[23] pointer-events-none ${
      isMobile ? "flex items-end" : "flex items-end"
    }`}>
      <div className={`w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 ${
        isMobile ? "pb-24 sm:pb-20" : "pb-16 sm:pb-20"
      }`}>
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
              textShadow: "0 2px 20px rgba(0,0,0,0.5), 0 0 40px rgba(37,99,235,0.15)",
            }}
          >
            {VIDEO_HERO.title}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className={`text-white/50 leading-relaxed max-w-lg ${
              isMobile ? "text-[11px] sm:text-xs" : "text-xs sm:text-sm lg:text-base"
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
// Smart: CONTAIN on mobile (full frame), COVER on desktop (cinematic)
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
      {/* YouTube Background Video */}
      <YouTubeBackground />

      {/* Floating Particles — ambient decoration */}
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
