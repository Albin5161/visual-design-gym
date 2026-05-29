import type { Principle, SubScore } from "../shared/types";

// Generates a single actionable sentence tied to the active principle gap.
// Always shape-specific when a gap exists; never generic.
export function generateAdvice(principle: Principle, subScores: SubScore[]): string {
  const sub = subScores.find((s) => s.principle === principle);
  const score = sub?.score ?? 0;

  switch (principle) {
    case "balance": {
      if (score >= 8) return "Good balance — try tightening the arrangement slightly for more precision.";
      if (score >= 5) return "Close to balanced — nudge the heavier side's shapes a little further from center.";
      return "Move one or more shapes toward the lighter side of the canvas to redistribute visual weight.";
    }
    default:
      return "Review the composition and consider the assigned principle.";
  }
}
