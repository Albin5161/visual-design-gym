import type { Composition, Annotation } from "../../shared/types";
import { saliencyMap } from "../../scoring/primitives";

const CONFLICT_THRESHOLD = 0.20;
const CLEAR_THRESHOLD = 0.45;

export function eyeFlowLens(composition: Composition): Annotation {
  const { shapes } = composition;

  if (shapes.length < 2) {
    return {
      lens: "eyeFlow",
      primitives: [],
      note: "Need at least 2 shapes for eye flow analysis.",
      suppressed: { reason: "Too few shapes" },
    };
  }

  const sal = saliencyMap(composition);
  // Deterministic sort: descending saliency, tie-break by id
  const ranked = [...shapes].sort((a, b) => {
    const diff = (sal.get(b.id) ?? 0) - (sal.get(a.id) ?? 0);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });

  const centers = ranked.map((s) => ({
    x: Math.round(s.pos.x + s.size / 2),
    y: Math.round(s.pos.y + s.size / 2),
  }));

  const primitives = [
    { kind: "path" as const, points: centers },
    ...ranked.map((s, i) => ({
      kind: "badge" as const,
      at: { x: Math.round(s.pos.x + s.size / 2), y: Math.round(s.pos.y + s.size / 2) },
      rank: i + 1,
    })),
  ];

  const topSal = sal.get(ranked[0].id) ?? 0;
  const secondSal = sal.get(ranked[1].id) ?? 0;
  const gap = topSal > 0 ? (topSal - secondSal) / topSal : 0;

  let note: string;
  let suggestion: string | undefined;

  if (gap < CONFLICT_THRESHOLD) {
    note = "Two or more elements compete for the eye — there is no clear entry point for the viewer's gaze.";
    suggestion = "Make one shape noticeably larger, more isolated, or more central to establish a clear #1 focal entry.";
  } else if (gap < CLEAR_THRESHOLD) {
    note = "A moderate hierarchy guides the eye, but the flow could be stronger.";
    suggestion = "Increase the size or isolation of shape #1 to make the entry point unmistakable.";
  } else {
    note = "A clear visual hierarchy draws the eye from the dominant shape through the composition.";
  }

  return { lens: "eyeFlow", primitives, note, suggestion };
}
