"use client";

import { Button } from "@/components/ui/button";
import {
  MAX_ROOM_SIZE,
  useMultiplayerStore,
} from "@/store/multiplayer-store";
import { useExploreStore } from "@/store/explore-store";
import { useMemo, useState } from "react";

/** In-world live roster (Kahoot-style), no refresh needed. */
export function RoomPanel() {
  const mode = useMultiplayerStore((s) => s.mode);
  const roomCode = useMultiplayerStore((s) => s.roomCode);
  const connected = useMultiplayerStore((s) => s.connected);
  const status = useMultiplayerStore((s) => s.status);
  const members = useMultiplayerStore((s) => s.members);
  const remotes = useMultiplayerStore((s) => s.remotes);
  const isHost = useMultiplayerStore((s) => s.isHost);
  const selfId = useMultiplayerStore((s) => s.selfId);
  const playerName = useExploreStore((s) => s.playerName);
  const playerPos = useExploreStore((s) => s.playerPos);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(true);

  const roster = useMemo(() => {
    return Object.values(members).sort((a, b) => {
      if (a.role === "host" && b.role !== "host") return -1;
      if (b.role === "host" && a.role !== "host") return 1;
      return a.name.localeCompare(b.name, "zh-Hant");
    });
  }, [members]);

  const remoteList = Object.values(remotes);

  const gatherToClassmate = () => {
    if (!remoteList.length) return;
    // Closest classmate
    let best = remoteList[0]!;
    let bestD = Infinity;
    for (const r of remoteList) {
      const d = Math.hypot(r.x - playerPos.x, r.z - playerPos.z);
      if (d < bestD) {
        bestD = d;
        best = r;
      }
    }
    // Offset slightly so you don't stack
    const ox = (Math.random() - 0.5) * 2.2;
    const oz = (Math.random() - 0.5) * 2.2;
    const x = best.x + ox;
    const z = best.z + oz;
    useExploreStore.setState({
      teleportRequest: {
        id: 1,
        x,
        z,
        token: Date.now(),
      },
      playerPos: { x, z },
    });
  };

  if (mode === "solo" || !roomCode) return null;

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/explore?room=${roomCode}`
      : "";

  return (
    <div className="pointer-events-auto absolute left-3 top-40 w-[min(92vw,17rem)] border border-[var(--ink-muted)]/25 bg-[var(--paper-bright)]/90 text-sm shadow-md backdrop-blur-md sm:left-4 sm:top-44">
      <button
        type="button"
        className="flex w-full items-center justify-between px-3 py-2 text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="tracking-[0.2em] text-[var(--ink-green-deep)]">
          {isHost ? "主持房間" : "同遊房間"}
        </span>
        <span className="text-xs text-[var(--ink-muted)]">
          {roster.length}/{MAX_ROOM_SIZE} {open ? "▴" : "▾"}
        </span>
      </button>

      {open && (
        <div className="space-y-2 border-t border-[var(--ink-muted)]/15 px-3 py-2.5">
          <p className="text-xs leading-5 text-[var(--ink-muted)]">{status}</p>
          <p className="text-xs text-[var(--ink-green-deep)]">
            房間碼{" "}
            <span className="tracking-[0.25em] text-base font-medium">
              {roomCode}
            </span>
            {connected ? " · 即時" : ""}
          </p>
          <p className="text-[11px] leading-4 text-[var(--ink-muted)]">
            場景可見同遊 {remoteList.length} 人
          </p>

          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              className="flex-1"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(shareUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                } catch {
                  window.prompt("複製邀請連結：", shareUrl);
                }
              }}
            >
              {copied ? "已複製" : "複製連結"}
            </Button>
            <Button
              size="sm"
              className="flex-1"
              disabled={!remoteList.length}
              onClick={gatherToClassmate}
              title={
                remoteList.length
                  ? "傳送到最近的同遊身旁"
                  : "等待同遊出現在場景中"
              }
            >
              聚首
            </Button>
          </div>

          <ul className="max-h-40 space-y-1 overflow-y-auto text-xs">
            {roster.map((m) => {
              const remote = remotes[m.uid];
              const dist =
                remote && m.uid !== selfId
                  ? Math.hypot(remote.x - playerPos.x, remote.z - playerPos.z)
                  : null;
              return (
                <li key={m.uid} className="flex items-center gap-2 truncate">
                  <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full"
                    style={{ background: m.color }}
                  />
                  <span className="truncate">
                    {m.name}
                    {m.uid === selfId ? "（你）" : ""}
                  </span>
                  {m.role === "host" && (
                    <span className="text-[10px] text-[var(--seal)]">主持</span>
                  )}
                  {dist != null && (
                    <span className="ml-auto shrink-0 text-[10px] text-[var(--ink-muted)]">
                      {dist < 1 ? "身旁" : `${dist.toFixed(0)} 步`}
                    </span>
                  )}
                </li>
              );
            })}
            {roster.length === 0 && (
              <li className="text-[var(--ink-muted)]">
                {playerName}（你）· 等待同遊…
              </li>
            )}
          </ul>

          <p className="text-[10px] leading-4 text-[var(--ink-muted)]">
            看不見人時按「聚首」傳到同遊旁。
          </p>
        </div>
      )}
    </div>
  );
}
