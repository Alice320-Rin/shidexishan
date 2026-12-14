"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_TEAMS, LEVELS } from "@/lib/game-data";

export type Role = "lobby" | "host" | "group" | "teacher";

export type Team = {
  id: string;
  name: string;
  color: string;
  score: number;
  unlockedCareers: number[];
};

export type BuzzEvent = {
  teamId: string;
  at: number;
  levelId: number;
  questionId: string;
};

type GameState = {
  role: Role;
  groupTeamId: string | null;
  teams: Team[];
  currentLevelId: number;
  unlockedLevels: number[];
  phase:
    | "map"
    | "reading"
    | "discuss"
    | "quiz"
    | "reveal"
    | "career"
    | "complete";
  questionIndex: number;
  selectedOptionId: string | null;
  showAnswer: boolean;
  buzzQueue: BuzzEvent[];
  hostNotes: string;
  guides: [string, string];
  setRole: (role: Role) => void;
  setGroupTeam: (teamId: string) => void;
  setGuides: (a: string, b: string) => void;
  renameTeam: (id: string, name: string) => void;
  resetGame: () => void;
  goLevel: (levelId: number) => void;
  setPhase: (phase: GameState["phase"]) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  selectOption: (optionId: string) => void;
  revealAnswer: () => void;
  hideAnswer: () => void;
  buzz: (teamId: string) => void;
  clearBuzz: () => void;
  awardPoints: (teamId: string, points: number) => void;
  unlockCareerForTeam: (teamId: string, levelId: number) => void;
  unlockCareerAllCorrect: () => void;
  completeLevel: () => void;
};

const initialTeams = (): Team[] =>
  DEFAULT_TEAMS.map((t) => ({
    ...t,
    score: 0,
    unlockedCareers: [],
  }));

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      role: "lobby",
      groupTeamId: null,
      teams: initialTeams(),
      currentLevelId: 1,
      unlockedLevels: [1],
      phase: "map",
      questionIndex: 0,
      selectedOptionId: null,
      showAnswer: false,
      buzzQueue: [],
      hostNotes: "",
      guides: ["導遊甲", "導遊乙"],

      setRole: (role) => set({ role }),
      setGroupTeam: (teamId) => set({ groupTeamId: teamId, role: "group" }),
      setGuides: (a, b) => set({ guides: [a, b] }),
      renameTeam: (id, name) =>
        set({
          teams: get().teams.map((t) => (t.id === id ? { ...t, name } : t)),
        }),

      resetGame: () =>
        set({
          teams: initialTeams(),
          currentLevelId: 1,
          unlockedLevels: [1],
          phase: "map",
          questionIndex: 0,
          selectedOptionId: null,
          showAnswer: false,
          buzzQueue: [],
          role: "lobby",
          groupTeamId: null,
        }),

      goLevel: (levelId) => {
        const { unlockedLevels, role } = get();
        // Host projector gates progression; groups may browse all levels as study companions.
        if (
          role !== "host" &&
          role !== "group" &&
          role !== "teacher" &&
          !unlockedLevels.includes(levelId)
        ) {
          return;
        }
        set({
          currentLevelId: levelId,
          phase: "reading",
          questionIndex: 0,
          selectedOptionId: null,
          showAnswer: false,
          buzzQueue: [],
        });
      },

      setPhase: (phase) => set({ phase }),

      nextQuestion: () => {
        const level = LEVELS.find((l) => l.id === get().currentLevelId);
        if (!level) return;
        const next = Math.min(
          get().questionIndex + 1,
          level.questions.length - 1,
        );
        set({
          questionIndex: next,
          selectedOptionId: null,
          showAnswer: false,
          buzzQueue: [],
        });
      },

      prevQuestion: () =>
        set({
          questionIndex: Math.max(0, get().questionIndex - 1),
          selectedOptionId: null,
          showAnswer: false,
          buzzQueue: [],
        }),

      selectOption: (optionId) => set({ selectedOptionId: optionId }),
      revealAnswer: () => set({ showAnswer: true }),
      hideAnswer: () => set({ showAnswer: false }),

      buzz: (teamId) => {
        const { currentLevelId, questionIndex, buzzQueue } = get();
        const level = LEVELS.find((l) => l.id === currentLevelId);
        if (!level) return;
        const questionId = level.questions[questionIndex]?.id;
        if (!questionId) return;
        if (buzzQueue.some((b) => b.teamId === teamId)) return;
        set({
          buzzQueue: [
            ...buzzQueue,
            { teamId, at: Date.now(), levelId: currentLevelId, questionId },
          ].sort((a, b) => a.at - b.at),
        });
      },

      clearBuzz: () => set({ buzzQueue: [] }),

      awardPoints: (teamId, points) =>
        set({
          teams: get().teams.map((t) =>
            t.id === teamId ? { ...t, score: Math.max(0, t.score + points) } : t,
          ),
        }),

      unlockCareerForTeam: (teamId, levelId) =>
        set({
          teams: get().teams.map((t) =>
            t.id === teamId && !t.unlockedCareers.includes(levelId)
              ? { ...t, unlockedCareers: [...t.unlockedCareers, levelId] }
              : t,
          ),
        }),

      unlockCareerAllCorrect: () => {
        const { currentLevelId, teams } = get();
        set({
          teams: teams.map((t) =>
            t.unlockedCareers.includes(currentLevelId)
              ? t
              : {
                  ...t,
                  unlockedCareers: [...t.unlockedCareers, currentLevelId],
                },
          ),
          phase: "career",
        });
      },

      completeLevel: () => {
        const { currentLevelId, unlockedLevels } = get();
        const nextId = currentLevelId + 1;
        const unlocked =
          nextId <= LEVELS.length && !unlockedLevels.includes(nextId)
            ? [...unlockedLevels, nextId]
            : unlockedLevels;
        set({
          unlockedLevels: unlocked,
          phase: currentLevelId >= LEVELS.length ? "complete" : "map",
        });
      },
    }),
    {
      name: "xishan-banquet-game",
    },
  ),
);
