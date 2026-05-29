import type { Composition, ScoringProfile, ScoreResult } from "../shared/types";
import { clamp } from "../shared/geometry";
import { scoreBalance } from "./scorers/balance";
import { detectDegenerate, degenerateCap } from "./antiGaming";
import { applyTolerance } from "./tolerance";

export function scoreComposition(
  composition: Composition,
  profile: ScoringProfile
): ScoreResult {
  // Degenerate check
  const flag = detectDegenerate(composition);
  const cap = degenerateCap(flag);

  // Run the relevant scorer for this profile's principle
  let subScore;
  switch (profile.principle) {
    case "balance":
      subScore = scoreBalance(composition, profile);
      break;
    default:
      // Fallback for future principles not yet implemented
      subScore = { principle: profile.principle, score: 5 };
  }

  // Apply degenerate cap to the raw sub-score quality
  const cappedScore = subScore.score * cap;

  // Map sub-score (0..10) to a quality signal (0..1) then through tolerance → 0..100
  const quality = clamp(cappedScore / 10, 0, 1);
  const overall = applyTolerance(quality, profile.tier);

  return {
    overall: clamp(overall, 0, 100),
    subScores: [{ ...subScore, score: clamp(parseFloat(cappedScore.toFixed(2)), 0, 10) }],
    flagged: flag ?? null,
    fallback: false,
  };
}
