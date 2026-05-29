import { describe, it, expect } from "vitest";
import type { Composition } from "../../src/domain/shared/types";
import { analyzeComposition } from "../../src/domain/coach/CoachAnalyzer";
import { balanceLens } from "../../src/domain/coach/lenses/balance";
import { eyeFlowLens } from "../../src/domain/coach/lenses/eyeFlow";
import { hierarchyLens } from "../../src/domain/coach/lenses/hierarchy";
import { groupingLens } from "../../src/domain/coach/lenses/grouping";
import { focalConflictLens } from "../../src/domain/coach/lenses/focalConflict";
import { convexHull } from "../../src/domain/shared/geometry";

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function shape(id: string, x: number, y: number, size: number) {
  return { id, type: "square" as const, pos: { x, y }, size, rotation: 0, color: "#fff", z: 0 };
}

const CANVAS = { width: 800, height: 600 };

function comp(...shapes: ReturnType<typeof shape>[]): Composition {
  return { shapes, canvas: CANVAS };
}

// ──────────────────────────────────────────────
// convexHull
// ──────────────────────────────────────────────

describe("convexHull", () => {
  it("returns empty for 0 points", () => {
    expect(convexHull([])).toEqual([]);
  });

  it("returns single point unchanged", () => {
    expect(convexHull([{ x: 5, y: 5 }])).toEqual([{ x: 5, y: 5 }]);
  });

  it("returns both points for 2-point input", () => {
    expect(convexHull([{ x: 0, y: 0 }, { x: 10, y: 0 }])).toHaveLength(2);
  });

  it("drops interior points from a square with center point", () => {
    const pts = [
      { x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 },
      { x: 5, y: 5 }, // interior — must be excluded
    ];
    const hull = convexHull(pts);
    expect(hull).toHaveLength(4);
    expect(hull.find((p) => p.x === 5 && p.y === 5)).toBeUndefined();
  });

  it("excludes collinear midpoints", () => {
    const pts = [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 10, y: 0 }];
    const hull = convexHull(pts);
    expect(hull.find((p) => p.x === 5 && p.y === 0)).toBeUndefined();
  });
});

// ──────────────────────────────────────────────
// Balance lens (existing — keep passing)
// ──────────────────────────────────────────────

describe("balance lens", () => {
  it("emits a vector primitive and a badge primitive", () => {
    const c = comp(shape("a", 100, 100, 60), shape("b", 600, 400, 60));
    const ann = balanceLens(c);
    expect(ann.lens).toBe("balance");
    expect(ann.primitives.some((p) => p.kind === "vector")).toBe(true);
    expect(ann.primitives.some((p) => p.kind === "badge")).toBe(true);
  });

  it("balanced composition has no suggestion", () => {
    const c = comp(shape("a", 370, 270, 60));
    const ann = balanceLens(c);
    expect(ann.suggestion).toBeUndefined();
  });

  it("unbalanced composition provides a suggestion", () => {
    const c = comp(shape("a", 10, 10, 60), shape("b", 50, 50, 60), shape("c", 20, 80, 60));
    const ann = balanceLens(c);
    expect(ann.suggestion).toBeDefined();
  });
});

// ──────────────────────────────────────────────
// Eye Flow lens
// ──────────────────────────────────────────────

