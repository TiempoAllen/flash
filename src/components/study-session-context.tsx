"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

/** The slice of study-round state the sidebar needs to draw its progress circles. */
export interface StudyProgress {
  /** Cards in the current round (one circle each). */
  roundCards: { id: number }[];
  /** Index of the card currently being studied. */
  currentIndex: number;
  /** Rating given to each card this round, keyed by card id (1–5). */
  ratings: Record<number, number>;
}

interface StudySessionContextValue {
  progress: StudyProgress;
  setProgress: (progress: StudyProgress) => void;
  /** True once every card in the deck has reached full confidence. */
  finished: boolean;
  setFinished: (finished: boolean) => void;
}

const EMPTY_PROGRESS: StudyProgress = {
  roundCards: [],
  currentIndex: 0,
  ratings: {},
};

const StudySessionContext = createContext<StudySessionContextValue | null>(null);

export function StudySessionProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<StudyProgress>(EMPTY_PROGRESS);
  const [finished, setFinished] = useState(false);

  return (
    <StudySessionContext.Provider
      value={{ progress, setProgress, finished, setFinished }}
    >
      {children}
    </StudySessionContext.Provider>
  );
}

export function useStudySession() {
  const ctx = useContext(StudySessionContext);
  if (!ctx) {
    throw new Error("useStudySession must be used within a StudySessionProvider");
  }
  return ctx;
}
