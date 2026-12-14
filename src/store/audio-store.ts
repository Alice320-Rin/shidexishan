"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type AudioState = {
  muted: boolean;
  volume: number;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
  setVolume: (v: number) => void;
};

export const useAudioStore = create<AudioState>()(
  persist(
    (set, get) => ({
      muted: false,
      volume: 0.45,
      setMuted: (muted) => set({ muted }),
      toggleMuted: () => set({ muted: !get().muted }),
      setVolume: (v) => set({ volume: Math.min(1, Math.max(0, v)) }),
    }),
    { name: "xishan-audio" },
  ),
);
