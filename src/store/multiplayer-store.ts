"use client";

import { create } from "zustand";

export const MAX_ROOM_SIZE = 25;

export type PlayMode = "solo" | "host" | "join";
export type LobbyPhase = "menu" | "lobby" | "playing";

export type RoomMember = {
  uid: string;
  name: string;
  color: string;
  role: "host" | "player";
  updatedAt: number;
};

export type RemotePeer = {
  uid: string;
  peerId: string;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  color: string;
  updatedAt: number;
};

type MultiplayerState = {
  mode: PlayMode | null;
  phase: LobbyPhase;
  roomCode: string;
  isHost: boolean;
  roomStarted: boolean;
  connected: boolean;
  peerCount: number;
  selfId: string | null;
  members: Record<string, RoomMember>;
  remotes: Record<string, RemotePeer>;
  status: string;
  setMode: (mode: PlayMode | null) => void;
  setPhase: (phase: LobbyPhase) => void;
  setRoomCode: (code: string) => void;
  setIsHost: (v: boolean) => void;
  setRoomStarted: (v: boolean) => void;
  setConnected: (v: boolean, selfId?: string | null) => void;
  setStatus: (s: string) => void;
  upsertMember: (m: RoomMember) => void;
  removeMember: (uid: string) => void;
  pruneMembers: (olderThanMs: number) => void;
  upsertRemote: (peer: RemotePeer) => void;
  removeRemoteByUid: (uid: string) => void;
  setPeerCount: (n: number) => void;
  pruneStale: (olderThanMs: number) => void;
  resetRemotes: () => void;
  resetSession: () => void;
};

export const PEER_COLORS = [
  "#a65d4e",
  "#3d6b8c",
  "#8b5a2b",
  "#6b4c9a",
  "#2f6f5e",
  "#b07a4a",
  "#4a7c8a",
  "#9a5a6a",
  "#5c6b4a",
  "#7a4e3a",
  "#3a5a7a",
  "#6a3a5a",
];

export function makeRoomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

export function colorForPeer(uid: string) {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) >>> 0;
  }
  return PEER_COLORS[hash % PEER_COLORS.length];
}

export const useMultiplayerStore = create<MultiplayerState>((set, get) => ({
  mode: null,
  phase: "menu",
  roomCode: "",
  isHost: false,
  roomStarted: false,
  connected: false,
  peerCount: 0,
  selfId: null,
  members: {},
  remotes: {},
  status: "尚未連線",

  setMode: (mode) => set({ mode }),
  setPhase: (phase) => set({ phase }),
  setRoomCode: (code) => set({ roomCode: code.toUpperCase().replace(/[^A-Z0-9]/g, "") }),
  setIsHost: (v) => set({ isHost: v }),
  setRoomStarted: (v) => set({ roomStarted: v }),
  setConnected: (v, selfId) =>
    set(
      selfId === undefined
        ? { connected: v }
        : { connected: v, selfId },
    ),
  setStatus: (s) => set({ status: s }),
  upsertMember: (m) => {
    set({ members: { ...get().members, [m.uid]: m } });
    const n = Object.keys(get().members).length;
    set({ peerCount: Math.max(0, n - (get().selfId ? 1 : 0)) });
  },
  removeMember: (uid) => {
    const next = { ...get().members };
    delete next[uid];
    set({ members: next, peerCount: Math.max(0, Object.keys(next).length - 1) });
  },
  pruneMembers: (olderThanMs) => {
    const now = Date.now();
    const selfId = get().selfId;
    const next = { ...get().members };
    let changed = false;
    for (const id of Object.keys(next)) {
      if (id === selfId) continue;
      if (now - next[id].updatedAt > olderThanMs) {
        delete next[id];
        changed = true;
      }
    }
    if (changed) {
      set({
        members: next,
        peerCount: Math.max(0, Object.keys(next).length - (selfId ? 1 : 0)),
      });
    }
  },
  upsertRemote: (peer) => {
    const prev = get().remotes[peer.uid];
    if (prev && peer.updatedAt < prev.updatedAt) return;
    set({ remotes: { ...get().remotes, [peer.uid]: peer } });
  },
  removeRemoteByUid: (uid) => {
    const next = { ...get().remotes };
    if (!(uid in next)) return;
    delete next[uid];
    set({ remotes: next });
  },
  setPeerCount: (n) => set({ peerCount: n }),
  pruneStale: (olderThanMs) => {
    const now = Date.now();
    const next = { ...get().remotes };
    let changed = false;
    for (const id of Object.keys(next)) {
      if (now - next[id].updatedAt > olderThanMs) {
        delete next[id];
        changed = true;
      }
    }
    if (changed) set({ remotes: next });
  },
  resetRemotes: () => set({ remotes: {}, peerCount: 0 }),
  resetSession: () =>
    set({
      mode: null,
      phase: "menu",
      roomCode: "",
      isHost: false,
      roomStarted: false,
      connected: false,
      peerCount: 0,
      selfId: null,
      members: {},
      remotes: {},
      status: "尚未連線",
    }),
}));
