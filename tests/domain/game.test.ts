import { describe, it, expect } from "vitest";
import { applyMove, canSubmit, submitRep } from "../../src/domain/game/GameEngine";
import { generateChallenge } from "../../src/domain/game/ChallengeGenerator";
import type { Composition } from "../../src/domain/shared/types";

const CANVAS = { width: 800, height: 600 };

function makeShape(id: string, x: number, y: number, size = 60) {
  return { id, type: "square" as const, pos: { x, y }, size, rotation: 0, color: "#fff", z: 0 };
}

describe("applyMove", () => {
  it("moves a shape to the new position", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 100, 100)],
      canvas: CANVAS,
    };
    const result = applyMove(comp, "a", { x: 300, y: 200 });
    expect(result.shapes[0].pos).toEqual({ x: 300, y: 200 });
  });

  it("clamps position to canvas bounds", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 100, 100, 80)],
      canvas: CANVAS,
    };
    // Attempt to move off right/bottom edge
    const result = applyMove(comp, "a", { x: 900, y: 700 });
    expect(result.shapes[0].pos.x).toBe(CANVAS.width - 80);
    expect(result.shapes[0].pos.y).toBe(CANVAS.height - 80);
  });

  it("does not mutate the original composition", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 100, 100)],
      canvas: CANVAS,
    };
    const original = { ...comp.shapes[0].pos };
    applyMove(comp, "a", { x: 400, y: 300 });
    expect(comp.shapes[0].pos).toEqual(original);
  });
});

describe("canSubmit", () => {
  it("returns false when composition is unchanged", () => {
    const comp: Composition = {
      shapes: [makeShape("a", 100, 100), makeShape("b", 300, 200)],
      canvas: CANVAS,
    };
    expect(canSubmit(comp, comp)).toBe(false);
  });

  it("returns true when a shape has moved meaningfully", () => {
    const start: Composition = {
      shapes: [makeShape("a", 100, 100)],
      canvas: CANVAS,
    };
    const current = applyMove(start, "a", { x: 400, y: 300 });
    expect(canSubmit(current, start)).toBe(true);
  });
});

describe("ChallengeGenerator", () => {
  it("generates a challenge for balance tier 1", () => {
    const ch = generateChallenge("balance", 1, 42);
    expect(ch.principle).toBe("balance");
    expect(ch.tier).toBe(1);
    expect(ch.shapeSetLocked).toBe(true);
    expect(ch.startComposition.shapes.length).toBeGreaterThan(0);
  });

  it("same seed produces the same challenge", () => {
    const a = generateChallenge("balance", 1, 123);
    const b = generateChallenge("balance", 1, 123);
    expect(a.id).toBe(b.id);
    expect(a.startComposition.shapes.map((s) => s.pos)).toEqual(
      b.startComposition.shapes.map((s) => s.pos)
    );
  });

  it("different seeds produce different jitter", () => {
    const a = generateChallenge("balance", 1, 1);
    const b = generateChallenge("balance", 1, 99999);
    // At least one shape position differs (jitter varies by seed)
    const differ = a.startComposition.shapes.some(
      (s, i) =>
        s.pos.x !== b.startComposition.shapes[i].pos.x ||
        s.pos.y !== b.startComposition.shapes[i].pos.y
    );
    expect(differ).toBe(true);
  });
});

describe("submitRep", () => {
  it("returns a RepResult with score and coach report", () => {
    const challenge = generateChallenge("balance", 1, 42);
    const result = submitRep(challenge, challenge.startComposition);
    expect(result.score.overall).toBeGreaterThanOrEqual(0);
    expect(result.score.overall).toBeLessThanOrEqual(100);
    expect(result.coach.annotations.length).toBeGreaterThan(0);
  });
});
