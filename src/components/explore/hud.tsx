"use client";

import { Button } from "@/components/ui/button";
import { KEY_MAP, useControlStore } from "@/components/explore/controls";
import { LEVELS } from "@/lib/game-data";
import { LANDMARK_WORLD, useExploreStore } from "@/store/explore-store";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { QuizOverlay } from "@/components/explore/quiz-overlay";
import { Minimap } from "@/components/explore/minimap";
import { RoomPanel } from "@/components/explore/room-panel";
import { ExploreLobby } from "@/components/explore/explore-lobby";
import { useMultiplayerStore } from "@/store/multiplayer-store";
import { useAudioStore } from "@/store/audio-store";

function VirtualJoystick() {
  const setStick = useControlStore((s) => s.setStick);
  const resetStick = useControlStore((s) => s.resetStick);
  const baseRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const updateFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let x = (clientX - cx) / (rect.width / 2);
      let y = (clientY - cy) / (rect.height / 2);
      const len = Math.hypot(x, y);
      if (len > 1) {
        x /= len;
        y /= len;
      }
      setStick(x, y);
      const knob = el.querySelector("[data-knob]") as HTMLDivElement | null;
      if (knob) {
        knob.style.transform = `translate(${x * 28}px, ${y * 28}px)`;
      }
    },
    [setStick],
  );

  return (
    <div
      ref={baseRef}
      className="relative h-28 w-28 touch-none rounded-full border border-white/40 bg-black/25 backdrop-blur-sm sm:h-32 sm:w-32"
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromEvent(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        updateFromEvent(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        dragging.current = false;
        resetStick();
        const knob = baseRef.current?.querySelector(
          "[data-knob]",
        ) as HTMLDivElement | null;
        if (knob) knob.style.transform = "translate(0px, 0px)";
      }}
      onPointerCancel={() => {
        dragging.current = false;
        resetStick();
      }}
    >
      <div
        data-knob
        className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70 shadow transition-transform"
      />
    </div>
  );
}

/** Drag pad to orbit + zoom camera */
function LookPad() {
  const addLook = useControlStore((s) => s.addLook);
  const addZoom = useControlStore((s) => s.addZoom);
  const resetLook = useControlStore((s) => s.resetLook);
  const zoom = useControlStore((s) => s.zoom);
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="relative h-28 w-28 touch-none rounded-full border border-white/40 bg-black/20 backdrop-blur-sm sm:h-32 sm:w-32"
        onPointerDown={(e) => {
          dragging.current = true;
          last.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragging.current) return;
          const dx = e.clientX - last.current.x;
          const dy = e.clientY - last.current.y;
          last.current = { x: e.clientX, y: e.clientY };
          addLook(-dx * 0.008, dy * 0.006);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
      >
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="text-[10px] tracking-wider text-white/85 drop-shadow">
            拖曳轉視角
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="rounded-sm bg-black/35 px-2.5 py-1 text-sm text-white/90 backdrop-blur-sm"
          onClick={() => addZoom(-0.12)}
          title="拉近"
        >
          ＋
        </button>
        <span className="min-w-10 text-center text-[10px] text-white/75">
          {Math.round(100 / zoom)}%
        </span>
        <button
          type="button"
          className="rounded-sm bg-black/35 px-2.5 py-1 text-sm text-white/90 backdrop-blur-sm"
          onClick={() => addZoom(0.12)}
          title="拉遠"
        >
          －
        </button>
      </div>
      <button
        type="button"
        className="rounded-sm bg-black/30 px-2 py-0.5 text-[10px] text-white/80 backdrop-blur-sm"
        onClick={() => resetLook()}
      >
        重置視角
      </button>
    </div>
  );
}

