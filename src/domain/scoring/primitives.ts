import type { Composition, Shape, Vec2 } from "../shared/types";
import { distance } from "../shared/geometry";

// Visual mass approximation: area of the bounding box
export function visualMass(shape: Shape): number {
  return shape.size * shape.size;
}

// Center of visual mass: weighted average position (by area) of shape centers
export function centerOfMass(composition: Composition): Vec2 {
  const shapes = composition.shapes;
  if (shapes.length === 0) return { x: 0, y: 0 };

  let totalMass = 0;
  let wx = 0;
  let wy = 0;

  for (const s of shapes) {
    const m = visualMass(s);
    const cx = s.pos.x + s.size / 2;
    const cy = s.pos.y + s.size / 2;
    wx += cx * m;
    wy += cy * m;
    totalMass += m;
  }

  return { x: wx / totalMass, y: wy / totalMass };
}

// Saliency proxy per shape: size (area) × isolation bonus × position bias (center of canvas)
export function saliency(shape: Shape, allShapes: Shape[], canvasW: number, canvasH: number): number {
  const area = visualMass(shape);
  const cx = shape.pos.x + shape.size / 2;
  const cy = shape.pos.y + shape.size / 2;

  // Isolation: mean distance to all other shapes (higher = more isolated = more salient)
  let isolationSum = 0;
  let isolationCount = 0;
  for (const other of allShapes) {
    if (other.id === shape.id) continue;
    const ox = other.pos.x + other.size / 2;
    const oy = other.pos.y + other.size / 2;
    isolationSum += distance({ x: cx, y: cy }, { x: ox, y: oy });
    isolationCount++;
  }
  const isolation = isolationCount > 0 ? isolationSum / isolationCount : canvasW * 0.5;

  // Position bias: shapes near canvas center are slightly more salient
  const canvasCx = canvasW / 2;
  const canvasCy = canvasH / 2;
  const distToCenter = distance({ x: cx, y: cy }, { x: canvasCx, y: canvasCy });
  const maxDist = Math.sqrt((canvasW / 2) ** 2 + (canvasH / 2) ** 2);
  const centerBias = 1 + 0.2 * (1 - distToCenter / maxDist);

  return area * (isolation / (canvasW * 0.5)) * centerBias;
}

// All saliency values, normalized so max = 1
export function saliencyMap(composition: Composition): Map<string, number> {
  const { shapes, canvas } = composition;
  const raw = new Map(shapes.map((s) => [s.id, saliency(s, shapes, canvas.width, canvas.height)]));
  const max = Math.max(...raw.values(), 1);
  const normalized = new Map<string, number>();
  for (const [id, val] of raw) normalized.set(id, val / max);
  return normalized;
}

// Pairwise distances between shape centers
export function pairwiseDistances(shapes: Shape[]): number[] {
  const dists: number[] = [];
  for (let i = 0; i < shapes.length; i++) {
    for (let j = i + 1; j < shapes.length; j++) {
      const a = shapes[i];
      const b = shapes[j];
      dists.push(
        distance(
          { x: a.pos.x + a.size / 2, y: a.pos.y + a.size / 2 },
          { x: b.pos.x + b.size / 2, y: b.pos.y + b.size / 2 }
        )
      );
    }
  }
  return dists;
}

// Proximity clustering — simple single-linkage: shapes within `threshold` px are grouped
export function proximityClusters(shapes: Shape[], threshold: number): Shape[][] {
  const n = shapes.length;
  const group = Array.from({ length: n }, (_, i) => i);

  function find(i: number): number {
    while (group[i] !== i) i = group[i];
    return i;
  }
  function union(a: number, b: number) {
    group[find(a)] = find(b);
  }

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const si = shapes[i];
      const sj = shapes[j];
      if (
        distance(
          { x: si.pos.x + si.size / 2, y: si.pos.y + si.size / 2 },
          { x: sj.pos.x + sj.size / 2, y: sj.pos.y + sj.size / 2 }
        ) <= threshold
      ) {
        union(i, j);
      }
    }
  }

  const clusterMap = new Map<number, Shape[]>();
  for (let i = 0; i < n; i++) {
    const root = find(i);
    if (!clusterMap.has(root)) clusterMap.set(root, []);
    clusterMap.get(root)!.push(shapes[i]);
  }
  return [...clusterMap.values()];
}

// Variance of an array of numbers
export function variance(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / values.length;
}
