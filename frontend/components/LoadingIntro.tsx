"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const STORAGE_KEY = "ks_intro_seen";
const REVEAL_EVENT = "ks-intro-reveal";
const NAME_CHARS = "KOHINOOR SINGH".split("");
const CURVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EXIT_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

export default function LoadingIntro() {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;

  const [phase, setPhase] = useState<"idle" | "playing" | "exiting" | "done">(
    "idle"
  );
  const [progress, setProgress] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (isAdminRoute) {
      document.documentElement.classList.remove("intro-pending");
      setPhase("done");
      return;
    }

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const hasPendingClass =
      document.documentElement.classList.contains("intro-pending");

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (reducedMotion || (!hasPendingClass && alreadySeen)) {
      document.documentElement.classList.remove("intro-pending");
      setPhase("done");
      return;
    }

    if (startedRef.current) return;
    startedRef.current = true;

    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors in restricted environments
    }

    document.documentElement.classList.add("intro-pending");
    setPhase("playing");

    // Progress counter: 0 -> 100 from 1.1s to 1.9s (800ms) using requestAnimationFrame
    let rafId = 0;
    const counterStartOffset = 1100;
    const counterDuration = 800;
    const mountTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - mountTime - counterStartOffset;
      if (elapsed <= 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const ratio = Math.min(elapsed / counterDuration, 1);
      // Slight ease-out curve synced with bar fill
      const eased = 1 - Math.pow(1 - ratio, 2);
      setProgress(Math.round(eased * 100));
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    // 2.2s: Curtain slides up with curved bottom edge & hero fades up simultaneously
    const exitTimer = window.setTimeout(() => {
      setProgress(100);
      setPhase("exiting");
      window.dispatchEvent(new CustomEvent(REVEAL_EVENT));
    }, 2200);

    // ~2.9s: Unlock body scroll & unmount overlay cleanly with no layout shift
    const doneTimer = window.setTimeout(() => {
      document.documentElement.classList.remove("intro-pending");
      setPhase("done");
    }, 2900);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isAdminRoute]);

  if (phase === "done" || isAdminRoute) {
    return null;
  }

  const isPlayingOrExiting = phase === "playing" || phase === "exiting";
  const isExiting = phase === "exiting";

  return (
    <motion.div
      id="ks-loading-intro"
      data-active={isPlayingOrExiting ? "true" : undefined}
      role="presentation"
      aria-hidden="true"
      initial={false}
      animate={
        isExiting
          ? {
              y: "-105%",
              borderBottomLeftRadius: "50% 14%",
              borderBottomRightRadius: "50% 14%",
            }
          : {
              y: "0%",
              borderBottomLeftRadius: "0% 0%",
              borderBottomRightRadius: "0% 0%",
            }
      }
      transition={{ duration: 0.68, ease: EXIT_EASE }}
      className="fixed inset-0 z-[9999] bg-navy text-cream overflow-hidden flex flex-col items-center justify-center px-4 select-none shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
    >
      {/* Subtle animated accent radial glows (transform-only, 60fps) */}
      <motion.div
        className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] sm:w-[620px] sm:h-[620px] rounded-full opacity-80 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(200, 245, 66, 0.14) 0%, rgba(200, 245, 66, 0) 70%)",
        }}
        animate={{ x: [0, 36, -12, 0], y: [0, 24, 48, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-28 -right-24 w-[420px] h-[420px] sm:w-[640px] sm:h-[640px] rounded-full opacity-80 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 92, 56, 0.12) 0%, rgba(255, 92, 56, 0) 70%)",
        }}
        animate={{ x: [0, -32, 16, 0], y: [0, -28, -10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Fine film grain/noise overlay at low opacity */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "180px 180px",
        }}
      />

      {/* Center Stage */}
      <motion.div
        className="relative z-10 w-full max-w-5xl flex flex-col items-center text-center"
        initial={false}
        animate={
          isPlayingOrExiting
            ? {
                scale: [1, 1, 1.04],
                opacity: [1, 1, 0],
              }
            : { scale: 1, opacity: 1 }
        }
        transition={{
          duration: 2.2,
          times: [0, 0.86, 1], // holds 1 until ~1.9s, then scales 1 -> 1.04 & fades to 2.2s
          ease: CURVE_EASE,
        }}
      >
        {/* 0.0s — Thin horizontal accent line drawing from center outward */}
        <motion.div
          className="w-24 sm:w-36 h-[2px] bg-lime origin-center mb-6 sm:mb-8 rounded-full"
          initial={{ scaleX: 0, opacity: 0.4 }}
          animate={
            isPlayingOrExiting
              ? { scaleX: 1, opacity: 1 }
              : { scaleX: 0, opacity: 0.4 }
          }
          transition={{ delay: 0, duration: 0.5, ease: CURVE_EASE }}
        />

        {/* 0.3s — "KOHINOOR SINGH" masked letter-by-letter slide-up with blur-to-sharp */}
        <h1
          className="font-sans font-black uppercase text-cream tracking-[0.06em] sm:tracking-[0.11em] leading-[1.05] whitespace-nowrap"
          style={{ fontSize: "clamp(1.45rem, 5.5vw, 5.25rem)" }}
        >
          {NAME_CHARS.map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              className="inline-block overflow-hidden align-bottom"
            >
              <motion.span
                className="inline-block will-change-transform"
                initial={{ y: "115%", opacity: 0, filter: "blur(6px)" }}
                animate={
                  isPlayingOrExiting
                    ? { y: "0%", opacity: 1, filter: "blur(0px)" }
                    : { y: "115%", opacity: 0, filter: "blur(6px)" }
                }
                transition={{
                  delay: 0.3 + idx * 0.04,
                  duration: 0.48,
                  ease: CURVE_EASE,
                }}
              >
                {char === " " ? "\u00A0" : char}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* 0.9s — "FULL-STACK WEB DEVELOPER" fade in + expanding letter-spacing */}
        <motion.p
          className="mt-4 sm:mt-5 font-mono font-bold uppercase text-lime text-[10px] sm:text-sm whitespace-nowrap"
          initial={{ opacity: 0, letterSpacing: "0.02em" }}
          animate={
            isPlayingOrExiting
              ? { opacity: 1, letterSpacing: "0.22em" }
              : { opacity: 0, letterSpacing: "0.02em" }
          }
          transition={{ delay: 0.9, duration: 0.55, ease: CURVE_EASE }}
        >
          FULL-STACK WEB DEVELOPER
        </motion.p>
      </motion.div>

      {/* Bottom Progress Bar (2px accent fill left-to-right with glowing tip) & Mono Percentage */}
      <div className="absolute bottom-6 left-4 right-4 sm:bottom-10 sm:left-10 sm:right-10 z-10 flex flex-col gap-3">
        <div className="flex items-end justify-end">
          <motion.span
            className="font-mono text-xs sm:text-sm font-bold tracking-wider text-cream tabular-nums"
            initial={{ opacity: 0 }}
            animate={{ opacity: isPlayingOrExiting ? 1 : 0 }}
            transition={{ delay: 1.05, duration: 0.2 }}
          >
            {String(progress).padStart(2, "0")}
            <span className="text-lime ml-0.5">%</span>
          </motion.span>
        </div>

        {/* 1.1s -> 1.9s Progress Track */}
        <div className="w-full h-[2px] bg-white/10 overflow-hidden rounded-full relative">
          <motion.div
            className="w-full h-full bg-lime relative will-change-transform"
            initial={{ x: "-100%" }}
            animate={{ x: isPlayingOrExiting ? "0%" : "-100%" }}
            transition={{ delay: 1.1, duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          >
            <span
              className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-cream"
              style={{
                boxShadow: "0 0 12px 3px rgba(200, 245, 66, 0.95)",
              }}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