describe("eyeFlow lens", () => {
  it("is suppressed for 1 shape", () => {
    const result = eyeFlowLens(comp(shape("a", 200, 200, 60)));
    expect(result.suppressed).toBeDefined();
    expect(result.primitives).toHaveLength(0);
  });

  it("is not suppressed for 2 shapes", () => {
    const result = eyeFlowLens(comp(shape("a", 100, 200, 80), shape("b", 500, 200, 40)));
    expect(result.suppressed).toBeUndefined();
  });

  it("emits one path and n badges for n shapes", () => {
    const c = comp(shape("a", 100, 200, 80), shape("b", 500, 200, 40));
    const result = eyeFlowLens(c);
    expect(result.primitives.filter((p) => p.kind === "path")).toHaveLength(1);
    expect(result.primitives.filter((p) => p.kind === "badge")).toHaveLength(2);
  });

  it("badges are assigned ranks 1..n with no gaps", () => {
    const c = comp(
      shape("a", 100, 150, 80),
      shape("b", 400, 250, 60),
      shape("c", 640, 400, 40),
    );
    const result = eyeFlowLens(c);
    const ranks = result.primitives
      .filter((p) => p.kind === "badge")
      .map((p) => (p as { kind: "badge"; rank: number; at: { x: number; y: number } }).rank)
      .sort((a, b) => a - b);
    expect(ranks).toEqual([1, 2, 3]);
  });

  it("path has the same number of waypoints as shapes", () => {
    const c = comp(
      shape("a", 100, 150, 80),
      shape("b", 400, 250, 60),
      shape("c", 640, 400, 40),
    );
    const path = eyeFlowLens(c).primitives.find((p) => p.kind === "path");
    if (path && path.kind === "path") expect(path.points).toHaveLength(3);
    else expect(path).toBeDefined();
  });

  it("reports conflict when two equal shapes compete (near-zero saliency gap)", () => {
    // Symmetric equal-size shapes → near-equal saliency
    const c = comp(shape("a", 260, 230, 80), shape("b", 460, 230, 80));
    const result = eyeFlowLens(c);
    expect(result.note.toLowerCase()).toMatch(/compet|no clear/);
    expect(result.suggestion).toBeDefined();
  });

  it("reports clear hierarchy when one shape dominates", () => {
    const c = comp(shape("a", 350, 250, 100), shape("b", 50, 50, 25));
    const result = eyeFlowLens(c);
    expect(result.note.toLowerCase()).toMatch(/clear|draws the eye/);
    expect(result.suggestion).toBeUndefined();
  });
});

// ──────────────────────────────────────────────
// Hierarchy lens
// ──────────────────────────────────────────────

describe("hierarchy lens", () => {
  it("is suppressed for 1 shape", () => {
    expect(hierarchyLens(comp(shape("a", 200, 200, 60))).suppressed).toBeDefined();
  });

  it("is suppressed for 2 shapes", () => {
    expect(hierarchyLens(comp(shape("a", 200, 200, 60), shape("b", 400, 300, 60))).suppressed).toBeDefined();
  });

  it("is not suppressed for 3 shapes", () => {
    const c = comp(shape("a", 100, 100, 80), shape("b", 350, 250, 50), shape("c", 620, 420, 30));
    expect(hierarchyLens(c).suppressed).toBeUndefined();
  });

  it("emits exactly n badges for n shapes", () => {
    const c = comp(shape("a", 100, 100, 80), shape("b", 350, 250, 50), shape("c", 620, 420, 30));
    const result = hierarchyLens(c);
    expect(result.primitives).toHaveLength(3);
    expect(result.primitives.every((p) => p.kind === "badge")).toBe(true);
  });

  it("emits no path primitives (distinct from eyeFlow)", () => {
    const c = comp(shape("a", 100, 100, 80), shape("b", 350, 250, 50), shape("c", 620, 420, 30));
    expect(hierarchyLens(c).primitives.some((p) => p.kind === "path")).toBe(false);
  });

  it("flat note for equal-size shapes at symmetric positions", () => {
    // Equilateral triangle of equal sizes → near-equal saliency → flat
    const c = comp(
      shape("a", 200, 200, 60),
      shape("b", 560, 200, 60),
      shape("c", 380, 460, 60),
    );
    expect(hierarchyLens(c).note.toLowerCase()).toMatch(/flat|identical|nearly/);
  });

  it("tied note when two shapes have near-equal weight", () => {
    const c = comp(
      shape("a", 200, 250, 80),
      shape("b", 200, 350, 80),
      shape("c", 600, 300, 30),
    );
    expect(hierarchyLens(c).note.toLowerCase()).toMatch(/tied|close in weight|adjacent/);
  });

  it("clear hierarchy note for dramatically different sizes", () => {
    const c = comp(
      shape("a", 350, 250, 100),
      shape("b", 150, 150, 50),
      shape("c", 640, 440, 25),
    );
    expect(hierarchyLens(c).note.toLowerCase()).toMatch(/clear|distinctly/);
  });
});

