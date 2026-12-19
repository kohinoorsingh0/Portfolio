"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const STORAGE_KEY = "ks_intro_seen";
const REVEAL_EVENT = "ks-intro-reveal";
const NAME_CHARS = "KOHINOOR SINGH".split("");

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EXPO_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const PROGRESS_EASE: [number, number, number, number] = [0.12, 0.9, 0.25, 1];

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

    // 2.8s -> 4.2s (1400ms): Progress counter 0 -> 100 synced with easing that slows near the end
    let rafId = 0;
    const counterStartOffset = 2800;
    const counterDuration = 1400;
    const mountTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - mountTime - counterStartOffset;
      if (elapsed <= 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const ratio = Math.min(elapsed / counterDuration, 1);
      // Cubic ease-out matching the slow-near-end progress fill curve
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    // 4.5s: Trigger homepage hero staggered fade-up overlapping the 4.7s panel exit by 0.2s
    const revealTimer = window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent(REVEAL_EVENT));
    }, 4500);

    // 4.7s -> 5.5s: Panel slides upward over 0.8s with curved bottom edge & expo easing
    const exitTimer = window.setTimeout(() => {
      setProgress(100);
      setPhase("exiting");
    }, 4700);

    // 5.55s: Unlock body scroll & unmount cleanly with zero layout shift
    const doneTimer = window.setTimeout(() => {
      document.documentElement.classList.remove("intro-pending");
      setPhase("done");
    }, 5550);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(revealTimer);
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
      transition={{ duration: 0.8, ease: EXPO_OUT }}
      className="fixed inset-0 z-[9999] bg-navy text-cream overflow-hidden flex flex-col items-center justify-center px-4 select-none shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
    >
      {/* Slowly drifting accent radial glows that subtly intensify during 2.8s - 4.2s */}
      <motion.div
        className="pointer-events-none absolute -top-28 -left-24 w-[420px] h-[420px] sm:w-[660px] sm:h-[660px] rounded-full will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(200, 245, 66, 0.17) 0%, rgba(200, 245, 66, 0) 70%)",
        }}
        animate={
          isPlayingOrExiting
            ? {
                x: [0, 36, -12, 18],
                y: [0, 24, 48, 12],
                scale: [0.92, 0.96, 1.12, 1.05],
                opacity: [0.45, 0.55, 1, 0.7],
              }
            : { x: 0, y: 0, scale: 0.92, opacity: 0.45 }
        }
        transition={{
          duration: 5.5,
          times: [0, 0.5, 0.78, 1],
          ease: EASE_OUT,
        }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-28 -right-24 w-[420px] h-[420px] sm:w-[680px] sm:h-[680px] rounded-full will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 92, 56, 0.14) 0%, rgba(255, 92, 56, 0) 70%)",
        }}
        animate={
          isPlayingOrExiting
            ? {
                x: [0, -34, 14, -10],
                y: [0, -28, -10, -22],
                scale: [0.9, 0.95, 1.1, 1.02],
                opacity: [0.4, 0.5, 0.95, 0.65],
              }
            : { x: 0, y: 0, scale: 0.9, opacity: 0.4 }
        }
        transition={{
          duration: 5.5,
          times: [0, 0.5, 0.78, 1],
          ease: EASE_OUT,
        }}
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
      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center text-center">
        {/* 0.0–0.8s: Single accent dot appears, pulses once, then stretches smoothly into center-out horizontal line */}
        <div className="relative flex items-center justify-center w-32 sm:w-44 h-6 mb-5 sm:mb-7">
          {/* Center dot + single pulse */}
          <motion.span
            className="absolute w-2.5 h-2.5 rounded-full bg-lime will-change-transform"
            initial={{ scale: 0, opacity: 0 }}
            animate={
              isPlayingOrExiting
                ? {
                    scale: [0, 1.55, 1, 0.6],
                    opacity: [0, 1, 1, 0],
                  }
                : { scale: 0, opacity: 0 }
            }
            transition={{
              delay: 0,
              duration: 0.48,
              times: [0, 0.45, 0.78, 1],
              ease: EASE_OUT,
            }}
          />

          {/* Pulse halo ring */}
          <motion.span
            className="absolute w-2.5 h-2.5 rounded-full border border-lime will-change-transform"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={
              isPlayingOrExiting
                ? { scale: [0.8, 2.8], opacity: [0, 0.65, 0] }
                : { scale: 0.8, opacity: 0 }
            }
            transition={{
              delay: 0.14,
              duration: 0.36,
              ease: EASE_OUT,
            }}
          />

          {/* Horizontal line stretching outward from center */}
          <motion.div
            className="w-full h-[2px] bg-lime origin-center rounded-full will-change-transform"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={
              isPlayingOrExiting
                ? {
                    scaleX: [0, 1, 1, 0],
                    opacity: [0, 1, 1, 0],
                  }
                : { scaleX: 0, opacity: 0 }
            }
            transition={{
              delay: 0.4,
              duration: 4.15, // draws 0.40s -> 0.82s, holds through stage 4, fades cleanly with subtitle at 4.55s
              times: [0, 0.1, 0.92, 1],
              ease: EASE_OUT,
            }}
          />
        </div>

        {/* Continuous subtle float loop (y: 0 -> -4 -> 0, 3s) + Stage 5 settle (4.2–4.7s: scale 1->1.03, drift up, fade out) */}
        <motion.div
          className="will-change-transform"
          animate={
            isPlayingOrExiting
              ? {
                  scale: [1, 1, 1.03],
                  y: [0, 0, -14],
                  opacity: [1, 1, 0],
                }
              : { scale: 1, y: 0, opacity: 1 }
          }
          transition={{
            duration: 4.7,
            times: [0, 0.9, 1], // holds 1 until ~4.23s, then settles/fades cleanly by 4.7s
            ease: EASE_OUT,
          }}
        >
          <motion.div
            className="will-change-transform"
            animate={isPlayingOrExiting ? { y: [0, -4, 0] } : { y: 0 }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* 0.8–2.0s: "KOHINOOR SINGH" masked letter-by-letter rise with blur-to-sharp + slight rotation, 70ms stagger */}
            <h1
              className="font-sans font-black uppercase text-cream tracking-[0.06em] sm:tracking-[0.11em] leading-[1.06] whitespace-nowrap"
              style={{ fontSize: "clamp(1.45rem, 5.5vw, 5.25rem)" }}
            >
              {NAME_CHARS.map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  className="inline-block overflow-hidden align-bottom"
                >
                  <motion.span
                    className="inline-block will-change-transform"
                    initial={{
                      y: "115%",
                      opacity: 0,
                      rotate: 6,
                      filter: "blur(6px)",
                    }}
                    animate={
                      isPlayingOrExiting
                        ? {
                            y: "0%",
                            opacity: 1,
                            rotate: 0,
                            filter: "blur(0px)",
                          }
                        : {
                            y: "115%",
                            opacity: 0,
                            rotate: 6,
                            filter: "blur(6px)",
                          }
                    }
                    transition={{
                      delay: 0.8 + idx * 0.07,
                      duration: 0.65,
                      ease: EASE_OUT,
                    }}
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                </span>
              ))}
            </h1>
          </motion.div>
        </motion.div>

        {/* 2.0–2.8s: "FULL-STACK WEB DEVELOPER" fades in while letter-spacing expands 0.1em -> 0.45em; fades out first at ~4.25–4.5s */}
        <motion.p
          className="mt-4 sm:mt-5 font-mono font-bold uppercase text-lime whitespace-nowrap"
          style={{ fontSize: "clamp(0.5rem, 1.8vw, 0.875rem)" }}
          initial={{ opacity: 0, letterSpacing: "0.1em" }}
          animate={
            isPlayingOrExiting
              ? {
                  opacity: [0, 1, 1, 0],
                  letterSpacing: "0.45em",
                }
              : { opacity: 0, letterSpacing: "0.1em" }
          }
          transition={{
            opacity: {
              delay: 2.0,
              duration: 2.52,
              times: [0, 0.3, 0.88, 1],
              ease: EASE_OUT,
            },
            letterSpacing: {
              delay: 2.0,
              duration: 0.8,
              ease: EASE_OUT,
            },
          }}
        >
          FULL-STACK WEB DEVELOPER
        </motion.p>

        {/* 2.8–4.2s: Thin progress line under the text with glowing tip + single completion glow pulse before fading */}
        <motion.div
          className="w-56 sm:w-80 md:w-96 h-[2px] bg-white/10 mt-7 sm:mt-9 overflow-hidden rounded-full relative"
          initial={{ opacity: 0 }}
          animate={
            isPlayingOrExiting
              ? {
                  opacity: [0, 1, 1, 0],
                  boxShadow: [
                    "0 0 0px rgba(200,245,66,0)",
                    "0 0 0px rgba(200,245,66,0)",
                    "0 0 18px 2px rgba(200,245,66,0.65)",
                    "0 0 0px rgba(200,245,66,0)",
                  ],
                }
              : { opacity: 0 }
          }
          transition={{
            delay: 2.75,
            duration: 1.8, // 2.75s -> 4.55s
            times: [0, 0.12, 0.82, 1],
            ease: EASE_OUT,
          }}
        >
          <motion.div
            className="w-full h-full bg-lime relative will-change-transform"
            initial={{ x: "-100%" }}
            animate={{ x: isPlayingOrExiting ? "0%" : "-100%" }}
            transition={{ delay: 2.8, duration: 1.4, ease: PROGRESS_EASE }}
          >
            <span
              className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-cream"
              style={{
                boxShadow: "0 0 12px 3px rgba(200, 245, 66, 0.95)",
              }}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom-right mono percentage counter synced 0 -> 100 from 2.8s -> 4.2s */}
      <motion.div
        className="fixed bottom-6 right-5 sm:bottom-10 sm:right-10 z-10"
        initial={{ opacity: 0 }}
        animate={
          isPlayingOrExiting
            ? { opacity: [0, 1, 1, 0] }
            : { opacity: 0 }
        }
        transition={{
          delay: 2.75,
          duration: 1.85,
          times: [0, 0.12, 0.88, 1],
          ease: EASE_OUT,
        }}
      >
        <span className="font-mono text-xs sm:text-sm font-bold tracking-wider text-cream tabular-nums">
          {String(progress).padStart(2, "0")}
          <span className="text-lime ml-0.5">%</span>
        </span>
      </motion.div>
    </motion.div>
  );
}
