import type { ProgressionState } from "../domain/shared/types";

export interface Settings {
  reducedMotion: boolean;
  notifications: boolean;
  recreateExtendedExposure: boolean;
}

export interface Repository {
  loadProgression(): Promise<ProgressionState | null>;
  saveProgression(state: ProgressionState): Promise<void>;
  loadSettings(): Promise<Settings | null>;
  saveSettings(settings: Settings): Promise<void>;
}
