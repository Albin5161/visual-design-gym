import type { ProgressionState } from "../domain/shared/types";
import type { Settings } from "./Repository";

export const SCHEMA_VERSION = 2;

export interface PersistedProgression {
  version: number;
  data: ProgressionState;
}

export interface PersistedSettings {
  version: number;
  data: Settings;
}

export const STORAGE_KEYS = {
  progression: "vdg:progression:v1",
  settings: "vdg:settings:v1",
} as const;