// ──────────────────────────────────────────────
// Grouping lens
// ──────────────────────────────────────────────

describe("grouping lens", () => {
  it("is suppressed for 1 shape", () => {
    expect(groupingLens(comp(shape("a", 100, 100, 50))).suppressed).toBeDefined();
  });

  it("is suppressed for 3 shapes", () => {
    const c = comp(shape("a", 100, 100, 50), shape("b", 200, 100, 50), shape("c", 100, 200, 50));
    expect(groupingLens(c).suppressed).toBeDefined();
  });

  it("is not suppressed for 4 shapes", () => {
    const c = comp(
      shape("a", 100, 100, 50), shape("b", 160, 100, 50),
      shape("c", 100, 160, 50), shape("d", 160, 160, 50),
    );
    expect(groupingLens(c).suppressed).toBeUndefined();
  });

  it("emits one hull for 4 tightly-clustered shapes", () => {
    const c = comp(
      shape("a", 100, 100, 50), shape("b", 160, 100, 50),
      shape("c", 100, 160, 50), shape("d", 160, 160, 50),
    );
    const hulls = groupingLens(c).primitives.filter((p) => p.kind === "hull");
    expect(hulls).toHaveLength(1);
  });

  it("hull has at least 3 points", () => {
    const c = comp(
      shape("a", 100, 100, 50), shape("b", 160, 100, 50),
      shape("c", 100, 160, 50), shape("d", 160, 160, 50),
    );
    const hull = groupingLens(c).primitives.find((p) => p.kind === "hull");
    if (hull && hull.kind === "hull") expect(hull.points.length).toBeGreaterThanOrEqual(3);
    else expect(hull).toBeDefined();
  });

  it("emits no hulls and an isolation note when all shapes are far apart", () => {
    const c = comp(
      shape("a", 50, 50, 50),
      shape("b", 700, 50, 50),
      shape("c", 50, 510, 50),
      shape("d", 700, 510, 50),
    );
    const result = groupingLens(c);
    expect(result.primitives.filter((p) => p.kind === "hull")).toHaveLength(0);
    expect(result.note.toLowerCase()).toMatch(/no proximity|isolated/);
  });

  it("note mentions 'one' group for a single cluster", () => {
    const c = comp(
      shape("a", 100, 100, 50), shape("b", 160, 100, 50),
      shape("c", 100, 160, 50), shape("d", 160, 160, 50),
    );
    expect(groupingLens(c).note.toLowerCase()).toMatch(/one|1/);
  });
});

// ──────────────────────────────────────────────
// Focal Conflict lens
// ──────────────────────────────────────────────

describe("focalConflict lens", () => {
  it("is suppressed for 1 shape", () => {
    expect(focalConflictLens(comp(shape("a", 200, 200, 80))).suppressed).toBeDefined();
  });

  it("is not suppressed for 2 shapes", () => {
    expect(
      focalConflictLens(comp(shape("a", 260, 230, 80), shape("b", 460, 230, 80))).suppressed
    ).toBeUndefined();
  });

  it("emits 2 rings for symmetric equal-size shapes (conflict)", () => {
    const c = comp(shape("a", 260, 230, 80), shape("b", 460, 230, 80));
    const result = focalConflictLens(c);
    expect(result.primitives.filter((p) => p.kind === "ring")).toHaveLength(2);
    expect(result.note.toLowerCase()).toMatch(/compet|conflict|lacks/);
  });

  it("emits 1 ring for a clear focal dominant", () => {
    const c = comp(shape("a", 350, 250, 100), shape("b", 50, 50, 25));
    const result = focalConflictLens(c);
    expect(result.primitives.filter((p) => p.kind === "ring")).toHaveLength(1);
    expect(result.note.toLowerCase()).toMatch(/single|dominant|focal/);
  });

  it("ring radius is proportional to shape size", () => {
    const c = comp(shape("a", 350, 250, 100), shape("b", 50, 50, 25));
    const ring = focalConflictLens(c).primitives.find((p) => p.kind === "ring");
    if (ring && ring.kind === "ring") {
      // radius = round(100 * 0.7 + 12) = 82
      expect(ring.radius).toBeCloseTo(82, 0);
    } else {
      expect(ring).toBeDefined();
    }
  });

  it("ring center is at shape center", () => {
    const c = comp(shape("a", 350, 250, 100), shape("b", 50, 50, 25));
    const ring = focalConflictLens(c).primitives.find((p) => p.kind === "ring");
    if (ring && ring.kind === "ring") {
      expect(ring.center.x).toBe(400); // 350 + 100/2
      expect(ring.center.y).toBe(300); // 250 + 100/2
    } else {
      expect(ring).toBeDefined();
    }
  });
});

