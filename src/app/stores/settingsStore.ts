import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { Settings } from "../../persistence/Repository";

const DEFAULT_SETTINGS: Settings = {
  reducedMotion: false,
  notifications: true,
  recreateExtendedExposure: false,
};

interface SettingsActions {
  initialize: (settings: Settings) => void;
  update: (partial: Partial<Settings>) => void;
}

export const useSettingsStore = create<Settings & SettingsActions>()(
  immer((set) => ({
    ...DEFAULT_SETTINGS,

    initialize: (settings) =>
      set((s) => {
        Object.assign(s, settings);
      }),

    update: (partial) =>
      set((s) => {
        Object.assign(s, partial);
      }),
  }))
);
