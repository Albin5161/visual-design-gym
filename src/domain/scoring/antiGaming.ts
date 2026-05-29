import type { Composition, DegenerateFlag } from "../shared/types";
import { distance } from "../shared/geometry";
import { variance, pairwiseDistances } from "./primitives";

export function detectDegenerate(composition: Composition): DegenerateFlag {
  const shapes = composition.shapes;
  if (shapes.length < 2) return null;

  const { width, height } = composition.canvas;
  const centers = shapes.map((s) => ({ x: s.pos.x + s.size / 2, y: s.pos.y + s.size / 2 }));

  // Stacked: all shape centers within a tight radius (12% of canvas width ≈ 96px on 800px)
  const dists = pairwiseDistances(shapes);
  const maxDist = Math.max(...dists);
  if (maxDist < width * 0.12) return "stacked";

  // Excessive overlap: more than half of all shape pairs physically overlap.
  // Catches arrangements that dodge the radius threshold by being slightly spread
  // but still pile shapes on top of each other.
  let overlapCount = 0;
  let pairCount = 0;
  for (let i = 0; i < shapes.length; i++) {
    for (let j = i + 1; j < shapes.length; j++) {
      pairCount++;
      const a = shapes[i];
      const b = shapes[j];
      const d = distance(
        { x: a.pos.x + a.size / 2, y: a.pos.y + a.size / 2 },
        { x: b.pos.x + b.size / 2, y: b.pos.y + b.size / 2 }
      );
      if (d < (a.size + b.size) / 2) overlapCount++;
    }
  }
  if (pairCount > 0 && overlapCount / pairCount > 0.5) return "stacked";

  // Cornered: all shapes in a 15% corner zone
  const cornerW = width * 0.15;
  const cornerH = height * 0.15;
  const inCorner = centers.every(
    (c) =>
      (c.x < cornerW || c.x > width - cornerW) &&
      (c.y < cornerH || c.y > height - cornerH)
  );
  if (inCorner) return "cornered";

  // Clustered: all shape centers within a small bounding box regardless of location.
  // Fires on center-pile exploits and any under-spread arrangement. Requires shapes
  // to span at least 30% of each canvas dimension to pass.
  const minX = Math.min(...centers.map((c) => c.x));
  const maxX = Math.max(...centers.map((c) => c.x));
  const minY = Math.min(...centers.map((c) => c.y));
  const maxY = Math.max(...centers.map((c) => c.y));
  if (maxX - minX < width * 0.3 && maxY - minY < height * 0.3) return "clustered";

  // Single line: all centers have very low variance on one axis
  const xVariance = variance(centers.map((c) => c.x));
  const yVariance = variance(centers.map((c) => c.y));
  const lineThreshold = (Math.min(width, height) * 0.03) ** 2;
  if (xVariance < lineThreshold || yVariance < lineThreshold) return "single_line";

  return null;
}

// Score cap applied when a degenerate layout is detected (0..1 quality multiplier).
// "clustered" is slightly less severe than a hard stack, but still caps below 40 at any tier.
export function degenerateCap(flag: DegenerateFlag): number {
  if (!flag) return 1;
  if (flag === "clustered") return 0.4;
  return 0.3;
}