// ──────────────────────────────────────────────
// CoachAnalyzer integration
// ──────────────────────────────────────────────

describe("analyzeComposition", () => {
  // Rich composition: 5 shapes → all lenses active
  const richComp = comp(
    shape("a", 100, 100, 80),
    shape("b", 350, 250, 60),
    shape("c", 600, 400, 50),
    shape("d", 200, 420, 40),
    shape("e", 620, 120, 35),
  );

  it("returns exactly 5 annotations", () => {
    expect(analyzeComposition(richComp, "balance").annotations).toHaveLength(5);
  });

  it("annotation set covers all 5 lens IDs", () => {
    const ids = analyzeComposition(richComp, "balance").annotations.map((a) => a.lens).sort();
    expect(ids).toEqual(["balance", "eyeFlow", "focalConflict", "grouping", "hierarchy"]);
  });

  it("lead lens matches principle: balance → balance", () => {
    expect(analyzeComposition(richComp, "balance").leadLens).toBe("balance");
  });

  it("lead lens matches principle: emphasis → focalConflict", () => {
    expect(analyzeComposition(richComp, "emphasis").leadLens).toBe("focalConflict");
  });

  it("lead lens matches principle: hierarchy → hierarchy", () => {
    expect(analyzeComposition(richComp, "hierarchy").leadLens).toBe("hierarchy");
  });

  it("lead lens matches principle: rhythm → eyeFlow", () => {
    expect(analyzeComposition(richComp, "rhythm").leadLens).toBe("eyeFlow");
  });

  it("lead lens matches principle: contrast → grouping", () => {
    expect(analyzeComposition(richComp, "contrast").leadLens).toBe("grouping");
  });

  it("no annotation has an empty note", () => {
    for (const a of analyzeComposition(richComp, "balance").annotations) {
      expect(a.note.trim().length).toBeGreaterThan(0);
    }
  });

  it("grouping is suppressed for compositions with 3 shapes", () => {
    const small = comp(shape("a", 100, 100, 80), shape("b", 400, 300, 60), shape("c", 620, 450, 50));
    const groupingAnn = analyzeComposition(small, "balance").annotations.find((a) => a.lens === "grouping");
    expect(groupingAnn?.suppressed).toBeDefined();
  });

  it("hierarchy is suppressed for compositions with 2 shapes", () => {
    const two = comp(shape("a", 100, 100, 80), shape("b", 500, 400, 60));
    const hierarchyAnn = analyzeComposition(two, "balance").annotations.find((a) => a.lens === "hierarchy");
    expect(hierarchyAnn?.suppressed).toBeDefined();
  });

  it("eyeFlow is suppressed for a single shape", () => {
    const one = comp(shape("a", 300, 200, 80));
    const eyeFlowAnn = analyzeComposition(one, "balance").annotations.find((a) => a.lens === "eyeFlow");
    expect(eyeFlowAnn?.suppressed).toBeDefined();
  });
});
