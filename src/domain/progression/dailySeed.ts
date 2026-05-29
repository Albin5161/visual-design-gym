import type { Principle, Tier } from "../shared/types";
import { createRng } from "../shared/rng";

export interface DailySpec {
  principle: Principle;
  tier: Tier;
  seed: number;
}

// Deterministic daily challenge spec from (userId, localDate).
// Same user + same date → same daily, stable across reloads.
function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (Math.imul(h, 16777619)) >>> 0;
  }
  return h;
}

export function getDailySpec(
  userId: string,
  localDate: string, // YYYY-MM-DD
  unlockedPrinciples: Principle[]
): DailySpec {
  const seed = hashString(`${userId}:${localDate}`);
  const rng = createRng(seed);

  const principle = unlockedPrinciples[rng.int(0, unlockedPrinciples.length - 1)];
  const tier = (rng.int(1, 3)) as Tier;
  const challengeSeed = rng.int(1, 999999);

  return { principle, tier, seed: challengeSeed };
}