export function ExploreHud() {
  const setKey = useControlStore((s) => s.setKey);
  const nearby = useExploreStore((s) => s.nearbyLandmark);
  const openLandmark = useExploreStore((s) => s.openLandmark);
  const unlocked = useExploreStore((s) => s.unlocked);
  const cleared = useExploreStore((s) => s.cleared);
  const careers = useExploreStore((s) => s.careers);
  const score = useExploreStore((s) => s.score);
  const playerName = useExploreStore((s) => s.playerName);
  const showIntro = useExploreStore((s) => s.showIntro);
  const showEnding = useExploreStore((s) => s.showEnding);
  const comfortMode = useExploreStore((s) => s.comfortMode);
  const setComfortMode = useExploreStore((s) => s.setComfortMode);
  const resetExplore = useExploreStore((s) => s.resetExplore);
  const activeLandmark = useExploreStore((s) => s.activeLandmark);
  const muted = useAudioStore((s) => s.muted);
  const toggleMuted = useAudioStore((s) => s.toggleMuted);

  useEffect(() => {
    const isTypingTarget = (t: EventTarget | null) => {
      if (!(t instanceof HTMLElement)) return false;
      const tag = t.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        t.isContentEditable
      );
    };

    const down = (e: KeyboardEvent) => {
      if (showIntro || showEnding || isTypingTarget(e.target)) return;
      const k = KEY_MAP[e.code];
      if (!k) return;
      e.preventDefault();
      setKey(k, true);
      if (k === "interact" && nearby && !activeLandmark) {
        openLandmark(nearby);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const k = KEY_MAP[e.code];
      if (!k) return;
      setKey(k, false);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [setKey, nearby, openLandmark, activeLandmark, showIntro, showEnding]);

  const nearbyMeta = LANDMARK_WORLD.find((l) => l.id === nearby);
  const nearbyLevel = LEVELS.find((l) => l.id === nearby);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-20">
        {/* top bar */}
        <div className="pointer-events-auto flex items-start justify-between gap-3 p-3 sm:p-4">
          <div className="border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/85 px-3 py-2 backdrop-blur-md">
            <p className="text-[10px] tracking-[0.3em] text-[var(--ink-muted)]">
              西山·探索
            </p>
            <p className="font-[family-name:var(--font-display)] text-lg tracking-[0.12em] text-[var(--ink-green-deep)]">
              {playerName}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              悟境 {cleared.length}/5 · 積分 {score}
            </p>
            <button
              type="button"
              className="mt-1.5 text-left text-xs tracking-[0.12em] text-[var(--ink-green-deep)] underline-offset-2 hover:underline"
              onClick={() => toggleMuted()}
              aria-pressed={!muted}
              title="《青山入畫》背景音樂開關"
            >
              {muted ? "音樂 · 關" : "音樂 · 開"}
            </button>
          </div>
          <div className="mr-2 flex flex-col items-end gap-2 sm:mr-8">
            <Button
              size="sm"
              variant={comfortMode ? "primary" : "secondary"}
              className="pointer-events-auto"
              onClick={() => setComfortMode(!comfortMode)}
              aria-pressed={comfortMode}
              title="降低鏡頭晃動與眩暈感"
            >
              {comfortMode ? "舒適模式 · 開" : "舒適模式 · 關"}
            </Button>
            <Link
              href="/"
              className="pointer-events-auto border border-[var(--ink-muted)]/25 bg-[var(--paper-bright)]/85 px-3 py-2 text-sm backdrop-blur-md"
            >
              返回大廳
            </Link>
            <Button
              size="sm"
              variant="ghost"
              className="pointer-events-auto bg-[var(--paper-bright)]/70"
              onClick={() => {
                if (confirm("重置探索進度？")) resetExplore();
              }}
            >
              重置
            </Button>
          </div>
        </div>

        {/* comfort vignette: gentle edge frame reduces vection */}
        {comfortMode && !showIntro && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 52%, rgba(30,60,50,0.22) 100%)",
            }}
            aria-hidden
          />
        )}

        {/* quest tracker — desktop only; minimap covers mobile */}
        <div className="pointer-events-auto absolute right-3 top-24 hidden w-44 border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/80 p-3 backdrop-blur-md lg:block">
          <p className="mb-2 text-xs tracking-[0.25em] text-[var(--ink-muted)]">
            遊蹤
          </p>
          <ul className="space-y-1.5 text-sm">
            {LEVELS.map((l) => {
              const done = cleared.includes(l.id);
              const open = unlocked.includes(l.id);
              return (
                <li
                  key={l.id}
                  className={
                    done
                      ? "text-[var(--seal)]"
                      : open
                        ? "text-[var(--ink-green-deep)]"
                        : "text-[var(--ink-muted)]/60"
                  }
                >
                  {done ? "●" : open ? "○" : "·"} {l.mapLabel}
                  {careers.includes(l.id) ? ` · ${l.career.title}` : ""}
                </li>
              );
            })}
          </ul>
        </div>

        {!showIntro && !showEnding && <Minimap />}
        {!showIntro && !showEnding && <RoomPanel />}

        {/* interact prompt */}
        {nearby && !activeLandmark && !showIntro && !showEnding && (
          <div className="pointer-events-auto absolute bottom-36 left-1/2 w-[min(92vw,24rem)] -translate-x-1/2 border border-[var(--ink-green)]/30 bg-[var(--paper-bright)]/92 p-3 text-center backdrop-blur-md sm:bottom-28">
            <p className="font-[family-name:var(--font-display)] text-xl tracking-[0.12em] text-[var(--ink-green-deep)]">
              {nearbyMeta?.label}
            </p>
            <p className="text-sm text-[var(--ink-muted)]">
              {nearbyLevel?.focusPhrase} · 靠近可對話答題
            </p>
            <Button
              className="mt-2"
              size="sm"
              onClick={() => openLandmark(nearby)}
            >
              互動（E / 空白鍵）
            </Button>
          </div>
        )}

        {/* controls */}
        {!activeLandmark && !showIntro && !showEnding && (
          <div className="pointer-events-auto absolute bottom-5 left-4 flex items-end gap-3 sm:bottom-8 sm:left-8">
            <div>
              <VirtualJoystick />
              <p className="mt-2 text-center text-[10px] tracking-wider text-white/80 drop-shadow">
                拖曳移動 · WASD
              </p>
            </div>
            <div>
              <LookPad />
              <p className="mt-1 text-center text-[10px] tracking-wider text-white/80 drop-shadow">
                , . 轉向 · 滾輪縮放
              </p>
            </div>
          </div>
        )}
      </div>

      <QuizOverlay />

      {showIntro && <ExploreLobby />}

      {showEnding && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <div className="max-w-lg border border-[var(--ink-green)]/30 bg-[var(--paper-bright)] p-6 text-center sm:p-8">
            <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-[0.15em] text-[var(--ink-green-deep)]">
              遊於是乎始
            </h2>
            <p className="mt-4 text-sm leading-8 sm:text-base">
              五關已竟。從「恒惴慄」走到「心凝形釋」，你既讀懂西山，也收集了五種生涯印記。
            </p>
            <ul className="mt-4 space-y-1 text-left text-sm">
              {LEVELS.filter((l) => careers.includes(l.id)).map((l) => (
                <li key={l.id} className="text-[var(--seal)]">
                  {l.focusPhrase} → {l.career.title}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button
                variant="secondary"
                onClick={() =>
                  useExploreStore.setState({ showEnding: false })
                }
              >
                繼續逛山
              </Button>
              <Button
                onClick={() => {
                  useMultiplayerStore.getState().resetSession();
                  resetExplore();
                }}
              >
                再遊一次
              </Button>
              <Link href="/">
                <Button variant="ghost">回大廳</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
