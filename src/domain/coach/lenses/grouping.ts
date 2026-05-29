import type { Composition, Annotation } from "../../shared/types";
import { proximityClusters } from "../../scoring/primitives";
import { convexHull } from "../../shared/geometry";

const HULL_PADDING = 16;

export function groupingLens(composition: Composition): Annotation {
  const { shapes } = composition;

  if (shapes.length < 4) {
    return {
      lens: "grouping",
      primitives: [],
      note: "Need at least 4 shapes to analyze grouping.",
      suppressed: { reason: "Too few shapes (GDD §6.3)" },
    };
  }

  const meanSize = shapes.reduce((sum, s) => sum + s.size, 0) / shapes.length;
  const threshold = Math.max(80, Math.min(240, meanSize * 2.0));

  const clusters = proximityClusters(shapes, threshold).filter((c) => c.length >= 2);

  const primitives = clusters.map((cluster) => {
    const corners: { x: number; y: number }[] = [];
    for (const s of cluster) {
      const p = HULL_PADDING;
      corners.push(
        { x: Math.round(s.pos.x - p),          y: Math.round(s.pos.y - p) },
        { x: Math.round(s.pos.x + s.size + p),  y: Math.round(s.pos.y - p) },
        { x: Math.round(s.pos.x - p),          y: Math.round(s.pos.y + s.size + p) },
        { x: Math.round(s.pos.x + s.size + p),  y: Math.round(s.pos.y + s.size + p) },
      );
    }
    return { kind: "hull" as const, points: convexHull(corners) };
  });

  let note: string;
  let suggestion: string | undefined;

  if (clusters.length === 0) {
    note = "No proximity groups detected — all shapes appear isolated.";
    suggestion = "Move shapes closer together to form meaningful groups that guide the viewer's reading order.";
  } else if (clusters.length === 1) {
    note = "One clear group detected. Shapes outside the group read as separate, independent elements.";
  } else {
    note = `${clusters.length} proximity groups detected. Ensure each group has a distinct visual role.`;
  }

  return { lens: "grouping", primitives, note, suggestion };
}
