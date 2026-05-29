import { describe, it, expect } from "vitest";
import { add, sub, distance, centroid, clamp, diagonal } from "../../src/domain/shared/geometry";
import { createRng } from "../../src/domain/shared/rng";
import { ok, err } from "../../src/domain/shared/result";

describe("geometry", () => {
  it("add", () => expect(add({ x: 1, y: 2 }, { x: 3, y: 4 })).toEqual({ x: 4, y: 6 }));
  it("sub", () => expect(sub({ x: 5, y: 6 }, { x: 1, y: 2 })).toEqual({ x: 4, y: 4 }));
  it("distance", () => expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBeCloseTo(5));
  it("centroid of 3 points", () => {
    const c = centroid([{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 0, y: 6 }]);
    expect(c.x).toBeCloseTo(2);
    expect(c.y).toBeCloseTo(2);
  });
  it("clamp", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
  it("diagonal", () => expect(diagonal(3, 4)).toBeCloseTo(5));
});

describe("rng", () => {
  it("same seed produces same sequence", () => {
    const a = createRng(42);
    const b = createRng(42);
    for (let i = 0; i < 10; i++) {
      expect(a.next()).toBe(b.next());
    }
  });

  it("different seeds produce different sequences", () => {
    const a = createRng(1);
    const b = createRng(2);
    const seqA = Array.from({ length: 5 }, () => a.next());
    const seqB = Array.from({ length: 5 }, () => b.next());
    expect(seqA).not.toEqual(seqB);
  });

  it("float is in [min, max)", () => {
    const rng = createRng(99);
    for (let i = 0; i < 50; i++) {
      const v = rng.float(10, 20);
      expect(v).toBeGreaterThanOrEqual(10);
      expect(v).toBeLessThan(20);
    }
  });

  it("int is in [min, max] inclusive", () => {
    const rng = createRng(7);
    const values = new Set<number>();
    for (let i = 0; i < 200; i++) values.add(rng.int(1, 3));
    expect(values).toContain(1);
    expect(values).toContain(2);
    expect(values).toContain(3);
  });
});

describe("result", () => {
  it("ok wraps value", () => {
    const r = ok(42);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe(42);
  });
  it("err wraps error", () => {
    const r = err("boom");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("boom");
  });
});
