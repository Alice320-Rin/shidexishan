"use client";

import { LandscapeBg } from "@/components/landscape-bg";
import { LevelPanel } from "@/components/level-panel";
import { Lobby } from "@/components/lobby";
import { Scoreboard } from "@/components/scoreboard";
import { Button } from "@/components/ui/button";
import { XishanMap } from "@/components/xishan-map";
import { GUIDE_SCRIPT, LEVELS } from "@/lib/game-data";
import { useGameStore } from "@/store/game-store";
import { Map, Sparkles } from "lucide-react";

export function GameApp() {
  const {
    role,
    phase,
    setRole,
    setPhase,
    guides,
    currentLevelId,
    goLevel,
    groupTeamId,
    teams,
  } = useGameStore();

  const groupTeam = teams.find((t) => t.id === groupTeamId);
  const level = LEVELS.find((l) => l.id === currentLevelId);

  if (role === "lobby") {
    return (
      <LandscapeBg>
        <Lobby />
      </LandscapeBg>
    );
  }

  return (
    <LandscapeBg>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-3 py-4 sm:px-6 sm:py-6">
        <header className="flex flex-wrap items-center justify-between gap-3 border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/80 px-3 py-3 backdrop-blur-sm sm:px-4">
          <div>
            <p className="text-[10px] tracking-[0.35em] text-[var(--ink-muted)] sm:text-xs">
              始得西山宴遊記 · 課堂 RPG
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-xl tracking-[0.15em] text-[var(--ink-green-deep)] sm:text-2xl">
              {role === "host" && `主持台 · ${guides[0]} × ${guides[1]}`}
              {role === "group" && `小組探索 · ${groupTeam?.name ?? "未選組"}`}
              {role === "teacher" && "教師計分板"}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {(role === "host" || role === "group") && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPhase("map")}
              >
                <Map className="h-4 w-4" />
                遊蹤圖
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => setRole("lobby")}>
              返回大廳
            </Button>
          </div>
        </header>

        {role === "teacher" ? (
          <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
            <Scoreboard editable />
            <section className="border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/85 p-4 sm:p-5">
              <h2 className="font-[family-name:var(--font-display)] text-xl tracking-[0.15em] text-[var(--ink-green-deep)]">
                巡視提示
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-7">
                <li>· 討論是否緊扣關鍵句與課文語境？</li>
                <li>· 搶答後可追問：為何不是其他選項？</li>
                <li>· 職業解鎖時，請組員說出「課文→特質→職業」的連結。</li>
                <li>· 建議每關正確搶答 +2，補充發言 +1。</li>
              </ul>
              <div className="mt-4 space-y-2">
                {LEVELS.map((l) => (
                  <div
                    key={l.id}
                    className="flex items-start justify-between gap-2 border border-[var(--ink-muted)]/15 px-3 py-2 text-sm"
                  >
                    <span>
                      第{l.id}關 {l.title}
                      <span className="mt-0.5 block text-[var(--ink-muted)]">
                        {l.focusPhrase} → {l.career.title}
                      </span>
                    </span>
                    <Sparkles className="mt-1 h-4 w-4 shrink-0 text-[var(--seal)]" />
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="grid flex-1 gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-4">
              {(phase === "map" || phase === "complete") && (
                <>
                  <XishanMap
                    onSelectLevel={(id) => {
                      goLevel(id);
                    }}
                  />
                  {role === "host" && (
                    <div className="border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/85 p-4 text-sm leading-7">
                      <p className="tracking-[0.2em] text-[var(--ink-green)]">
                        導遊台詞
                      </p>
                      <p className="mt-2">
                        {phase === "complete"
                          ? GUIDE_SCRIPT.closing
                          : GUIDE_SCRIPT.between}
                      </p>
                      <p className="mt-2 text-[var(--ink-muted)]">
                        建議流程：點據點 → 讀原文 → 討論兩分鐘 → 搶答計分 → 解鎖職業。小組舉手／響鈴後，由主持或教師加分。
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {LEVELS.map((l) => (
                          <Button
                            key={l.id}
                            size="sm"
                            variant={
                              currentLevelId === l.id ? "primary" : "secondary"
                            }
                            onClick={() => goLevel(l.id)}
                          >
                            第{l.id}關
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                  {role === "group" && (
                    <p className="border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/85 px-4 py-3 text-sm leading-7 text-[var(--ink-muted)]">
                      點選已解鎖據點進入關卡。搶答時請注視投影／黑板，並按下「搶答響鈴」。
                    </p>
                  )}
                </>
              )}

              {phase !== "map" && <LevelPanel />}
            </div>

            <aside className="space-y-4">
              <Scoreboard compact />
              {level && phase !== "map" && (
                <div className="border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/85 p-4">
                  <p className="text-xs tracking-[0.3em] text-[var(--ink-muted)]">
                    本關職業線索
                  </p>
                  <p className="mt-2 font-[family-name:var(--font-display)] text-xl tracking-[0.12em] text-[var(--seal)]">
                    {level.career.title}
                  </p>
                  <p className="mt-1 text-sm text-[var(--ink-green-deep)]">
                    {level.career.traits}
                  </p>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </LandscapeBg>
  );
}
