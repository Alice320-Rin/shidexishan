"use client";

import { Button } from "@/components/ui/button";
import { useExploreStore } from "@/store/explore-store";
import {
  MAX_ROOM_SIZE,
  makeRoomCode,
  useMultiplayerStore,
} from "@/store/multiplayer-store";
import { useEffect, useMemo, useState } from "react";

function syncUrl(room: string | null) {
  const url = new URL(window.location.href);
  if (room) url.searchParams.set("room", room);
  else url.searchParams.delete("room");
  window.history.replaceState({}, "", url.toString());
}

/**
 * Kahoot-style entry: solo / host / join, then live lobby roster.
 */
export function ExploreLobby() {
  const playerName = useExploreStore((s) => s.playerName);
  const setName = useExploreStore((s) => s.setName);
  const comfortMode = useExploreStore((s) => s.comfortMode);
  const setComfortMode = useExploreStore((s) => s.setComfortMode);
  const dismissIntro = useExploreStore((s) => s.dismissIntro);

  const mode = useMultiplayerStore((s) => s.mode);
  const phase = useMultiplayerStore((s) => s.phase);
  const roomCode = useMultiplayerStore((s) => s.roomCode);
  const isHost = useMultiplayerStore((s) => s.isHost);
  const members = useMultiplayerStore((s) => s.members);
  const status = useMultiplayerStore((s) => s.status);
  const connected = useMultiplayerStore((s) => s.connected);
  const selfId = useMultiplayerStore((s) => s.selfId);
  const setMode = useMultiplayerStore((s) => s.setMode);
  const setPhase = useMultiplayerStore((s) => s.setPhase);
  const setRoomCode = useMultiplayerStore((s) => s.setRoomCode);
  const setIsHost = useMultiplayerStore((s) => s.setIsHost);
  const setRoomStarted = useMultiplayerStore((s) => s.setRoomStarted);
  const setStatus = useMultiplayerStore((s) => s.setStatus);
  const resetSession = useMultiplayerStore((s) => s.resetSession);

  const [joinDraft, setJoinDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState<"name" | "choose">("name");

  const roster = useMemo(() => {
    return Object.values(members).sort((a, b) => {
      if (a.role === "host" && b.role !== "host") return -1;
      if (b.role === "host" && a.role !== "host") return 1;
      return a.name.localeCompare(b.name, "zh-Hant");
    });
  }, [members]);

  // Prefill join from URL and jump to choose step
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("room")?.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (fromUrl && fromUrl.length >= 4) {
      setJoinDraft(fromUrl);
      setStep("choose");
    }
  }, []);

  const shareUrl =
    typeof window !== "undefined" && roomCode
      ? `${window.location.origin}/explore?room=${roomCode}`
      : "";

  const startSolo = () => {
    setMode("solo");
    setIsHost(false);
    setRoomCode("");
    setPhase("playing");
    setRoomStarted(true);
    syncUrl(null);
    dismissIntro();
  };

  const startHost = () => {
    const code = makeRoomCode();
    setMode("host");
    setIsHost(true);
    setRoomStarted(true);
    setRoomCode(code);
    setPhase("lobby");
    syncUrl(code);
    setStatus("輸入邀請碼碼即可結伴同遊");
  };

  const startJoin = (code: string) => {
    const cleaned = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (cleaned.length < 4) {
      setStatus("請輸入至少 4 位的房間碼");
      return;
    }
    setMode("join");
    setIsHost(false);
    setRoomStarted(true);
    setRoomCode(cleaned);
    setPhase("playing");
    syncUrl(cleaned);
    setStatus("已加入，正在進入西山…");
    // Join = play immediately (no waiting for host)
    dismissIntro();
  };

  const enterWorld = () => {
    setRoomStarted(true);
    setPhase("playing");
    dismissIntro();
  };

  const leaveLobby = () => {
    resetSession();
    syncUrl(null);
    setStep("choose");
    setJoinDraft("");
  };

  // Host-only lobby: show PIN + live roster, then enter anytime
  if (phase === "lobby" && mode === "host") {
    return (
      <div
        className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-[var(--sky)]/92 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lobby-title"
      >
        <div className="pointer-events-auto w-full max-w-xl border border-[var(--ink-muted)]/25 bg-[var(--paper-bright)] p-5 text-center sm:p-8">
          <p className="text-sm tracking-[0.35em] text-[var(--ink-muted)]">
            主持人大廳
          </p>
          <h1
            id="lobby-title"
            className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-[0.15em] text-[var(--ink-green-deep)]"
          >
            房間碼
          </h1>
          <p className="mt-3 font-[family-name:var(--font-display)] text-5xl tracking-[0.35em] text-[var(--ink-green-deep)] sm:text-6xl">
            {roomCode}
          </p>
          <p className="mt-2 text-xs text-[var(--ink-muted)]">{status}</p>
          <p className="mt-1 text-sm text-[var(--ink-green-deep)]">
            {roster.length} / {MAX_ROOM_SIZE} 人
            {connected ? " · 即時更新中" : " · 連線中…"}
          </p>
          <p className="mt-2 text-sm leading-6 text-[var(--ink)]/80">
            同學輸入此碼後會立刻進入西山。
          </p>

          <div className="mt-4 max-h-48 overflow-y-auto rounded-sm border border-[var(--ink-muted)]/20 bg-[var(--mist)]/40 px-3 py-2 text-left">
            {roster.length === 0 ? (
              <p className="py-3 text-center text-sm text-[var(--ink-muted)]">
                等待同伴加入…
              </p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {roster.map((m) => (
                  <li key={m.uid} className="flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: m.color }}
                    />
                    <span className="truncate">{m.name}</span>
                    {m.role === "host" && (
                      <span className="text-[10px] tracking-wider text-[var(--seal)]">
                        主持
                      </span>
                    )}
                    {m.uid === selfId && (
                      <span className="text-[10px] text-[var(--ink-muted)]">
                        （你）
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button
              size="lg"
              className="min-h-12 min-w-[10rem]"
              onClick={enterWorld}
            >
              進入西山
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={async () => {
                if (!shareUrl) return;
                try {
                  await navigator.clipboard.writeText(shareUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                } catch {
                  window.prompt("複製邀請連結：", shareUrl);
                }
              }}
            >
              {copied ? "已複製連結" : "複製邀請連結"}
            </Button>
            <Button size="sm" variant="ghost" onClick={leaveLobby}>
              返回
            </Button>
          </div>

          <p className="mt-4 text-[10px] leading-4 text-[var(--ink-muted)]">
            同學：探索頁 →「加入房間」→ 輸入上方房間碼 → 開始遊玩。
          </p>
        </div>
      </div>
    );
  }

  // Menu
  return (
    <div
      className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-[var(--sky)]/90 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="explore-intro-title"
    >
      <div className="pointer-events-auto w-full max-w-lg border border-[var(--ink-muted)]/25 bg-[var(--paper-bright)] p-6 text-center sm:p-8">
        <p className="text-sm tracking-[0.35em] text-[var(--ink-muted)]">
          第三人稱 · 西山探索
        </p>
        <h1
          id="explore-intro-title"
          className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-[0.15em] text-[var(--ink-green-deep)] sm:text-4xl"
        >
          始得西山宴遊記
        </h1>

        {step === "name" && (
          <>
            <p className="mt-4 text-sm leading-7 text-[var(--ink)]/85">
              先取一個角色名再漫遊西山吧！
            </p>
            <label className="mt-4 block text-left text-sm text-[var(--ink-muted)]">
              角色名
              <input
                className="mt-1 w-full border border-[var(--ink-muted)]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--ink-green)]"
                value={playerName}
                autoFocus
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => setName(e.target.value)}
                onFocus={(e) => e.currentTarget.select()}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setStep("choose");
                }}
              />
            </label>
            <label className="mt-3 flex cursor-pointer items-start gap-2 rounded-sm border border-[var(--ink-green)]/25 bg-[var(--mist)]/50 px-3 py-3 text-left text-sm leading-6">
              <input
                type="checkbox"
                className="mt-1"
                checked={comfortMode}
                onChange={(e) => setComfortMode(e.target.checked)}
              />
              <span>
                <span className="font-medium text-[var(--ink-green-deep)]">
                  舒適模式（建議開啟）
                </span>
                <span className="mt-0.5 block text-[var(--ink-muted)]">
                  較高俯視鏡頭、放慢移動，減輕眩暈。
                </span>
              </span>
            </label>
            <Button
              type="button"
              className="mt-5 min-h-12 min-w-[10rem]"
              size="lg"
              onClick={() => setStep("choose")}
            >
              下一步
            </Button>
          </>
        )}

        {step === "choose" && (
          <>
            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              你好，{playerName || "遊山書生"}
            </p>
            <div className="mt-5 grid gap-3 text-left">
              <button
                type="button"
                className="border border-[var(--ink-muted)]/25 px-4 py-3 transition hover:border-[var(--ink-green)] hover:bg-[var(--mist)]/50"
                onClick={startSolo}
              >
                <span className="block font-[family-name:var(--font-display)] text-lg tracking-[0.12em] text-[var(--ink-green-deep)]">
                  獨自遊玩
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--ink-muted)]">
                  獨自探索西山
                </span>
              </button>
              <button
                type="button"
                className="border border-[var(--ink-green)]/35 bg-[var(--mist)]/40 px-4 py-3 transition hover:border-[var(--ink-green)]"
                onClick={startHost}
              >
                <span className="block font-[family-name:var(--font-display)] text-lg tracking-[0.12em] text-[var(--ink-green-deep)]">
                  我是主持人 · 邀請新同伴遊玩
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--ink-muted)]">
                  產生房間碼，即時看到同伴加入（最多 {MAX_ROOM_SIZE} 人）
                </span>
              </button>
              <div className="border border-[var(--ink-muted)]/25 px-4 py-3">
                <span className="block font-[family-name:var(--font-display)] text-lg tracking-[0.12em] text-[var(--ink-green-deep)]">
                  加入房間
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--ink-muted)]">
                  輸入房間碼後立刻開始西山之旅
                </span>
                <div className="mt-2 flex gap-2">
                  <input
                    value={joinDraft}
                    onChange={(e) =>
                      setJoinDraft(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                      )
                    }
                    placeholder="房間碼"
                    maxLength={8}
                    className="min-w-0 flex-1 border border-[var(--ink-muted)]/30 bg-transparent px-3 py-2 tracking-[0.25em] outline-none focus:border-[var(--ink-green)]"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") startJoin(joinDraft);
                    }}
                  />
                  <Button
                    type="button"
                    onClick={() => startJoin(joinDraft)}
                  >
                    立刻加入
                  </Button>
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-4"
              onClick={() => setStep("name")}
            >
              返回改名
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

