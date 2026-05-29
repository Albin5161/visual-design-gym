import type { ProgressionState } from "../domain/shared/types";
import type { Repository, Settings } from "./Repository";
import { STORAGE_KEYS, SCHEMA_VERSION } from "./schema";
import { migrateProgression } from "./migrations";

export class LocalStorageRepository implements Repository {
  private writeTimer: ReturnType<typeof setTimeout> | null = null;

  async loadProgression(): Promise<ProgressionState | null> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.progression);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { version: number; data: unknown };
      return migrateProgression(parsed);
    } catch {
      return null;
    }
  }

  async saveProgression(state: ProgressionState): Promise<void> {
    // Debounce writes by 500ms to avoid hammering localStorage on every rep
    if (this.writeTimer) clearTimeout(this.writeTimer);
    this.writeTimer = setTimeout(() => {
      try {
        const payload = JSON.stringify({ version: SCHEMA_VERSION, data: state });
        localStorage.setItem(STORAGE_KEYS.progression, payload);
      } catch {
        // Quota exceeded or private mode — fail silently
      }
    }, 500);
  }

  async loadSettings(): Promise<Settings | null> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.settings);
      if (!raw) return null;
      return (JSON.parse(raw) as { version: number; data: Settings }).data;
    } catch {
      return null;
    }
  }

  async saveSettings(settings: Settings): Promise<void> {
    try {
      localStorage.setItem(
        STORAGE_KEYS.settings,
        JSON.stringify({ version: SCHEMA_VERSION, data: settings })
      );
    } catch {
      // fail silently
    }
  }
}
