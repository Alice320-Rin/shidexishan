"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LEVELS } from "@/lib/game-data";

export type LandmarkId = number;

export type TeleportRequest = {
  id: number;
  x: number;
  z: number;
  token: number;
};

export type ExploreState = {
  playerName: string;
  nearbyLandmark: LandmarkId | null;
  activeLandmark: LandmarkId | null;
  cleared: number[];
  unlocked: number[];
  careers: number[];
  score: number;
  tips: number;
  showIntro: boolean;
  showEnding: boolean;
  comfortMode: boolean;
  playerPos: { x: number; z: number };
  playerYaw: number;
  teleportRequest: TeleportRequest | null;
  duskBlend: number;
  setName: (name: string) => void;
  setNearby: (id: LandmarkId | null) => void;
  openLandmark: (id: LandmarkId) => void;
  closeLandmark: () => void;
  clearLevel: (id: number) => void;
  dismissIntro: () => void;
  setComfortMode: (on: boolean) => void;
  setPlayerPos: (x: number, z: number) => void;
  setPlayerYaw: (yaw: number) => void;
  setDuskBlend: (v: number) => void;
  requestTeleport: (id: number) => void;
  clearTeleport: () => void;
  resetExplore: () => void;
};

/**
 * Explicit landmark layout:
 * 1 永州居處 — low foothills (ancient courtyard)
 * 2 染溪開路 — mid stream valley
 * 3 西山絕頂 — summit plateau center
 * 4 蒼然暮色 — west rim lookout (sunset)
 * 5 萬化冥合 — east rim meditation spot
 */
export const LANDMARK_WORLD = [
  {
    id: 1,
    position: [-14, 0, 16] as [number, number, number],
    label: LEVELS[0].mapLabel,
    title: LEVELS[0].title,
  },
  {
    id: 2,
    position: [-6, 0, 3] as [number, number, number],
    label: LEVELS[1].mapLabel,
    title: LEVELS[1].title,
  },
  {
    id: 3,
    position: [8, 0, -18] as [number, number, number],
    label: LEVELS[2].mapLabel,
    title: LEVELS[2].title,
  },
  {
    id: 4,
    // West rim — dusk sun lookout, spread from peak
    position: [18, 0, -12] as [number, number, number],
    label: LEVELS[3].mapLabel,
    title: LEVELS[3].title,
  },
  {
    id: 5,
    // East-north rim — 萬化冥合 sightseeing walk
    position: [-2, 0, -24] as [number, number, number],
    label: LEVELS[4].mapLabel,
    title: LEVELS[4].title,
  },
];

let teleportToken = 0;

export const useExploreStore = create<ExploreState>()(
  persist(
    (set, get) => ({
      playerName: "遊山書生",
      nearbyLandmark: null,
      activeLandmark: null,
      cleared: [],
      unlocked: [1],
      careers: [],
      score: 0,
      tips: 2,
      showIntro: true,
      showEnding: false,
      comfortMode: true,
      playerPos: { x: -14, z: 20 },
      playerYaw: 0,
      teleportRequest: null,
      duskBlend: 0,

      setName: (name) => set({ playerName: name.slice(0, 12) }),
      setNearby: (id) => {
        if (get().nearbyLandmark === id) return;
        set({ nearbyLandmark: id });
      },
      openLandmark: (id) => {
        const { unlocked } = get();
        if (!unlocked.includes(id)) return;
        set({ activeLandmark: id });
      },
      closeLandmark: () => set({ activeLandmark: null }),
      clearLevel: (id) => {
        const { cleared, unlocked, careers, score } = get();
        if (cleared.includes(id)) return;
        const nextId = id + 1;
        const nextUnlocked =
          nextId <= LEVELS.length && !unlocked.includes(nextId)
            ? [...unlocked, nextId]
            : unlocked;
        set({
          cleared: [...cleared, id],
          unlocked: nextUnlocked,
          careers: careers.includes(id) ? careers : [...careers, id],
          score: score + 20,
          activeLandmark: null,
          showEnding: id >= LEVELS.length,
        });
      },
      dismissIntro: () => {
        // Slight spawn scatter so classmates don't stack on the same spot
        const base = get().playerPos;
        const jitterX = (Math.random() - 0.5) * 4;
        const jitterZ = (Math.random() - 0.5) * 4;
        const name = get().playerName.trim() || "遊山書生";
        set({
          showIntro: false,
          playerName: name,
          playerPos: { x: base.x + jitterX, z: base.z + jitterZ },
        });
      },
      setComfortMode: (on) => set({ comfortMode: on }),
      setPlayerPos: (x, z) => {
        const p = get().playerPos;
        if (Math.abs(p.x - x) < 0.12 && Math.abs(p.z - z) < 0.12) return;
        set({ playerPos: { x, z } });
      },
      setPlayerYaw: (yaw) => {
        if (Math.abs(get().playerYaw - yaw) < 0.03) return;
        set({ playerYaw: yaw });
      },
      setDuskBlend: (v) => {
        if (Math.abs(get().duskBlend - v) < 0.02) return;
        set({ duskBlend: v });
      },
      requestTeleport: (id) => {
        const { unlocked } = get();
        if (!unlocked.includes(id)) return;
        const lm = LANDMARK_WORLD.find((l) => l.id === id);
        if (!lm) return;
        teleportToken += 1;
        set({
          teleportRequest: {
            id,
            x: lm.position[0],
            z: lm.position[2] + 2.4,
            token: teleportToken,
          },
          activeLandmark: null,
        });
      },
      clearTeleport: () => set({ teleportRequest: null }),
      resetExplore: () =>
        set({
          nearbyLandmark: null,
          activeLandmark: null,
          cleared: [],
          unlocked: [1],
          careers: [],
          score: 0,
          tips: 2,
          showIntro: true,
          showEnding: false,
          teleportRequest: null,
          duskBlend: 0,
          playerYaw: 0,
        }),
    }),
    {
      name: "xishan-3d-explore",
      partialize: (s) => ({
        playerName: s.playerName,
        cleared: s.cleared,
        unlocked: s.unlocked,
        careers: s.careers,
        score: s.score,
        tips: s.tips,
        comfortMode: s.comfortMode,
      }),
    },
  ),
);
