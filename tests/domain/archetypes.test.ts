import { describe, it, expect } from "vitest";
import { BALANCE_ARCHETYPES } from "../../src/domain/game/archetypes/balance";
import { scoreComposition } from "../../src/domain/scoring/ScoringEngine";
import { detectDegenerate } from "../../src/domain/scoring/antiGaming";

describe("Balance archetype solvability guarantee (GDD §5.2)", () => {
  for (const archetype of BALANCE_ARCHETYPES) {
    it(`${archetype.id} reference solution scores >= 90`, () => {
      const result = scoreComposition(archetype.referenceSolution, {
        principle: "balance",
        weights: { balance: 1 },
        tier: archetype.tier,
      });
      expect(result.overall).toBeGreaterThanOrEqual(90);
    });
  }
});

describe("Balance archetypes structural integrity", () => {
  it("each tier has at least 3 archetypes", () => {
    for (const tier of [1, 2, 3] as const) {
      const count = BALANCE_ARCHETYPES.filter((a) => a.tier === tier).length;
      expect(count).toBeGreaterThanOrEqual(3);
    }
  });

  it("all archetype IDs are unique", () => {
    const ids = BALANCE_ARCHETYPES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("all reference solutions stay within canvas bounds", () => {
    for (const archetype of BALANCE_ARCHETYPES) {
      const { canvas, shapes } = archetype.referenceSolution;
      for (const s of shapes) {
        expect(s.pos.x).toBeGreaterThanOrEqual(0);
        expect(s.pos.y).toBeGreaterThanOrEqual(0);
        expect(s.pos.x + s.size).toBeLessThanOrEqual(canvas.width);
        expect(s.pos.y + s.size).toBeLessThanOrEqual(canvas.height);
      }
    }
  });

  it("reference solutions are not flagged as degenerate", () => {
    for (const archetype of BALANCE_ARCHETYPES) {
      const flag = detectDegenerate(archetype.referenceSolution);
      expect(flag).toBeNull();
    }
  });
});
