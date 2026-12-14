"use client";

import { LEVELS } from "@/lib/game-data";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/game-store";
import { Button } from "@/components/ui/button";
import { Minus, Plus, RotateCcw } from "lucide-react";

type Props = {
  editable?: boolean;
  compact?: boolean;
};

export function Scoreboard({ editable, compact }: Props) {
  const { teams, awardPoints, resetGame, role } = useGameStore();
  const ranked = [...teams].sort((a, b) => b.score - a.score);

  return (
    <section
      className={cn(
        "border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/85 backdrop-blur-sm",
        compact ? "p-3" : "p-4 sm:p-5",
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-[family-name:var(--font-display)] text-xl tracking-[0.15em] text-[var(--ink-green-deep)] sm:text-2xl">
          積分榜
        </h2>
        {(editable || role === "teacher" || role === "host") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirm("確定重置整場遊戲分數與進度？")) resetGame();
            }}
            className="text-[var(--ink-muted)]"
          >
            <RotateCcw className="h-4 w-4" />
            重置
          </Button>
        )}
      </div>

      <ul className="space-y-2">
        {ranked.map((team, i) => (
          <li
            key={team.id}
            className="flex items-center gap-3 border border-[var(--ink-muted)]/15 bg-[var(--mist)]/40 px-3 py-2.5"
          >
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: team.color }}
            >
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium tracking-wide">{team.name}</p>
              <p className="truncate text-xs text-[var(--ink-muted)]">
                已解鎖職業{" "}
                {team.unlockedCareers.length
                  ? team.unlockedCareers
                      .map(
                        (id) =>
                          LEVELS.find((l) => l.id === id)?.career.title ?? "",
                      )
                      .filter(Boolean)
                      .join("、")
                  : "尚無"}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(editable || role === "teacher" || role === "host") && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => awardPoints(team.id, -1)}
                  aria-label={`${team.name} 減一分`}
                >
                  <Minus className="h-4 w-4" />
                </Button>
              )}
              <span className="min-w-10 text-center font-[family-name:var(--font-display)] text-2xl text-[var(--seal)]">
                {team.score}
              </span>
              {(editable || role === "teacher" || role === "host") && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => awardPoints(team.id, 1)}
                  aria-label={`${team.name} 加一分`}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
