"use client";

import { LEVELS } from "@/lib/game-data";
import { useGameStore } from "@/store/game-store";
import { Button } from "@/components/ui/button";
import { OPTION_LETTERS, cn, shuffle } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Check, ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export function LevelPanel() {
  const {
    currentLevelId,
    phase,
    questionIndex,
    selectedOptionId,
    showAnswer,
    buzzQueue,
    teams,
    role,
    groupTeamId,
    setPhase,
    nextQuestion,
    prevQuestion,
    selectOption,
    revealAnswer,
    buzz,
    clearBuzz,
    awardPoints,
    unlockCareerForTeam,
    unlockCareerAllCorrect,
    completeLevel,
  } = useGameStore();

  const level = LEVELS.find((l) => l.id === currentLevelId);
  const [optionOrderKey, setOptionOrderKey] = useState(0);
  const question = level?.questions[questionIndex];

  useEffect(() => {
    setOptionOrderKey((k) => k + 1);
  }, [currentLevelId, questionIndex, phase]);

  const shuffledOptions = useMemo(() => {
    if (!question) return [];
    return shuffle(question.options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id, questionIndex, currentLevelId, optionOrderKey]);

  if (!level) return null;

  const isHostLike = role === "host" || role === "teacher";

  return (
    <div className="space-y-4">
      <header className="border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/90 p-4 sm:p-6">
        <p className="mb-1 text-xs tracking-[0.35em] text-[var(--ink-muted)] sm:text-sm">
          第{level.id}關 · {level.subtitle}
        </p>
        <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-[0.12em] text-[var(--ink-green-deep)] sm:text-4xl">
          {level.title}
        </h2>
        <p className="mt-3 inline-block border border-[var(--seal)]/40 bg-[var(--seal)]/8 px-3 py-1 font-[family-name:var(--font-display)] text-lg tracking-[0.2em] text-[var(--seal)]">
          關鍵句：{level.focusPhrase}
        </p>
      </header>

      {/* phase tabs for host */}
      {isHostLike && (
        <nav className="flex flex-wrap gap-2">
          {(
            [
              ["reading", "讀原文"],
              ["discuss", "討論"],
              ["quiz", "搶答"],
              ["career", "解鎖職業"],
            ] as const
          ).map(([key, label]) => (
            <Button
              key={key}
              size="sm"
              variant={phase === key ? "primary" : "secondary"}
              onClick={() => setPhase(key)}
            >
              {label}
            </Button>
          ))}
          <Button size="sm" variant="seal" onClick={() => completeLevel()}>
            完成本關 → 地圖
          </Button>
        </nav>
      )}

      <AnimatePresence mode="wait">
        {(phase === "reading" || (!isHostLike && phase === "map")) && (
          <motion.section
            key="reading"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4 border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/90 p-4 sm:p-6"
          >
            <h3 className="tracking-[0.2em] text-[var(--ink-green)]">原文摘錄</h3>
            <blockquote className="font-[family-name:var(--font-serif)] text-lg leading-9 text-[var(--ink)] sm:text-xl sm:leading-10">
              {level.excerpt}
            </blockquote>
            <div>
              <h3 className="mb-2 tracking-[0.2em] text-[var(--ink-green)]">
                語譯
              </h3>
              <p className="leading-8 text-[var(--ink)]/90">{level.modern}</p>
            </div>
            <div className="border-l-2 border-[var(--seal)] pl-3">
              <p className="text-sm tracking-wider text-[var(--seal)]">字詞精解</p>
              <p className="mt-1 leading-7">{level.focusMeaning}</p>
            </div>
            {isHostLike && (
              <Button onClick={() => setPhase("discuss")}>進入小組討論</Button>
            )}
            {!isHostLike && role === "group" && (
              <Button onClick={() => setPhase("discuss")}>查看討論題</Button>
            )}
          </motion.section>
        )}

        {phase === "discuss" && (
          <motion.section
            key="discuss"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/90 p-4 sm:p-6"
          >
            <h3 className="mb-3 font-[family-name:var(--font-display)] text-2xl tracking-[0.15em] text-[var(--ink-green-deep)]">
              小組討論
            </h3>
            <ol className="space-y-3">
              {level.discussion.map((q, i) => (
                <li
                  key={q}
                  className="flex gap-3 border border-[var(--ink-muted)]/15 bg-[var(--mist)]/50 px-3 py-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--ink-green)] text-sm text-[var(--paper)]">
                    {i + 1}
                  </span>
                  <p className="leading-7">{q}</p>
                </li>
              ))}
            </ol>
            {isHostLike && (
              <Button className="mt-4" onClick={() => setPhase("quiz")}>
                開始搶答
              </Button>
            )}
            {role === "group" && (
              <Button className="mt-4" onClick={() => setPhase("quiz")}>
                前往搶答
              </Button>
            )}
          </motion.section>
        )}

        {phase === "quiz" && question && (
          <motion.section
            key={`quiz-${question.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4 border border-[var(--ink-muted)]/20 bg-[var(--paper-bright)]/90 p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.15em] text-[var(--ink-green-deep)]">
                搶答 · 題 {questionIndex + 1}/{level.questions.length}
              </h3>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={prevQuestion}
                  disabled={questionIndex === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={nextQuestion}
                  disabled={questionIndex >= level.questions.length - 1}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <p className="font-[family-name:var(--font-serif)] text-lg leading-8 sm:text-xl">
              {question.prompt}
            </p>

            <div className="grid gap-2">
              {shuffledOptions.map((opt, i) => {
                const letter = OPTION_LETTERS[i] ?? String(i + 1);
                const selected = selectedOptionId === opt.id;
                const revealCorrect = showAnswer && opt.correct;
                const revealWrong = showAnswer && selected && !opt.correct;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectOption(opt.id)}
                    className={cn(
                      "border px-3 py-3 text-left transition-colors",
                      selected && !showAnswer && "border-[var(--ink-green)] bg-[var(--mist)]",
                      !selected && "border-[var(--ink-muted)]/25 hover:border-[var(--ink-green)]/50",
                      revealCorrect && "border-[var(--ink-green)] bg-[var(--ink-green)]/15",
                      revealWrong && "border-[var(--seal)] bg-[var(--seal)]/10",
                    )}
                  >
                    <span className="mr-2 text-[var(--ink-muted)]">
                      {letter}.
                    </span>
                    {opt.text}
                    {revealCorrect && (
                      <Check className="ml-2 inline h-4 w-4 text-[var(--ink-green)]" />
                    )}
                  </button>
                );
              })}
            </div>

            {role === "group" && groupTeamId && (
              <Button
                variant="seal"
                size="lg"
                className="w-full sm:w-auto"
                onClick={() => buzz(groupTeamId)}
              >
                <Bell className="h-5 w-5" />
                搶答響鈴
              </Button>
            )}

            {isHostLike && (
              <div className="space-y-3 border-t border-[var(--ink-muted)]/15 pt-4">
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={revealAnswer}>
                    公布答案
                  </Button>
                  <Button variant="ghost" onClick={clearBuzz}>
                    清空搶答隊列
                  </Button>
                  {questionIndex >= level.questions.length - 1 ? (
                    <Button variant="seal" onClick={unlockCareerAllCorrect}>
                      進入職業解鎖
                    </Button>
                  ) : (
                    <Button onClick={nextQuestion}>下一題</Button>
                  )}
                </div>

                {showAnswer && (
                  <p className="flex gap-2 text-sm leading-6 text-[var(--ink-muted)]">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[var(--seal)]" />
                    {question.tip}
                  </p>
                )}

                <div>
                  <p className="mb-2 text-sm tracking-wider text-[var(--ink-muted)]">
                    搶答隊列（先按先得）
                  </p>
                  {buzzQueue.length === 0 ? (
                    <p className="text-sm text-[var(--ink-muted)]">尚無小組搶答</p>
                  ) : (
                    <ul className="space-y-2">
                      {buzzQueue.map((b, idx) => {
                        const team = teams.find((t) => t.id === b.teamId);
                        if (!team) return null;
                        return (
                          <li
                            key={`${b.teamId}-${b.at}`}
                            className="flex flex-wrap items-center justify-between gap-2 border border-[var(--ink-muted)]/15 px-3 py-2"
                          >
                            <span>
                              <span className="mr-2 text-[var(--seal)]">
                                #{idx + 1}
                              </span>
                              {team.name}
                            </span>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                onClick={() => {
                                  awardPoints(team.id, 2);
                                  unlockCareerForTeam(team.id, level.id);
                                }}
                              >
                                正確 +2
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => awardPoints(team.id, 1)}
                              >
                                部分 +1
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => awardPoints(team.id, 0)}
                              >
                                略過
                              </Button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    <p className="w-full text-sm text-[var(--ink-muted)]">
                      教師快捷加分：
                    </p>
                    {teams.map((t) => (
                      <Button
                        key={t.id}
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          awardPoints(t.id, 2);
                          unlockCareerForTeam(t.id, level.id);
                        }}
                      >
                        {t.name} +2
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.section>
        )}

        {phase === "career" && (
          <motion.section
            key="career"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="relative overflow-hidden border border-[var(--seal)]/30 bg-[var(--paper-bright)]/95 p-6 text-center sm:p-8"
          >
            <motion.div
              initial={{ rotate: -12, scale: 0.6, opacity: 0 }}
              animate={{ rotate: -8, scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 180, delay: 0.15 }}
              className="mx-auto mb-4 flex h-24 w-24 items-center justify-center border-4 border-[var(--seal)] text-[var(--seal)]"
              style={{ borderRadius: "4px" }}
            >
              <span className="font-[family-name:var(--font-display)] text-3xl tracking-[0.3em] writing-vertical">
                印
              </span>
            </motion.div>
            <p className="text-sm tracking-[0.35em] text-[var(--ink-muted)]">
              職業解鎖
            </p>
            <h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-[0.12em] text-[var(--seal)] sm:text-4xl">
              {level.career.title}
            </h3>
            <p className="mt-2 text-lg tracking-[0.2em] text-[var(--ink-green-deep)]">
              {level.career.traits}
            </p>
            <p className="mx-auto mt-4 max-w-xl leading-8 text-[var(--ink)]/90">
              {level.career.link}
            </p>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[var(--ink-muted)]">
              課文關鍵「{level.focusPhrase}」→ 生涯啟示：
              {level.career.traits}。請導遊邀請一組分享：這份職業與西山心境如何呼應？
            </p>
            {isHostLike && (
              <Button className="mt-6" variant="seal" onClick={() => completeLevel()}>
                {level.id >= 5 ? "完成西山之遊" : "返回地圖 · 下一關"}
              </Button>
            )}
          </motion.section>
        )}

        {phase === "complete" && (
          <motion.section
            key="complete"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-[var(--ink-green)]/30 bg-[var(--paper-bright)]/95 p-6 text-center sm:p-8"
          >
            <h3 className="font-[family-name:var(--font-display)] text-3xl tracking-[0.15em] text-[var(--ink-green-deep)]">
              遊於是乎始
            </h3>
            <p className="mx-auto mt-4 max-w-xl leading-8">
              五關已竟。願同學由「恒惴慄」走到「心凝形釋」，既讀懂柳宗元的西山，也看見自己可選擇的人生路。
            </p>
            <Button className="mt-6" onClick={() => setPhase("map")}>
              回顧遊蹤圖
            </Button>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
