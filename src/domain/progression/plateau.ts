export interface PlateauIntervention {
  kind: "refresher" | "easier_rep" | "confidence";
  message: string;
}

// Detects stalled improvement: N recent scores clustered in a narrow band below threshold.
export function detectPlateau(
  recentScores: number[],
  targetThreshold: number,
  windowSize = 5,
  bandWidth = 10
): PlateauIntervention | null {
  if (recentScores.length < windowSize) return null;

  const window = recentScores.slice(-windowSize);
  const max = Math.max(...window);
  const min = Math.min(...window);
  const avg = window.reduce((a, b) => a + b, 0) / window.length;

  // Stalled: all scores in a narrow band, below the unlock threshold
  const isNarrowBand = max - min <= bandWidth;
  const isBelowThreshold = avg < targetThreshold;

  if (isNarrowBand && isBelowThreshold) {
    if (avg < 30) {
      return {
        kind: "refresher",
        message: "Let's revisit the lesson before more practice.",
      };
    }
    if (avg < 50) {
      return {
        kind: "easier_rep",
        message: "Try an easier arrangement to build confidence.",
      };
    }
    return {
      kind: "confidence",
      message: "You're close — try a small tweak to the arrangement.",
    };
  }

  return null;
}
