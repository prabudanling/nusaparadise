"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Play, ChevronDown } from "lucide-react";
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
// YouTube Background Video — Simple & Reliable
// Direct iframe with youtube-nocookie.com for privacy
// Mobile: CONTAIN (full frame), Desktop: COVER (cinematic)
// ============================================================
function YouTubeBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [iframeStyle, setIframeStyle] = useState<React.CSSProperties>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Calculate iframe size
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

      if (mobile) {
        // CONTAIN: full frame visible, no crop
        const scale = Math.min(cw / VW, ch / VH);
        const iw = VW * scale;
        const ih = VH * scale;
        setIframeStyle({
          width: `${iw}px`,
          height: `${ih}px`,
          position: "absolute",
          left: `${(cw - iw) / 2}px`,
          top: `${(ch - ih) / 2}px`,
          border: "none",
        });
      } else {
        // COVER: cinematic full-bleed, no black bars
        const coverScale = Math.max(cw / VW, ch / VH);
        // Quality hint for higher resolution
        const qualityScale = 2560 / VW;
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
        });
      }
    };

    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  // Build embed URL — autoplay, muted, loop, no controls
  const embedUrl = `https://www.youtube-nocookie.com/embed/${VIDEO_HERO.videoId}?${new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    showinfo: "0",
    rel: "0",
    modestbranding: "1",
    iv_load_policy: "3",
    fs: "0",
    disablekb: "1",
    playlist: VIDEO_HERO.videoId,
    loop: "1",
    playsinline: "1",
  }).toString()}`;

  const thumbnailUrl = getYouTubeThumbnail(VIDEO_HERO.videoId);

  return (
    <div ref={containerRef} className="absolute inset-0">
      {/* Poster thumbnail */}
      <div
        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
          isLoaded ? "opacity-0" : "opacity-100"
        }`}
        style={{ backgroundImage: `url(${thumbnailUrl})` }}
      />

      {/* YouTube iframe */}
      <iframe
        src={embedUrl}
        title="NusaParadise Video"
        style={iframeStyle}
        className={`transition-opacity duration-1000 ${isLoaded ? "opacity-100" : "opacity-0"}`}
        allow="autoplay; encrypted-media"
        allowFullScreen
        playsInline
        onLoad={() => setIsLoaded(true)}
      />

      {/* Mobile letterbox bars */}
      {isMobile && isLoaded && (
        <>
          <div className="absolute top-0 left-0 right-0 z-[5] bg-gradient-to-b from-black via-black/95 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 z-[5] bg-gradient-to-t from-black via-black/95 to-transparent pointer-events-none" />
        </>
      )}

      {/* Mobile border glow */}
      {isMobile && isLoaded && (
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
