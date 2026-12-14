"use client";

import { Button } from "@/components/ui/button";
import { DEFAULT_TEAMS, GUIDE_SCRIPT } from "@/lib/game-data";
import { useGameStore } from "@/store/game-store";
import { motion } from "framer-motion";

export function Lobby() {
  const {
    setRole,
    setGroupTeam,
    setGuides,
    renameTeam,
    teams,
    guides,
  } = useGameStore();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pb-12 pt-6 sm:pt-10">
      <motion.header
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative flex min-h-[58vh] flex-col items-center justify-center text-center"
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-sm tracking-[0.45em] text-[var(--ink-muted)]"
        >
          柳宗元 · 永州八記
        </motion.p>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-[2.75rem] leading-tight tracking-[0.2em] text-[var(--ink-green-deep)] sm:text-7xl">
          始得西山宴遊記
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[var(--ink)]/85 sm:text-lg">
          第三人稱遊山探索 · 景點答題悟道 · 語文與生涯規劃合一。
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            onClick={() => {
              window.location.href = "/explore";
            }}
          >
            進入 3D 西山
          </Button>
          <Button size="lg" variant="secondary" onClick={() => setRole("host")}>
            課堂主持台
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => {
              document
                .getElementById("classroom-roles")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            更多模式
          </Button>
        </div>
      </motion.header>

      <motion.section
        id="classroom-roles"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-4 border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/90 p-4 sm:grid-cols-2 sm:p-6"
      >
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-xl tracking-[0.2em] text-[var(--ink-green-deep)]">
            導遊主持
          </h2>
          <p className="mt-2 text-sm leading-7 text-[var(--ink-muted)]">
            建議投影／黑板大螢幕使用。控制關卡、公布題目與解鎖職業。
          </p>
          <div className="mt-3 grid gap-2">
            <label className="text-sm text-[var(--ink-muted)]">
              登臨客
              <input
                className="mt-1 w-full border border-[var(--ink-muted)]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--ink-green)]"
                value={guides[0]}
                onChange={(e) => setGuides(e.target.value, guides[1])}
              />
            </label>
            <label className="text-sm text-[var(--ink-muted)]">
              踏青人
              <input
                className="mt-1 w-full border border-[var(--ink-muted)]/30 bg-transparent px-3 py-2 outline-none focus:border-[var(--ink-green)]"
                value={guides[1]}
                onChange={(e) => setGuides(guides[0], e.target.value)}
              />
            </label>
          </div>
          <Button className="mt-4 w-full" size="lg" onClick={() => setRole("host")}>
            進入主持台
          </Button>
        </div>

        <div>
          <h2 className="font-[family-name:var(--font-display)] text-xl tracking-[0.2em] text-[var(--ink-green-deep)]">
            小組探索
          </h2>
          <p className="mt-2 text-sm leading-7 text-[var(--ink-muted)]">
            手機／平板開啟，選組後可讀原文、討論並按搶答鈴。
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {teams.map((team, i) => (
              <button
                key={team.id}
                type="button"
                onClick={() => setGroupTeam(team.id)}
                className="border border-[var(--ink-muted)]/25 px-3 py-3 text-left transition hover:border-[var(--ink-green)] hover:bg-[var(--mist)]/60"
              >
                <span
                  className="mb-1 inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: team.color }}
                />
                <span className="ml-2 font-medium">{team.name}</span>
                <input
                  className="mt-2 w-full border-b border-[var(--ink-muted)]/25 bg-transparent text-xs outline-none"
                  defaultValue={DEFAULT_TEAMS[i]?.name}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => renameTeam(team.id, e.target.value || team.name)}
                  aria-label={`${team.name} 改名`}
                />
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }}
        className="grid gap-4 sm:grid-cols-[1.2fr_0.8fr]"
      >
        <div className="border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/85 p-4 sm:p-5">
          <h2 className="font-[family-name:var(--font-display)] text-xl tracking-[0.2em] text-[var(--ink-green-deep)]">
            課堂流程
          </h2>
          <ol className="mt-3 space-y-2 text-sm leading-7 sm:text-base">
            <li>1. 兩位導遊開場，投影西山遊蹤圖。</li>
            <li>2. 依序解鎖五關：讀文 → 討論 → 搶答 → 解鎖職業。</li>
            <li>3. 教師巡視各組，於主持台或計分板加減分。</li>
            <li>4. 完遊後回顧「遊於是乎始」，連結生涯規劃。</li>
          </ol>
          <p className="mt-4 border-l-2 border-[var(--ink-green)] pl-3 text-sm leading-7 text-[var(--ink)]/80">
            {GUIDE_SCRIPT.opening}
          </p>
        </div>

        <div className="flex flex-col justify-between border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/85 p-4 sm:p-5">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-xl tracking-[0.2em] text-[var(--ink-green-deep)]">
              3D 探索 / 其他
            </h2>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-muted)]">
              操控書生在西山地圖走動、靠近景點答題；亦可使用 2D 尋道錄。
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="primary"
              onClick={() => {
                window.location.href = "/explore";
              }}
            >
              3D 西山
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                window.location.href = "/xishan-xundao.html";
              }}
            >
              2D 尋道錄
            </Button>
            <Button
              variant="secondary"
              onClick={() => setRole("teacher")}
            >
              教師計分板
            </Button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
