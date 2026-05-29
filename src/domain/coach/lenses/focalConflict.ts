import type { Composition, Annotation } from "../../shared/types";
import { saliencyMap } from "../../scoring/primitives";

const CONFLICT_BAND = 0.25;

export function focalConflictLens(composition: Composition): Annotation {
  const { shapes } = composition;

  if (shapes.length < 2) {
    return {
      lens: "focalConflict",
      primitives: [],
      note: "Need at least 2 shapes to assess focal conflict.",
      suppressed: { reason: "Too few shapes" },
    };
  }

  const sal = saliencyMap(composition);
  const topSal = Math.max(...shapes.map((s) => sal.get(s.id) ?? 0));

  const competitors = shapes.filter((s) => {
    const sSal = sal.get(s.id) ?? 0;
    return topSal > 0 && (topSal - sSal) / topSal < CONFLICT_BAND;
  });

  const hasConflict = competitors.length >= 2;

  const primitives = competitors.map((s) => ({
    kind: "ring" as const,
    center: {
      x: Math.round(s.pos.x + s.size / 2),
      y: Math.round(s.pos.y + s.size / 2),
    },
    radius: Math.round(s.size * 0.7 + 12),
  }));

  let note: string;
  let suggestion: string | undefined;

  if (hasConflict) {
    note = `${competitors.length} elements compete for focal attention — the composition lacks a clear dominant.`;
    suggestion = "Reduce the visual weight of secondary shapes (make them smaller or push them to the edges) to establish a single focal point.";
  } else {
    note = "A single focal point dominates — the eye knows exactly where to land first.";
  }

  return { lens: "focalConflict", primitives, note, suggestion };
}
