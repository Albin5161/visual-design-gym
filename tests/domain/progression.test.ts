import { describe, it, expect } from "vitest";
import {
  updateEWMA,
  applyRepResult,
  createInitialProgressionState,
  selectNextChallenge,
} from "../../src/domain/progression/ProgressionEngine";
import { generateChallenge } from "../../src/domain/game/ChallengeGenerator";
import { submitRep } from "../../src/domain/game/GameEngine";
import { detectPlateau } from "../../src/domain/progression/plateau";
import { getDailySpec } from "../../src/domain/progression/dailySeed";

describe("EWMA", () => {
  it("converges toward new scores", () => {
    let rolling = 0;
    for (let i = 0; i < 20; i++) rolling = updateEWMA(rolling, 80);
    expect(rolling).toBeGreaterThan(70);
  });

  it("single perfect score from 0 = 40 (alpha=0.4)", () => {
    expect(updateEWMA(0, 100)).toBeCloseTo(40);
  });
});

describe("applyRepResult", () => {
  it("increments repsCompleted", () => {
    const state = createInitialProgressionState();
    const challenge = generateChallenge("balance", 1, 42);
    const result = submitRep(challenge, challenge.startComposition);
    const { updatedState } = applyRepResult(state, result);
    expect(updatedState.principles.balance.repsCompleted).toBe(1);
  });

  it("updates rolling score", () => {
    const state = createInitialProgressionState();
    const challenge = generateChallenge("balance", 1, 42);
    const result = submitRep(challenge, challenge.startComposition);
    const { updatedState } = applyRepResult(state, result);
    expect(updatedState.principles.balance.rollingScore).toBeGreaterThan(0);
  });

  it("tier unlocks when rolling score threshold is crossed", () => {
    let state = createInitialProgressionState();
    // Force the rolling score high enough and enough reps
    state = {
      ...state,
      principles: {
        ...state.principles,
        balance: {
          ...state.principles.balance,
          rollingScore: 60,
          repsCompleted: 4, // at the boundary
          tier: 1,
        },
      },
    };
    const challenge = generateChallenge("balance", 1, 99);
    // Craft a result with a high score
    const result = submitRep(challenge, challenge.startComposition);
    // Override score to 100 for test determinism
    const highResult = { ...result, score: { ...result.score, overall: 100 } };
    const { unlocks } = applyRepResult(state, highResult);
    // After a 100-score rep with rolling=60 already and 4 reps, rolling becomes ~72, reps=5
    // Tier 2 requires rolling >= 55, reps >= 4 — should unlock
    const tierUnlock = unlocks.find((u) => u.kind === "tier" && u.principle === "balance");
    expect(tierUnlock).toBeDefined();
  });
});

describe("selectNextChallenge", () => {
  it("selects balance when it is the only unlocked principle", () => {
    const state = createInitialProgressionState();
    const spec = selectNextChallenge(state);
    expect(spec.principle).toBe("balance");
  });
});

describe("plateau detection", () => {
  it("detects plateau when scores cluster below threshold", () => {
    const scores = [42, 44, 41, 43, 42];
    const result = detectPlateau(scores, 55);
    expect(result).not.toBeNull();
  });

  it("no plateau when scores vary widely", () => {
    const scores = [20, 50, 80, 30, 90];
    const result = detectPlateau(scores, 55);
    expect(result).toBeNull();
  });

  it("no plateau when scores are above threshold", () => {
    const scores = [70, 72, 68, 71, 73];
    const result = detectPlateau(scores, 55);
    expect(result).toBeNull();
  });
});

describe("recentArchetypeIds tracking", () => {
  function doRep(state: ReturnType<typeof createInitialProgressionState>, archetypeId: string) {
    const challenge = generateChallenge("balance", 1, 42);
    // Override archetypeId to control which ID gets recorded
    const challengeWithId = { ...challenge, archetypeId };
    const result = submitRep(challengeWithId, challengeWithId.startComposition);
    return applyRepResult(state, result);
  }

  it("records the archetype ID of the completed rep", () => {
    const state = createInitialProgressionState();
    const { updatedState } = doRep(state, "balance-l1-left-clump");
    expect(updatedState.principles.balance.recentArchetypeIds).toContain("balance-l1-left-clump");
  });

  it("most recent archetype is first in the list", () => {
    let state = createInitialProgressionState();
    ({ updatedState: state } = doRep(state, "balance-l1-left-clump"));
    ({ updatedState: state } = doRep(state, "balance-l1-top-heavy"));
    const ids = state.principles.balance.recentArchetypeIds;
    expect(ids[0]).toBe("balance-l1-top-heavy");
    expect(ids[1]).toBe("balance-l1-left-clump");
  });

  it("caps at 3 entries after more than 3 reps", () => {
    let state = createInitialProgressionState();
    const archetypes = ["a", "b", "c", "d"];
    for (const id of archetypes) {
      ({ updatedState: state } = doRep(state, id));
    }
    const ids = state.principles.balance.recentArchetypeIds;
    expect(ids).toHaveLength(3);
    expect(ids).toEqual(["d", "c", "b"]); // oldest ("a") dropped
  });

  it("selectNextChallenge passes stored IDs, not an empty array", () => {
    let state = createInitialProgressionState();
    ({ updatedState: state } = doRep(state, "balance-l1-left-clump"));
    const spec = selectNextChallenge(state);
    expect(spec.recentArchetypeIds).toContain("balance-l1-left-clump");
  });

  it("generateChallenge avoids recent archetype when an alternative exists", () => {
    // With only balance-l1-left-clump in the recency list, the generator must pick
    // the other L1 archetype (balance-l1-top-heavy) when it exists in the pool.
    const seenIds = new Set<string>();
    // Run enough trials with different seeds to confirm variety
    for (let seed = 0; seed < 50; seed++) {
      const ch = generateChallenge("balance", 1, seed, ["balance-l1-left-clump"]);
      seenIds.add(ch.archetypeId);
    }
    // Must never select the excluded archetype (fresh pool has only top-heavy)
    expect(seenIds.has("balance-l1-left-clump")).toBe(false);
    expect(seenIds.has("balance-l1-top-heavy")).toBe(true);
  });

  it("falls back to full pool when all archetypes are recent", () => {
    // Both L1 archetypes in the recency list → fresh is empty → use full pool
    const recentBoth = ["balance-l1-left-clump", "balance-l1-top-heavy", "balance-l1-left-clump"];
    // Should not throw and should return a valid challenge
    expect(() => generateChallenge("balance", 1, 42, recentBoth)).not.toThrow();
    const ch = generateChallenge("balance", 1, 42, recentBoth);
    expect(ch.archetypeId).toBeDefined();
  });
});

describe("dailySeed", () => {
  it("same user + date → same spec", () => {
    const a = getDailySpec("user1", "2026-01-15", ["balance"]);
    const b = getDailySpec("user1", "2026-01-15", ["balance"]);
    expect(a).toEqual(b);
  });

  it("different dates → different specs", () => {
    const a = getDailySpec("user1", "2026-01-15", ["balance"]);
    const b = getDailySpec("user1", "2026-01-16", ["balance"]);
    expect(a.seed).not.toBe(b.seed);
  });
});
