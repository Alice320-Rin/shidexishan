"use client";

import { LEVELS } from "@/lib/game-data";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/game-store";
import { motion } from "framer-motion";
import { Lock, Sparkles } from "lucide-react";

type Props = {
  onSelectLevel?: (id: number) => void;
  compact?: boolean;
};

export function XishanMap({ onSelectLevel, compact }: Props) {
  const { currentLevelId, unlockedLevels, phase, role, goLevel } =
    useGameStore();

  const handleSelect = (id: number) => {
    if (onSelectLevel) onSelectLevel(id);
    else if (role === "host" || unlockedLevels.includes(id)) goLevel(id);
  };

  return (
    <div
      className={cn(
        "relative mx-auto w-full overflow-hidden rounded-sm border border-[var(--ink-muted)]/25 bg-[linear-gradient(165deg,#e8f4ef_0%,#f4faf7_40%,#dceee6_100%)] shadow-[inset_0_0_40px_rgba(255,255,255,0.4)]",
        compact ? "max-w-xl aspect-[4/3]" : "max-w-4xl aspect-[16/11]",
      )}
    >
      <svg
        viewBox="0 0 100 70"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <defs>
          <linearGradient id="ridge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7eaa98" />
            <stop offset="100%" stopColor="#4d7a68" />
          </linearGradient>
          <linearGradient id="water" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9ec9d8" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#b7d8e4" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#9ec9d8" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        {/* sky wash */}
        <rect width="100" height="70" fill="#eef7f3" />
        <path
          d="M0,28 C18,18 32,22 45,14 C58,6 70,16 82,10 C92,5 96,12 100,8 L100,70 L0,70 Z"
          fill="#c5ddd2"
          opacity="0.55"
        />
        <path
          d="M0,40 C20,30 35,36 50,28 C68,18 78,34 100,24 L100,70 L0,70 Z"
          fill="url(#ridge)"
          opacity="0.85"
        />
        <path
          d="M0,52 C22,44 40,50 55,42 C72,32 85,48 100,40 L100,70 L0,70 Z"
          fill="#2f5a4a"
          opacity="0.9"
        />
        {/* river */}
        <path
          d="M5,58 C25,54 40,60 55,55 C70,50 85,56 98,52"
          fill="none"
          stroke="url(#water)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* path connecting levels */}
        <path
          d="M18,50.4 C28,48 34,42 38,40.6 C45,34 50,28 55,22.4 C62,28 68,32 72,33.6 C76,28 80,24 82,19.6"
          fill="none"
          stroke="#c4a574"
          strokeWidth="0.7"
          strokeDasharray="1.4 1.1"
          opacity="0.85"
        />
      </svg>

      <div className="absolute left-3 top-3 rounded-sm bg-[var(--paper-bright)]/80 px-2.5 py-1 text-xs tracking-[0.25em] text-[var(--ink-muted)] backdrop-blur-sm sm:text-sm">
        西山遊蹤圖
      </div>

      {LEVELS.map((level, index) => {
        const unlocked =
          unlockedLevels.includes(level.id) ||
          role === "host" ||
          role === "group" ||
          role === "teacher";
        const active = currentLevelId === level.id && phase !== "map";
        const done =
          unlockedLevels.includes(level.id + 1) ||
          (level.id === 5 && phase === "complete");

        return (
          <motion.button
            key={level.id}
            type="button"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.08 * index, type: "spring", stiffness: 220 }}
            whileHover={unlocked ? { scale: 1.06 } : undefined}
            whileTap={unlocked ? { scale: 0.96 } : undefined}
            onClick={() => unlocked && handleSelect(level.id)}
            disabled={!unlocked}
            className={cn(
              "absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1",
              unlocked ? "cursor-pointer" : "cursor-not-allowed opacity-70",
            )}
            style={{ left: `${level.x}%`, top: `${level.y}%` }}
            aria-label={`${level.title}${unlocked ? "" : "（未解鎖）"}`}
          >
            <span
              className={cn(
                "relative flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold sm:h-12 sm:w-12 sm:text-base",
                active &&
                  "border-[var(--seal)] bg-[var(--seal)] text-[var(--paper-bright)] shadow-[0_0_0_4px_rgba(166,93,78,0.25)]",
                !active &&
                  done &&
                  "border-[var(--ink-green)] bg-[var(--ink-green)] text-[var(--paper-bright)]",
                !active &&
                  !done &&
                  unlocked &&
                  "border-[var(--ink-green)] bg-[var(--paper-bright)] text-[var(--ink-green)]",
                !unlocked &&
                  "border-[var(--ink-muted)] bg-[var(--mist)] text-[var(--ink-muted)]",
              )}
            >
              {unlocked ? (
                done && !active ? (
                  <Sparkles className="h-4 w-4" />
                ) : (
                  level.id
                )
              ) : (
                <Lock className="h-4 w-4" />
              )}
              {active && (
                <motion.span
                  className="absolute inset-0 rounded-full border-2 border-[var(--seal)]"
                  animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                />
              )}
            </span>
            <span
              className={cn(
                "max-w-20 rounded-sm bg-[var(--paper-bright)]/90 px-1.5 py-0.5 text-center text-[10px] leading-tight tracking-wider sm:max-w-24 sm:text-xs",
                active ? "text-[var(--seal)]" : "text-[var(--ink)]",
              )}
            >
              {level.mapLabel}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
