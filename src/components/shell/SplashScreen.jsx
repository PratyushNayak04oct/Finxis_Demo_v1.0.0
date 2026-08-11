"use client";

import { useEffect, useRef, useState } from "react";
import { BrandWordmark } from "@/components/brand/BrandWordmark";
import { useAppStore } from "@/store/useAppStore";

const STATUS = [
  "Starting FINXIS…",
  "Connecting to database…",
  "Loading shop data…",
  "Preparing workspace…",
  "Opening FINXIS…",
  "Ready",
];

const STEP_MS = 350;
const MIN_MS = 1800;
const FADE_MS = 350;
const FAILSAFE_MS = 2800;

export function SplashScreen() {
  const splashDone = useAppStore((s) => s.splashDone);
  const setSplashDone = useAppStore((s) => s.setSplashDone);
  const [statusIdx, setStatusIdx] = useState(0);
  const [fading, setFading] = useState(false);
  const [visible, setVisible] = useState(!splashDone);
  const finishedRef = useRef(false);
  const finishRef = useRef(() => {});

  useEffect(() => {
    finishRef.current = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setFading(true);
      window.setTimeout(() => {
        setVisible(false);
        setSplashDone(true);
      }, FADE_MS);
    };
  });

  useEffect(() => {
    if (splashDone) {
      setVisible(false);
      return;
    }

    finishedRef.current = false;
    const timers = [];

    STATUS.forEach((_, i) => {
      if (i === 0) return;
      timers.push(
        window.setTimeout(() => {
          setStatusIdx(i);
        }, i * STEP_MS)
      );
    });

    const sequenceMs = (STATUS.length - 1) * STEP_MS;
    const holdMs = Math.max(MIN_MS, sequenceMs + 200);

    timers.push(
      window.setTimeout(() => {
        finishRef.current();
      }, holdMs)
    );
    timers.push(
      window.setTimeout(() => {
        finishRef.current();
      }, FAILSAFE_MS)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [splashDone, setSplashDone]);

  if (!visible) return null;

  const progress = ((statusIdx + 1) / STATUS.length) * 100;

  return (
    <div
      id="fx-splash"
      className="fx-splash fixed inset-0 z-[100] flex items-center justify-center"
      style={{
        opacity: fading ? 0 : undefined,
        transition: fading ? `opacity ${FADE_MS}ms ease-out` : undefined,
        pointerEvents: fading || splashDone ? "none" : "auto",
        animationPlayState: fading || splashDone ? "paused" : undefined,
      }}
      onAnimationEnd={(e) => {
        if (
          e.target === e.currentTarget &&
          (e.animationName === "fx-splash-autofade" ||
            e.animationName === "fx-splash-inline-out")
        ) {
          finishRef.current();
        }
      }}
    >
      {/* Inline failsafe: works even if /_next CSS is blocked on LAN */}
      <style>{`
        @keyframes fx-splash-inline-out {
          0%, 72% { opacity: 1; visibility: visible; }
          100% {
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
          }
        }
        #fx-splash {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0f0f0f;
          color: #f5f5f5;
          animation: fx-splash-inline-out ${FAILSAFE_MS}ms ease-out forwards;
        }
      `}</style>

      <div
        className="relative w-[min(480px,calc(100vw-32px))] rounded-[14px] border border-white/10 bg-[#141414] p-10 shadow-2xl"
        style={{
          background: "#141414",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 14,
          padding: 40,
          width: "min(480px, calc(100vw - 32px))",
        }}
      >
        <div className="flex justify-center">
          <BrandWordmark size="hero" showTagline />
        </div>

        <div
          className="mt-10 h-1.5 overflow-hidden rounded-full bg-white/10"
          style={{
            marginTop: 40,
            height: 6,
            overflow: "hidden",
            borderRadius: 999,
            background: "rgba(255,255,255,0.1)",
          }}
        >
          <div
            className="h-full rounded-full bg-[#FF7A1A] transition-[width] duration-300 ease-out"
            style={{
              width: `${progress}%`,
              height: "100%",
              borderRadius: 999,
              background: "#FF7A1A",
              transition: "width 300ms ease-out",
            }}
          />
        </div>

        <div
          className="mt-4 text-center text-[13px] text-[#C8C8C8]"
          style={{ marginTop: 16, textAlign: "center", fontSize: 13, color: "#C8C8C8" }}
        >
          {STATUS[statusIdx]}
        </div>

        <div
          className="mt-8 text-center text-[12px] text-[#8A8A8A]"
          style={{ marginTop: 32, textAlign: "center", fontSize: 12, color: "#8A8A8A" }}
        >
          Preparing your workspace
        </div>
      </div>
    </div>
  );
}
