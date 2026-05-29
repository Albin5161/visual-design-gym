import type { Principle, ProgressionState, Tier, UnlockEvent } from "../shared/types";

// Sprint 1: Balance-only unlock rules.
// Tier thresholds from GDD §4.3.
export const TIER_UNLOCK_RULES: Record<
  Principle,
  Array<{ fromTier: Tier; toTier: Tier; minRollingScore: number; minReps: number }>
> = {
  balance: [
    { fromTier: 1, toTier: 2, minRollingScore: 55, minReps: 4 },
    { fromTier: 2, toTier: 3, minRollingScore: 70, minReps: 5 },
  ],
  emphasis: [],
  contrast: [],
  hierarchy: [],
  rhythm: [],
  harmony: [],
};

// Mastery threshold: rolling score ≥ 75 to mark a principle mastered
export const MASTERY_THRESHOLD = 75;

// Order in which principles unlock (Sprint 1: only balance is active)
export const PRINCIPLE_ORDER: Principle[] = [
  "balance",
  "emphasis",
  "contrast",
  "hierarchy",
  "rhythm",
  "harmony",
];

export function evaluateUnlocks(
  state: ProgressionState,
  updatedPrinciple: Principle
): UnlockEvent[] {
  const events: UnlockEvent[] = [];
  const pp = state.principles[updatedPrinciple];

  // Tier unlock
  const rules = TIER_UNLOCK_RULES[updatedPrinciple];
  for (const rule of rules) {
    if (
      pp.tier === rule.fromTier &&
      pp.rollingScore >= rule.minRollingScore &&
      pp.repsCompleted >= rule.minReps
    ) {
      events.push({ kind: "tier", principle: updatedPrinciple, tier: rule.toTier });
    }
  }

  // Principle mastery → next principle unlock
  if (!pp.mastered && pp.rollingScore >= MASTERY_THRESHOLD) {
    events.push({ kind: "principle", principle: updatedPrinciple });
    const idx = PRINCIPLE_ORDER.indexOf(updatedPrinciple);
    const nextPrinciple = PRINCIPLE_ORDER[idx + 1];
    if (nextPrinciple && !state.principles[nextPrinciple].unlocked) {
      events.push({ kind: "principle", principle: nextPrinciple });
    }
  }

  return events;
}
