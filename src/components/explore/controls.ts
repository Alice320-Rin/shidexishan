"use client";

import { create } from "zustand";

type Keys = {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  interact: boolean;
};

type ControlState = {
  keys: Keys;
  stick: { x: number; y: number };
  lookYaw: number;
  lookPitch: number;
  /** Camera distance multiplier. Lower = closer / zoom in. */
  zoom: number;
  setKey: (key: keyof Keys, value: boolean) => void;
  setStick: (x: number, y: number) => void;
  resetStick: () => void;
  addLook: (dYaw: number, dPitch: number) => void;
  setLook: (yaw: number, pitch: number) => void;
  addZoom: (delta: number) => void;
  setZoom: (z: number) => void;
  resetLook: () => void;
};

const DEFAULT_YAW = Math.atan2(0.35, 1);
const DEFAULT_PITCH = 0.42;
const DEFAULT_ZOOM = 1;
const PITCH_MIN = 0.12;
const PITCH_MAX = 1.15;
const ZOOM_MIN = 0.45;
const ZOOM_MAX = 1.85;

export const useControlStore = create<ControlState>((set) => ({
  keys: { up: false, down: false, left: false, right: false, interact: false },
  stick: { x: 0, y: 0 },
  lookYaw: DEFAULT_YAW,
  lookPitch: DEFAULT_PITCH,
  zoom: DEFAULT_ZOOM,
  setKey: (key, value) =>
    set((s) => ({ keys: { ...s.keys, [key]: value } })),
  setStick: (x, y) => set({ stick: { x, y } }),
  resetStick: () => set({ stick: { x: 0, y: 0 } }),
  addLook: (dYaw, dPitch) =>
    set((s) => ({
      lookYaw: s.lookYaw + dYaw,
      lookPitch: Math.min(PITCH_MAX, Math.max(PITCH_MIN, s.lookPitch + dPitch)),
    })),
  setLook: (yaw, pitch) =>
    set({
      lookYaw: yaw,
      lookPitch: Math.min(PITCH_MAX, Math.max(PITCH_MIN, pitch)),
    }),
  addZoom: (delta) =>
    set((s) => ({
      zoom: Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, s.zoom + delta)),
    })),
  setZoom: (z) =>
    set({ zoom: Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z)) }),
  resetLook: () =>
    set({
      lookYaw: DEFAULT_YAW,
      lookPitch: DEFAULT_PITCH,
      zoom: DEFAULT_ZOOM,
    }),
}));

export const KEY_MAP: Record<string, keyof Keys> = {
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  KeyE: "interact",
  Space: "interact",
};

export const LOOK_DEFAULTS = {
  yaw: DEFAULT_YAW,
  pitch: DEFAULT_PITCH,
  zoom: DEFAULT_ZOOM,
};
