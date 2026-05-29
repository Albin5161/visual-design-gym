import type { ProgressionState } from "../domain/shared/types";

// Ordered migration functions. Each transforms the data shape from version N to N+1.
// Index 0 = v1 → v2, index 1 = v2 → v3, etc.
export const progressionMigrations: Array<(data: unknown) => ProgressionState> = [
  // v1 → v2: backfill recentArchetypeIds on every PrincipleProgress
  (data: unknown): ProgressionState => {
    const s = data as ProgressionState;
    const principles = Object.fromEntries(
      Object.entries(s.principles).map(([key, pp]) => [
        key,
        {
          ...pp,
          recentArchetypeIds:
            (pp as { recentArchetypeIds?: string[] }).recentArchetypeIds ?? [],
        },
      ])
    );
    return { ...s, principles: principles as ProgressionState["principles"] };
  },
];

export function migrateProgression(raw: { version: number; data: unknown }): ProgressionState {
  let data = raw.data;
  for (let v = raw.version; v < progressionMigrations.length + 1; v++) {
    const migrate = progressionMigrations[v - 1];
    if (migrate) data = migrate(data);
  }
  return data as ProgressionState;
}
