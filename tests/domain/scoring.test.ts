import { describe, it, expect } from "vitest";
import type { Composition, ScoringProfile } from "../../src/domain/shared/types";
import { scoreComposition } from "../../src/domain/scoring/ScoringEngine";
import { centerOfMass } from "../../src/domain/scoring/primitives";
import { detectDegenerate } from "../../src/domain/scoring/antiGaming";

const CANVAS = { width: 800, height: 600 };

function makeShape(
  id: string,
  x: number,
  y: number,
  size = 60
): Composition["shapes"][0] {
  return { id, type: "square", pos: { x, y }, size, rotation: 0, color: "#ffffff", z: 0 };
}

const balanceProfile: ScoringProfile = {
  principle: "balance",
  weights: { balance: 1 },
  tier: 1,
};

describe("centerOfMass", () => {
  it("centered composition", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 370, 270)], // center: 400, 300
      canvas: CANVAS,
    };
    const com = centerOfMass(comp);
    expect(com.x).toBeCloseTo(400);
    expect(com.y).toBeCloseTo(300);
  });

  it("two symmetric shapes average to center", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 100, 270), makeShape("b", 640, 270)],
      canvas: CANVAS,
    };
    const com = centerOfMass(comp);
    expect(com.x).toBeCloseTo(400);
    expect(com.y).toBeCloseTo(300);
  });
});

describe("balance scorer", () => {
  it("perfectly centered composition scores near 100 at L1", () => {
    // Shape center at canvas center (370, 270) with size 60 → center at 400, 300
    const comp: Composition = {
      shapes: [makeShape("a", 370, 270)],
      canvas: CANVAS,
    };
    const result = scoreComposition(comp, balanceProfile);
    expect(result.overall).toBeGreaterThanOrEqual(90);
  });

  it("clumped-left composition scores low", () => {
    const comp: Composition = {
      shapes: [
        makeShape("a", 10, 100),
        makeShape("b", 80, 150),
        makeShape("c", 30, 250),
      ],
      canvas: CANVAS,
    };
    const result = scoreComposition(comp, balanceProfile);
    expect(result.overall).toBeLessThan(50);
  });

  it("score is higher for L1 than L3 on same mediocre arrangement", () => {
    const comp: Composition = {
      shapes: [
        makeShape("a", 200, 200),
        makeShape("b", 300, 200),
      ],
      canvas: CANVAS,
    };
    const l1 = scoreComposition(comp, { ...balanceProfile, tier: 1 });
    const l3 = scoreComposition(comp, { ...balanceProfile, tier: 3 });
    expect(l1.overall).toBeGreaterThan(l3.overall);
  });

  it("score is deterministic: same input → same output", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 300, 250), makeShape("b", 450, 310)],
      canvas: CANVAS,
    };
    const r1 = scoreComposition(comp, balanceProfile);
    const r2 = scoreComposition(comp, balanceProfile);
    expect(r1.overall).toBe(r2.overall);
  });

  it("score stays in [0, 100]", () => {
    const extremes = [
      [makeShape("a", 0, 0)],
      [makeShape("a", 740, 540)],
      [makeShape("a", 370, 270)],
    ];
    for (const shapes of extremes) {
      const comp: Composition = { shapes, canvas: CANVAS };
      const r = scoreComposition(comp, balanceProfile);
      expect(r.overall).toBeGreaterThanOrEqual(0);
      expect(r.overall).toBeLessThanOrEqual(100);
    }
  });
});

describe("anti-gaming — minimum spread and overlap", () => {
  // center-pile: 5 shapes within a 120×90px box near canvas center.
  // maxDist ≈ 150px > stacked threshold, no overlaps — caught by clustered check.
  const centerPileComp: Composition = {
    shapes: [
      makeShape("a", 310, 240), // center (340, 270)
      makeShape("b", 430, 240), // center (460, 270)
      makeShape("c", 310, 330), // center (340, 360)
      makeShape("d", 430, 330), // center (460, 360)
      makeShape("e", 370, 285), // center (400, 315)
    ],
    canvas: CANVAS,
  };

  // overlapping: 3 large shapes spread ≈100px apart but centers < (sizeA+sizeB)/2.
  // maxDist ≈ 100px ≥ stacked threshold; 2/3 pairs physically overlap.
  const overlappingComp: Composition = {
    shapes: [
      makeShape("a", 300, 200, 100), // center (350, 250)
      makeShape("b", 360, 250, 100), // center (410, 300) — dist≈78px < minSep 100
      makeShape("c", 300, 300, 100), // center (350, 350) — dist from b ≈78px < 100
    ],
    canvas: CANVAS,
  };

  it("center-pile is flagged as clustered", () => {
    expect(detectDegenerate(centerPileComp)).toBe("clustered");
  });

  it("center-pile scores at most 40", () => {
    const result = scoreComposition(centerPileComp, balanceProfile);
    expect(result.overall).toBeLessThanOrEqual(40);
    expect(result.flagged).toBe("clustered");
  });

  it("overlapping shapes are flagged as stacked", () => {
    expect(detectDegenerate(overlappingComp)).toBe("stacked");
  });

  it("overlapping shapes score at most 40", () => {
    const result = scoreComposition(overlappingComp, balanceProfile);
    expect(result.overall).toBeLessThanOrEqual(40);
    expect(result.flagged).toBe("stacked");
  });

  it("intentional asymmetric composition is not flagged", () => {
    // Large shape left, three small shapes distributed on right — legitimately asymmetric.
    // CoM roughly centered; shapes span most of the canvas width.
    const comp: Composition = {
      shapes: [
        makeShape("a", 80, 200, 90),  // center (125, 245) — large, left
        makeShape("b", 500, 100, 40), // center (520, 120) — small, top-right
        makeShape("c", 550, 300, 40), // center (570, 320) — small, mid-right
        makeShape("d", 500, 450, 40), // center (520, 470) — small, bottom-right
      ],
      canvas: CANVAS,
    };
    expect(detectDegenerate(comp)).toBeNull();
  });
});

describe("anti-gaming", () => {
  it("stacked shapes are flagged", () => {
    const comp: Composition = {
      shapes: [
        makeShape("a", 400, 300),
        makeShape("b", 401, 301),
        makeShape("c", 402, 300),
      ],
      canvas: CANVAS,
    };
    expect(detectDegenerate(comp)).toBe("stacked");
  });

  it("cornered shapes are flagged", () => {
    // Shapes in different corners — spread wide (maxDist >> 96px) but all in corner zones
    const comp: Composition = {
      shapes: [
        makeShape("a", 5, 5),     // center (35, 35)   — top-left corner zone
        makeShape("b", 710, 5),   // center (740, 35)  — top-right corner zone
        makeShape("c", 5, 510),   // center (35, 540)  — bottom-left corner zone
      ],
      canvas: CANVAS,
    };
    expect(detectDegenerate(comp)).toBe("cornered");
  });

  it("normal spread is not flagged", () => {
    const comp: Composition = {
      shapes: [
        makeShape("a", 100, 100),
        makeShape("b", 400, 300),
        makeShape("c", 650, 500),
      ],
      canvas: CANVAS,
    };
    expect(detectDegenerate(comp)).toBeNull();
  });
});
