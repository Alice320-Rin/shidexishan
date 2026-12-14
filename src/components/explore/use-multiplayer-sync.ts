"use client";

import { useEffect, useRef } from "react";
import { useExploreStore } from "@/store/explore-store";
import {
  MAX_ROOM_SIZE,
  colorForPeer,
  useMultiplayerStore,
} from "@/store/multiplayer-store";
import { terrainHeight } from "@/lib/terrain";

function makeSessionUid() {
  try {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  } catch {
    return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }
}

type Snap = {
  members?: Array<{
    uid: string;
    name: string;
    role: "host" | "player";
    updatedAt: number;
  }>;
  poses?: Array<{
    uid: string;
    name: string;
    x: number;
    y: number;
    z: number;
    yaw: number;
    updatedAt: number;
  }>;
};

/**
 * HTTPS room sync via Next.js API (server bridges MQTT).
 * Works across school networks that block public MQTT WebSockets.
 */
export function useMultiplayerSync() {
  const mode = useMultiplayerStore((s) => s.mode);
  const roomCode = useMultiplayerStore((s) => s.roomCode);
  const isHost = useMultiplayerStore((s) => s.isHost);
  const playerName = useExploreStore((s) => s.playerName);
  const uidRef = useRef<string>("");
  const aliveRef = useRef(false);

  const enabled =
    (mode === "host" || mode === "join") && Boolean(roomCode);

  useEffect(() => {
    if (!enabled || !roomCode) return;

    let alive = true;
    aliveRef.current = true;
    const uid = makeSessionUid();
    uidRef.current = uid;

    const mp = useMultiplayerStore.getState();
    mp.setStatus("連線中…");
    mp.resetRemotes();
    useMultiplayerStore.setState({ members: {} });
    mp.upsertMember({
      uid,
      name: useExploreStore.getState().playerName || "遊山書生",
      color: colorForPeer(uid),
      role: isHost ? "host" : "player",
      updatedAt: Date.now(),
    });
    mp.setConnected(false, uid);

    const applySnap = (snap: Snap) => {
      if (!alive) return;
      const store = useMultiplayerStore.getState();
      const seen = new Set<string>();
      for (const m of snap.members || []) {
        if (m.uid === uid) continue;
        seen.add(m.uid);
        const count = Object.keys(store.members).length;
        if (!store.members[m.uid] && count >= MAX_ROOM_SIZE) continue;
        store.upsertMember({
          uid: m.uid,
          name: m.name || "同遊書生",
          color: colorForPeer(m.uid),
          role: m.role === "host" ? "host" : "player",
          updatedAt: m.updatedAt || Date.now(),
        });
      }
      for (const p of snap.poses || []) {
        if (p.uid === uid) continue;
        seen.add(p.uid);
        const y =
          typeof p.y === "number" && Number.isFinite(p.y)
            ? p.y
            : terrainHeight(p.x, p.z) + 0.95;
        store.upsertMember({
          uid: p.uid,
          name: p.name || store.members[p.uid]?.name || "同遊書生",
          color: colorForPeer(p.uid),
          role: store.members[p.uid]?.role === "host" ? "host" : "player",
          updatedAt: Date.now(),
        });
        store.upsertRemote({
          uid: p.uid,
          peerId: `http:${p.uid}`,
          name: p.name || "同遊書生",
          x: p.x,
          y,
          z: p.z,
          yaw: p.yaw || 0,
          color: colorForPeer(p.uid),
          updatedAt: Date.now(),
        });
      }
      // Drop members that disappeared from snapshot (except self)
      for (const id of Object.keys(store.members)) {
        if (id === uid) continue;
        if (!seen.has(id)) {
          // Keep briefly — snapshot may be partial on cold start
        }
      }
      store.pruneMembers(25000);
      store.pruneStale(20000);
    };

    const post = async (extra: Record<string, unknown> = {}) => {
      const role = useMultiplayerStore.getState().isHost ? "host" : "player";
      const name = useExploreStore.getState().playerName || "遊山書生";
      const pos = useExploreStore.getState().playerPos;
      const body = {
        type: "pose",
        uid,
        name,
        role,
        x: pos.x,
        y: terrainHeight(pos.x, pos.z) + 0.95,
        z: pos.z,
        yaw: useExploreStore.getState().playerYaw,
        ...extra,
      };
      const res = await fetch(`/api/room/${encodeURIComponent(roomCode)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`room post ${res.status}`);
      const snap = (await res.json()) as Snap;
      applySnap(snap);
      return snap;
    };

    const pull = async () => {
      const res = await fetch(`/api/room/${encodeURIComponent(roomCode)}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`room get ${res.status}`);
      const snap = (await res.json()) as Snap;
      applySnap(snap);
      return snap;
    };

    void (async () => {
      try {
        await post({ type: "hello" });
        if (!alive) return;
        useMultiplayerStore.getState().setConnected(true, uid);
        const role = useMultiplayerStore.getState().isHost ? "host" : "player";
        useMultiplayerStore
          .getState()
          .setStatus(
            role === "host"
              ? "主持中 · 同學加入後會即時出現"
              : "已加入房間 · 可直接遊山",
          );
      } catch (e) {
        console.warn("[multiplayer] room sync failed", e);
        if (alive) {
          useMultiplayerStore
            .getState()
            .setStatus("連線失敗，請檢查網路後重新加入");
        }
      }
    })();

    const beat = window.setInterval(() => {
      if (!alive) return;
      void post().then(() => {
        const store = useMultiplayerStore.getState();
        const n = Object.keys(store.members).length;
        const remotes = Object.keys(store.remotes).length;
        store.setStatus(
          store.isHost
            ? `主持中 · ${n} 人在房 · 可見 ${remotes} 位同遊`
            : `同遊共 ${n} 人 · 可見 ${remotes} 位`,
        );
      }).catch(() => {
        useMultiplayerStore.getState().setStatus("同步中斷，重試中…");
        void pull().catch(() => undefined);
      });
    }, 700);

    return () => {
      alive = false;
      aliveRef.current = false;
      window.clearInterval(beat);
      const byeUid = uidRef.current;
      if (byeUid) {
        void fetch(`/api/room/${encodeURIComponent(roomCode)}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ type: "bye", uid: byeUid }),
          keepalive: true,
        }).catch(() => undefined);
      }
      useMultiplayerStore.getState().setConnected(false, null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, roomCode, mode]);

  // Keep name updates flowing
  useEffect(() => {
    if (!enabled || !playerName) return;
    /* name is read live in post() */
  }, [enabled, playerName]);
}
