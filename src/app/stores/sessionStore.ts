import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { Challenge, Composition, RepPhase, RepResult } from "../../domain/shared/types";

interface SessionState {
  challenge: Challenge | null;
  composition: Composition | null; // live canvas state (mutable during drag)
  phase: RepPhase;
  lastResult: RepResult | null;
  isEvaluating: boolean;
}

interface SessionActions {
  loadChallenge: (challenge: Challenge) => void;
  updateComposition: (composition: Composition) => void;
  setEvaluating: (evaluating: boolean) => void;
  setResult: (result: RepResult) => void;
  startAdjusting: () => void;
  reset: () => void;
}

const initialState: SessionState = {
  challenge: null,
  composition: null,
  phase: "assigned",
  lastResult: null,
  isEvaluating: false,
};

export const useSessionStore = create<SessionState & SessionActions>()(
  immer((set) => ({
    ...initialState,

    loadChallenge: (challenge) =>
      set((s) => {
        s.challenge = challenge;
        s.composition = structuredClone(challenge.startComposition);
        s.phase = "arranging";
        s.lastResult = null;
        s.isEvaluating = false;
      }),

    updateComposition: (composition) =>
      set((s) => {
        s.composition = composition;
        if (s.phase === "assigned") s.phase = "arranging";
      }),

    setEvaluating: (evaluating) =>
      set((s) => {
        s.isEvaluating = evaluating;
        if (evaluating) s.phase = "evaluating";
      }),

    setResult: (result) =>
      set((s) => {
        s.lastResult = result;
        s.phase = "coached";
        s.isEvaluating = false;
      }),

    startAdjusting: () =>
      set((s) => {
        s.phase = "arranging";
        // composition and lastResult are preserved so coach feedback stays visible
      }),

    reset: () => set(() => ({ ...initialState })),
  }))
);
