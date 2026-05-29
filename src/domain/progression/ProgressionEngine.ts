import type { Principle, ProgressionState, RepResult, Tier, UnlockEvent } from "../shared/types";
import { evaluateUnlocks, PRINCIPLE_ORDER } from "./unlockRules";

const EWMA_ALPHA = 0.4; // GDD §3.1

export interface NextChallengeSpec {
  principle: Principle;
  tier: Tier;
  seed: number;
  recentArchetypeIds: string[];
}

export interface ProgressionUpdate {
  updatedState: ProgressionState;
  unlocks: UnlockEvent[];
}

// Update EWMA rolling score after a rep
export function updateEWMA(current: number, newScore: number): number {
  return EWMA_ALPHA * newScore + (1 - EWMA_ALPHA) * current;
}

// Apply a rep result to the progression state. Returns updated state + unlock events.
export function applyRepResult(
  state: ProgressionState,
  result: RepResult
): ProgressionUpdate {
  const principle = result.challenge.principle;
  const pp = state.principles[principle];
  const repScore = result.score.overall;

  const newRolling = updateEWMA(pp.rollingScore, repScore);
  const newReps = pp.repsCompleted + 1;

  // Update the progression state (immutable)
  let updatedPP = {
    ...pp,
    rollingScore: parseFloat(newRolling.toFixed(2)),
    repsCompleted: newReps,
    lastSeenAt: Date.now(),
    recentArchetypeIds: [result.challenge.archetypeId, ...pp.recentArchetypeIds].slice(0, 3),
  };

  // Evaluate unlocks against updated state
  const updatedState: ProgressionState = {
    ...state,
    principles: { ...state.principles, [principle]: updatedPP },
  };

  const unlocks = evaluateUnlocks(updatedState, principle);

  // Apply unlocks to state
  let finalState = updatedState;
  for (const event of unlocks) {
    if (event.kind === "tier" && event.tier) {
      const p = event.principle;
      finalState = {
        ...finalState,
        principles: {
          ...finalState.principles,
          [p]: { ...finalState.principles[p], tier: event.tier },
        },
      };
    }
    if (event.kind === "principle") {
      const p = event.principle;
      const currentPP = finalState.principles[p];
      if (!currentPP.mastered && p === principle) {
        // Mark current principle as mastered
        finalState = {
          ...finalState,
          principles: {
            ...finalState.principles,
            [p]: { ...finalState.principles[p], mastered: true },
          },
        };
      } else if (!currentPP.unlocked) {
        // Unlock the next principle
        finalState = {
          ...finalState,
          principles: {
            ...finalState.principles,
            [p]: { ...finalState.principles[p], unlocked: true },
          },
        };
      }
    }
  }

  // TODO: implement score history tracking for plateau detection
  return { updatedState: finalState, unlocks };
}

// Select the next challenge spec based on current progression state.
export function selectNextChallenge(state: ProgressionState): NextChallengeSpec {
  // Find unlocked principles, ordered by priority
  const unlocked = PRINCIPLE_ORDER.filter((p) => state.principles[p].unlocked);
  if (unlocked.length === 0) {
    // Fallback: always start with balance
    return { principle: "balance", tier: 1, seed: Date.now() % 1000000, recentArchetypeIds: [] };
  }

  // Select weakest unlocked principle (lowest rolling score)
  const sorted = [...unlocked].sort(
    (a, b) => state.principles[a].rollingScore - state.principles[b].rollingScore
  );

  const principle = sorted[0];
  const pp = state.principles[principle];

  // Seed based on current time + reps so each challenge is unique
  const seed = (Date.now() + pp.repsCompleted * 7919) % 1000000;

  return {
    principle,
    tier: pp.tier,
    seed,
    recentArchetypeIds: pp.recentArchetypeIds,
  };
}

// Build the initial progression state for a new user (Balance unlocked, all others locked).
export function createInitialProgressionState(): ProgressionState {
  const locked = {
    unlocked: false,
    tier: 1 as Tier,
    rollingScore: 0,
    repsCompleted: 0,
    lastSeenAt: 0,
    mastered: false,
    recentArchetypeIds: [] as string[],
  };

  return {
    principles: {
      balance: { ...locked, unlocked: true },
      emphasis: { ...locked },
      contrast: { ...locked },
      hierarchy: { ...locked },
      rhythm: { ...locked },
      harmony: { ...locked },
    },
    globalStreak: 0,
    freezeTokens: 0,
    lastDailyDate: null,
  };
}
