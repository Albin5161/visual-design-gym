// Splitmix32 — fast, deterministic PRNG seeded with a 32-bit integer.
// Never use Math.random() in domain code.
export function createRng(seed: number) {
  let s = seed >>> 0;

  function next(): number {
    s = (s + 0x9e3779b9) >>> 0;
    let z = s;
    z = ((z ^ (z >>> 16)) * 0x85ebca6b) >>> 0;
    z = ((z ^ (z >>> 13)) * 0xc2b2ae35) >>> 0;
    z = (z ^ (z >>> 16)) >>> 0;
    return z / 0x100000000; // [0, 1)
  }

  // Returns a float in [min, max)
  function float(min: number, max: number): number {
    return min + next() * (max - min);
  }

  // Returns an integer in [min, max] inclusive
  function int(min: number, max: number): number {
    return Math.floor(float(min, max + 1));
  }

  // Shuffles an array in place
  function shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = int(0, i);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  return { next, float, int, shuffle };
}

export type Rng = ReturnType<typeof createRng>;
