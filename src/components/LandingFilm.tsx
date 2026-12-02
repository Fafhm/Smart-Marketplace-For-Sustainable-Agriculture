"use client";

import { useEffect, useRef, useState } from "react";

const FADE_DURATION_MS = 500;
const FADE_OUT_LEAD_SECONDS = 0.55;

export default function LandingFilm({ scene }: { scene: "fields" | "harvest" }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const togglePlayback = useRef<() => void>(() => {});
  const [hasPlayed, setHasPlayed] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    const video: HTMLVideoElement = element;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const source = `/greenmarket/${scene}.mp4`;
    let frame = 0;
    let fadingOut = false;
    let inView = false;
    let pausedByUser = false;

    function fade(target: number) {
      cancelAnimationFrame(frame);
      const initial = Number(video.style.opacity || 0);
      const start = performance.now();

      function paint(now: number) {
        const progress = Math.min((now - start) / FADE_DURATION_MS, 1);
        video.style.opacity = String(initial + (target - initial) * progress);
        if (progress < 1) frame = requestAnimationFrame(paint);
      }

      frame = requestAnimationFrame(paint);
    }

    function showPoster() {
      cancelAnimationFrame(frame);
      video.style.opacity = "0";
    }

    function syncPlayback() {
      if (motion.matches) {
        video.pause();
        showPoster();
        fadingOut = false;
        if (video.hasAttribute("src")) {
          video.removeAttribute("src");
          video.load();
        }
        return;
      }

      if (pausedByUser || !inView || document.hidden) {
        video.pause();
        cancelAnimationFrame(frame);
        return;
      }

      if (!video.hasAttribute("src")) video.src = source;
      void video.play().catch(showPoster);
    }

    togglePlayback.current = () => {
      pausedByUser = !pausedByUser;
      setPaused(pausedByUser);
      syncPlayback();
    };

    function onPlaying() {
      setHasPlayed(true);
      fade(fadingOut ? 0 : 1);
    }

    function onTimeUpdate() {
      if (video.paused || fadingOut) return;
      if (video.duration - video.currentTime <= FADE_OUT_LEAD_SECONDS) {
        fadingOut = true;
        fade(0);
      }
    }

    function onEnded() {
      showPoster();
      video.currentTime = 0;
      fadingOut = false;
      syncPlayback();
    }

    function onError() {
      showPoster();
      setHasPlayed(false);
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(video);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onError);
    document.addEventListener("visibilitychange", syncPlayback);
    motion.addEventListener("change", syncPlayback);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      video.pause();
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("error", onError);
      document.removeEventListener("visibilitychange", syncPlayback);
      motion.removeEventListener("change", syncPlayback);
    };
  }, [scene]);

  return (
    <>
      <div
        className="landing-film"
        style={{ backgroundImage: `url(/greenmarket/${scene}.webp)` }}
        aria-hidden="true"
      >
        <video ref={videoRef} muted playsInline preload="none" tabIndex={-1} />
      </div>
      {hasPlayed && (
        <button
          className="landing-film-toggle landing-glass"
          type="button"
          onClick={() => togglePlayback.current()}
        >
          {paused ? "Play background" : "Pause background"}
        </button>
      )}
    </>
  );
}
