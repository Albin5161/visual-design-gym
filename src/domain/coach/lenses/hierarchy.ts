import type { Composition, Annotation } from "../../shared/types";
import { saliencyMap } from "../../scoring/primitives";

const TIE_THRESHOLD = 0.08;
const FLAT_THRESHOLD = 0.15;

export function hierarchyLens(composition: Composition): Annotation {
  const { shapes } = composition;

  if (shapes.length < 3) {
    return {
      lens: "hierarchy",
      primitives: [],
      note: "Need at least 3 shapes to assess visual hierarchy.",
      suppressed: { reason: "Too few shapes" },
    };
  }

  const sal = saliencyMap(composition);
  const ranked = [...shapes].sort((a, b) => {
    const diff = (sal.get(b.id) ?? 0) - (sal.get(a.id) ?? 0);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });

  const primitives = ranked.map((s, i) => ({
    kind: "badge" as const,
    at: { x: Math.round(s.pos.x + s.size / 2), y: Math.round(s.pos.y + s.size / 2) },
    rank: i + 1,
  }));

  const salValues = ranked.map((s) => sal.get(s.id) ?? 0);
  const maxSal = salValues[0];
  const totalGap = maxSal > 0 ? (salValues[0] - salValues[salValues.length - 1]) / maxSal : 0;

  let tiedPairs = 0;
  for (let i = 0; i < salValues.length - 1; i++) {
    const gap = maxSal > 0 ? (salValues[i] - salValues[i + 1]) / maxSal : 0;
    if (gap < TIE_THRESHOLD) tiedPairs++;
  }

  let note: string;
  let suggestion: string | undefined;

  if (totalGap < FLAT_THRESHOLD) {
    note = "All shapes have nearly identical visual weight — the hierarchy is flat.";
    suggestion = "Vary sizes more aggressively: the primary shape should be clearly larger than the rest.";
  } else if (tiedPairs > 0) {
    note = `${tiedPairs} adjacent rank${tiedPairs > 1 ? "s are" : " is"} too close in weight — viewers won't know which to read first.`;
    suggestion = "Separate the visual weights more clearly at each rank level.";
  } else {
    note = "Clear visual hierarchy — each rank is distinctly weighted, guiding the eye in sequence.";
  }

  return { lens: "hierarchy", primitives, note, suggestion };
}
