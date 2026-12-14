"use client";

import { LEVELS } from "@/lib/game-data";
import { Button } from "@/components/ui/button";
import { OPTION_LETTERS, shuffle } from "@/lib/utils";
import { useExploreStore } from "@/store/explore-store";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function QuizOverlay() {
  const activeLandmark = useExploreStore((s) => s.activeLandmark);
  const closeLandmark = useExploreStore((s) => s.closeLandmark);
  const clearLevel = useExploreStore((s) => s.clearLevel);
  const cleared = useExploreStore((s) => s.cleared);
  const tips = useExploreStore((s) => s.tips);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [showCareer, setShowCareer] = useState(false);
  const [tipShown, setTipShown] = useState(false);
  const [shuffleKey, setShuffleKey] = useState(0);

  const level = LEVELS.find((l) => l.id === activeLandmark);
  const already = level ? cleared.includes(level.id) : false;
  const question = level?.questions[qIndex];

  useEffect(() => {
    setQIndex(0);
    setSelected(null);
    setRevealed(false);
    setShowCareer(false);
    setTipShown(false);
    setShuffleKey((k) => k + 1);
  }, [activeLandmark]);

  const shuffledOptions = useMemo(() => {
    if (!question) return [];
    return shuffle(question.options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id, qIndex, activeLandmark, shuffleKey]);

  if (!level || !question) return null;

  return (
    <AnimatePresence>
      {activeLandmark && (
        <motion.div
          className="absolute inset-0 z-40 flex items-end justify-center bg-black/25 p-3 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            className="max-h-[85dvh] w-full max-w-xl overflow-y-auto border border-[var(--ink-muted)]/25 bg-[var(--paper-bright)]/95 p-4 shadow-xl backdrop-blur-md sm:p-6"
          >
            <p className="text-xs tracking-[0.3em] text-[var(--ink-muted)]">
              第{level.id}關 · {level.mapLabel}
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl tracking-[0.12em] text-[var(--ink-green-deep)] sm:text-3xl">
              {level.title}
            </h2>
            <p className="mt-2 inline-block border border-[var(--seal)]/40 bg-[var(--seal)]/8 px-2 py-1 text-sm tracking-[0.15em] text-[var(--seal)]">
              {level.focusPhrase}
            </p>

            {!showCareer ? (
              <>
                <blockquote className="mt-4 border-l-2 border-[var(--ink-green)] pl-3 font-[family-name:var(--font-serif)] text-base leading-8">
                  {level.excerpt}
                </blockquote>
                <p className="mt-2 text-sm leading-7 text-[var(--ink-muted)]">
                  {level.modern}
                </p>

                {already ? (
                  <div className="mt-4 space-y-3">
                    <p className="text-[var(--ink-green-deep)]">此地已悟，職業已解鎖。</p>
                    <p className="font-[family-name:var(--font-display)] text-xl text-[var(--seal)]">
                      {level.career.title}
                    </p>
                    <Button onClick={closeLandmark}>繼續探索</Button>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    <p className="font-medium leading-7">{question.prompt}</p>
                    <div className="grid gap-2">
                      {shuffledOptions.map((opt, i) => {
                        const letter = OPTION_LETTERS[i] ?? String(i + 1);
                        const isSel = selected === opt.id;
                        const showOk = revealed && opt.correct;
                        const showBad = revealed && isSel && !opt.correct;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={revealed}
                            onClick={() => setSelected(opt.id)}
                            className={`border px-3 py-2.5 text-left text-sm transition ${
                              showOk
                                ? "border-[var(--ink-green)] bg-[var(--ink-green)]/15"
                                : showBad
                                  ? "border-[var(--seal)] bg-[var(--seal)]/10"
                                  : isSel
                                    ? "border-[var(--ink-green)] bg-[var(--mist)]"
                                    : "border-[var(--ink-muted)]/25 hover:border-[var(--ink-green)]/50"
                            }`}
                          >
                            {letter}. {opt.text}
                          </button>
                        );
                      })}
                    </div>

                    {tipShown && (
                      <p className="text-sm leading-6 text-[var(--ink-muted)]">
                        提示：{question.tip}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {!revealed && (
                        <>
                          <Button
                            disabled={!selected}
                            onClick={() => {
                              setRevealed(true);
                              const ok = question.options.find(
                                (o) => o.id === selected,
                              )?.correct;
                              if (ok) {
                                if (qIndex >= level.questions.length - 1) {
                                  setTimeout(() => setShowCareer(true), 500);
                                } else {
                                  setTimeout(() => {
                                    setQIndex((i) => i + 1);
                                    setSelected(null);
                                    setRevealed(false);
                                    setTipShown(false);
                                  }, 700);
                                }
                              }
                            }}
                          >
                            確認作答
                          </Button>
                          <Button
                            variant="secondary"
                            disabled={tipShown || tips <= 0}
                            onClick={() => {
                              setTipShown(true);
                              useExploreStore.setState({
                                tips: Math.max(0, tips - 1),
                              });
                            }}
                          >
                            提示（剩 {tips}）
                          </Button>
                        </>
                      )}
                      {revealed &&
                        !question.options.find((o) => o.id === selected)
                          ?.correct && (
                          <Button
                            variant="secondary"
                            onClick={() => {
                              setSelected(null);
                              setRevealed(false);
                              setShuffleKey((k) => k + 1);
                            }}
                          >
                            再試一次
                          </Button>
                        )}
                      <Button variant="ghost" onClick={closeLandmark}>
                        先離開
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="mt-4 text-center">
                <p className="text-sm tracking-[0.3em] text-[var(--ink-muted)]">
                  職業解鎖
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-[0.12em] text-[var(--seal)]">
                  {level.career.title}
                </h3>
                <p className="mt-2 tracking-[0.15em] text-[var(--ink-green-deep)]">
                  {level.career.traits}
                </p>
                <p className="mt-3 text-sm leading-7 text-[var(--ink)]/85">
                  {level.career.link}
                </p>
                <Button
                  className="mt-5"
                  variant="seal"
                  onClick={() => clearLevel(level.id)}
                >
                  {level.id >= 5 ? "完成西山之遊" : "蓋印 · 繼續前行"}
                </Button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
