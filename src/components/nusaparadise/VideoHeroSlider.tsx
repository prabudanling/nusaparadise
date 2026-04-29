"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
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
// YouTube Background Video — Full Bleed, Mobile-Perfect
// Uses YouTube IFrame Player API for reliable autoplay control
// ============================================================
function YouTubeBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerCreatedRef = useRef(false);
  const apiLoadAttemptRef = useRef(0);

  // Use refs for state values that are read inside callbacks
  // to avoid re-creating the player when state changes
  const isLoadedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const autoplayBlockedRef = useRef(false);

  const [iframeStyle, setIframeStyle] = useState<React.CSSProperties>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  // Sync refs with state
  useEffect(() => { isLoadedRef.current = isLoaded; }, [isLoaded]);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
  useEffect(() => { autoplayBlockedRef.current = autoplayBlocked; }, [autoplayBlocked]);

  // Calculate iframe size to cover viewport (object-cover behavior)
  useEffect(() => {
    const calc = () => {
      const el = containerRef.current;
      if (!el) return;
      const cw = el.clientWidth;
      const ch = el.clientHeight;

      // 16:9 aspect ratio
      const VW = 16;
      const VH = 9;

      // Cover scale: ensure no black bars
      const coverScale = Math.max(cw / VW, ch / VH);

      // Quality hint: larger iframe = YouTube serves higher res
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
          // Force mute + play when ready — this is the key to reliable autoplay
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
            // Loop: restart video
            event.target.seekTo(0, true);
            event.target.playVideo();
          } else if (
            state === window.YT.PlayerState.UNSTARTED &&
            isLoadedRef.current &&
            !isPlayingRef.current
          ) {
            // Autoplay might be blocked by browser
            setAutoplayBlocked(true);
          }
        },
        onError: (event: YTPlayerEvent) => {
          console.warn("YouTube Player Error code:", event.data);
          // Retry once on error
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
    // Check if API is already loaded
    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    // Set up callback for when API loads
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousCallback) previousCallback();
      createPlayer();
    };

    // Load the script if not already present
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
      playerCreatedRef.current = false;
    };
  }, [createPlayer]);

  // Handle user clicking play (for autoplay-blocked browsers)
  const handlePlayClick = () => {
    if (playerRef.current) {
      playerRef.current.mute();
      playerRef.current.playVideo();
    }
    setAutoplayBlocked(false);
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

      {/* YouTube Player Container — sized by JS to cover viewport */}
      <div
        ref={playerContainerRef}
        className="absolute inset-0"
        style={iframeStyle}
      />

      {/* Autoplay blocked overlay — play button */}
      {autoplayBlocked && (
        <button
          onClick={handlePlayClick}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/30 backdrop-blur-sm transition-all duration-300 active:scale-95 cursor-pointer"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center mb-4 shadow-2xl">
            <Play className="size-7 sm:size-8 text-white ml-1" fill="white" />
          </div>
          <span className="text-sm font-semibold text-white/80">
            Tap untuk putar video
          </span>
        </button>
      )}
    </div>
  );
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
// Uses YouTube IFrame Player API for reliable autoplay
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
