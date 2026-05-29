import { describe, it, expect } from "vitest";
import type { Composition } from "../../src/domain/shared/types";
import { analyzeComposition } from "../../src/domain/coach/CoachAnalyzer";
import { balanceLens } from "../../src/domain/coach/lenses/balance";

const CANVAS = { width: 800, height: 600 };

function makeShape(id: string, x: number, y: number, size = 60) {
  return { id, type: "square" as const, pos: { x, y }, size, rotation: 0, color: "#fff", z: 0 };
}

describe("balance lens", () => {
  it("emits a vector primitive and a badge primitive", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 100, 100), makeShape("b", 600, 400)],
      canvas: CANVAS,
    };
    const ann = balanceLens(comp);
    expect(ann.lens).toBe("balance");
    expect(ann.primitives.some((p) => p.kind === "vector")).toBe(true);
    expect(ann.primitives.some((p) => p.kind === "badge")).toBe(true);
  });

  it("balanced composition has no suggestion", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 370, 270)],
      canvas: CANVAS,
    };
    const ann = balanceLens(comp);
    expect(ann.suggestion).toBeUndefined();
  });

  it("unbalanced composition provides a suggestion", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 10, 10), makeShape("b", 50, 50), makeShape("c", 20, 80)],
      canvas: CANVAS,
    };
    const ann = balanceLens(comp);
    expect(ann.suggestion).toBeDefined();
    expect(typeof ann.suggestion).toBe("string");
  });
});

describe("CoachAnalyzer", () => {
  it("returns a CoachReport for balance principle", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 100, 100)],
      canvas: CANVAS,
    };
    const report = analyzeComposition(comp, "balance");
    expect(report.annotations.length).toBeGreaterThan(0);
    expect(report.leadLens).toBe("balance");
  });

  it("every annotation has a non-empty note", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 200, 200), makeShape("b", 500, 400)],
      canvas: CANVAS,
    };
    const report = analyzeComposition(comp, "balance");
    for (const ann of report.annotations) {
      expect(ann.note.length).toBeGreaterThan(0);
    }
  });
});
