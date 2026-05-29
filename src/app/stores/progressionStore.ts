import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { ProgressionState, UnlockEvent } from "../../domain/shared/types";
import { createInitialProgressionState } from "../../domain/progression/ProgressionEngine";

interface ProgressionStoreState {
  progression: ProgressionState;
  pendingUnlocks: UnlockEvent[];
  isLoaded: boolean;
}

interface ProgressionActions {
  initialize: (state: ProgressionState) => void;
  applyUpdate: (state: ProgressionState, unlocks: UnlockEvent[]) => void;
  clearUnlocks: () => void;
}

export const useProgressionStore = create<ProgressionStoreState & ProgressionActions>()(
  immer((set) => ({
    progression: createInitialProgressionState(),
    pendingUnlocks: [],
    isLoaded: false,

    initialize: (state) =>
      set((s) => {
        s.progression = state;
        s.isLoaded = true;
      }),

    applyUpdate: (state, unlocks) =>
      set((s) => {
        s.progression = state;
        s.pendingUnlocks = [...s.pendingUnlocks, ...unlocks];
      }),

    clearUnlocks: () =>
      set((s) => {
        s.pendingUnlocks = [];
      }),
  }))
);
