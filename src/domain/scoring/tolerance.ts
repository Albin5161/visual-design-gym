import type { Tier } from "../shared/types";
import { clamp } from "../shared/geometry";

// Tolerance curves per tier — L1 is forgiving, L3 is strict.
// Returns a 0..100 score given a raw 0..1 quality signal.
const TOLERANCE: Record<Tier, { threshold: number; curve: number }> = {
  1: { threshold: 0.55, curve: 1.2 }, // generous — easy to score well
  2: { threshold: 0.70, curve: 1.5 }, // moderate
  3: { threshold: 0.82, curve: 2.0 }, // strict — only clean answers score high
};

// Maps a raw quality signal [0,1] through the tier curve to a [0,100] score.
// quality=1 always → 100; quality=0 always → 0.
export function applyTolerance(quality: number, tier: Tier): number {
  const { curve } = TOLERANCE[tier];
  const adjusted = Math.pow(clamp(quality, 0, 1), curve);
  return clamp(Math.round(adjusted * 100), 0, 100);
}

export { TOLERANCE };
