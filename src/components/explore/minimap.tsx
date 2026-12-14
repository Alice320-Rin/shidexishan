"use client";

import { LEVELS } from "@/lib/game-data";
import { WORLD_HALF } from "@/lib/terrain";
import { LANDMARK_WORLD, useExploreStore } from "@/store/explore-store";
import { useMultiplayerStore } from "@/store/multiplayer-store";

/** Convert world xz to minimap percent */
function toMap(x: number, z: number) {
  return {
    left: ((x + WORLD_HALF) / (WORLD_HALF * 2)) * 100,
    top: ((z + WORLD_HALF) / (WORLD_HALF * 2)) * 100,
  };
}

export function Minimap() {
  const playerPos = useExploreStore((s) => s.playerPos);
  const unlocked = useExploreStore((s) => s.unlocked);
  const cleared = useExploreStore((s) => s.cleared);
  const nearby = useExploreStore((s) => s.nearbyLandmark);
  const requestTeleport = useExploreStore((s) => s.requestTeleport);
  const activeLandmark = useExploreStore((s) => s.activeLandmark);
  const remotes = useMultiplayerStore((s) => s.remotes);

  if (activeLandmark) return null;

  const player = toMap(playerPos.x, playerPos.z);
  const remoteList = Object.values(remotes);

  return (
    <div className="pointer-events-auto absolute bottom-5 right-3 w-[148px] select-none sm:bottom-8 sm:right-5 sm:w-[180px]">
      <div className="overflow-hidden rounded-sm border border-[var(--ink-muted)]/30 bg-[var(--paper-bright)]/90 shadow-md backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-[var(--ink-muted)]/15 px-2 py-1">
          <span className="text-[10px] tracking-[0.2em] text-[var(--ink-muted)]">
            西山小地圖
          </span>
          <span className="text-[9px] text-[var(--ink-muted)]">點選傳送</span>
        </div>
        <div
          className="relative aspect-square bg-[linear-gradient(165deg,#cfe5d9,#e8f4ef_50%,#b8d4c4)]"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 58% 28%, rgba(90,120,100,0.35), transparent 40%), linear-gradient(165deg,#cfe5d9,#e8f4ef 55%,#b8d4c4)",
          }}
        >
          {/* path polyline */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden>
            <polyline
              fill="none"
              stroke="rgba(140,120,80,0.55)"
              strokeWidth="1.2"
              strokeDasharray="2 1.5"
              points={LANDMARK_WORLD.map((lm) => {
                const p = toMap(lm.position[0], lm.position[2]);
                return `${p.left},${p.top}`;
              }).join(" ")}
            />
          </svg>

          {LANDMARK_WORLD.map((lm) => {
            const p = toMap(lm.position[0], lm.position[2]);
            const open = unlocked.includes(lm.id);
            const done = cleared.includes(lm.id);
            const isNear = nearby === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                disabled={!open}
                title={
                  open
                    ? `傳送到${lm.label}`
                    : `${lm.label}（未解鎖）`
                }
                onClick={() => requestTeleport(lm.id)}
                className="absolute z-[2] -translate-x-1/2 -translate-y-1/2 rounded-full border text-[9px] font-medium leading-none transition disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  left: `${p.left}%`,
                  top: `${p.top}%`,
                  width: isNear ? 18 : 14,
                  height: isNear ? 18 : 14,
                  background: done
                    ? "#c4a574"
                    : open
                      ? "#2f6f5e"
                      : "#9aaa9f",
                  color: "#fff",
                  borderColor: isNear ? "#fff" : "rgba(255,255,255,0.5)",
                  boxShadow: isNear ? "0 0 0 2px rgba(47,111,94,0.45)" : undefined,
                }}
              >
                {lm.id}
              </button>
            );
          })}

          {/* classmates */}
          {remoteList.map((r) => {
            const p = toMap(r.x, r.z);
            return (
              <div
                key={r.uid}
                className="absolute z-[3] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-white/80"
                style={{
                  left: `${p.left}%`,
                  top: `${p.top}%`,
                  background: r.color,
                }}
                title={r.name}
              />
            );
          })}

          {/* player marker */}
          <div
            className="absolute z-[4] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#a65d4e] shadow ring-2 ring-white"
            style={{ left: `${player.left}%`, top: `${player.top}%` }}
            title="你的位置"
          />
        </div>
        <ul className="max-h-24 space-y-0.5 overflow-y-auto px-2 py-1.5 text-[10px] leading-4">
          {LEVELS.map((l) => {
            const open = unlocked.includes(l.id);
            const done = cleared.includes(l.id);
            return (
              <li key={l.id}>
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => requestTeleport(l.id)}
                  className={`w-full truncate text-left disabled:opacity-40 ${
                    done
                      ? "text-[var(--seal)]"
                      : open
                        ? "text-[var(--ink-green-deep)]"
                        : "text-[var(--ink-muted)]"
                  }`}
                >
                  {done ? "●" : open ? "○" : "·"} {l.mapLabel}
                  {open ? " · 傳送" : ""}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
