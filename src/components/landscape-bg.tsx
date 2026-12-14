"use client";

import { motion } from "framer-motion";

export function LandscapeBg({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-hidden text-[var(--ink)]">
      <div className="pointer-events-none absolute inset-0 bg-[var(--sky)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,255,255,0.55),transparent_50%),radial-gradient(ellipse_at_80%_10%,rgba(186,220,210,0.45),transparent_45%),linear-gradient(180deg,#d8efe8_0%,#eef6f1_28%,#f3f7f2_55%,#e7f0e4_100%)]" />

      {/* distant mountains */}
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] w-full opacity-90"
        viewBox="0 0 1440 520"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="mt1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8fb9a8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#6f9e8c" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="mt2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5f8f7c" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#3f6d5c" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="mt3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3d6b5a" />
            <stop offset="100%" stopColor="#2a4f42" />
          </linearGradient>
        </defs>
        <path
          fill="url(#mt1)"
          d="M0,320 C180,260 300,200 460,240 C620,280 740,160 900,200 C1060,240 1180,180 1440,220 L1440,520 L0,520 Z"
        />
        <path
          fill="url(#mt2)"
          d="M0,380 C220,300 360,340 520,300 C700,250 820,330 980,290 C1140,250 1280,310 1440,280 L1440,520 L0,520 Z"
        />
        <path
          fill="url(#mt3)"
          d="M0,440 C160,400 280,420 420,390 C600,350 760,430 940,400 C1120,370 1280,420 1440,390 L1440,520 L0,520 Z"
        />
      </svg>

      {/* drifting mist */}
      <motion.div
        className="pointer-events-none absolute left-[-10%] top-[42%] h-24 w-[50%] rounded-full bg-white/35 blur-3xl"
        animate={{ x: [0, 80, 0], opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="pointer-events-none absolute right-[-5%] top-[50%] h-28 w-[45%] rounded-full bg-white/30 blur-3xl"
        animate={{ x: [0, -60, 0], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* subtle paper grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10 flex min-h-dvh flex-col">{children}</div>
    </div>
  );
}
