import type { Challenge, Composition, ID, Vec2, RepResult } from "../shared/types";
import { clamp } from "../shared/geometry";
import { scoreComposition } from "../scoring/ScoringEngine";
import { analyzeComposition } from "../coach/CoachAnalyzer";

// Applies a move to a shape, clamping to canvas bounds.
// Returns a new Composition (immutable).
export function applyMove(composition: Composition, shapeId: ID, newPos: Vec2): Composition {
  const { canvas } = composition;
  const shapes = composition.shapes.map((s) => {
    if (s.id !== shapeId) return s;
    return {
      ...s,
      pos: {
        x: clamp(newPos.x, 0, canvas.width - s.size),
        y: clamp(newPos.y, 0, canvas.height - s.size),
      },
    };
  });
  return { ...composition, shapes };
}

// Returns true if the composition is different enough from the start to be submitted.
export function canSubmit(current: Composition, start: Composition): boolean {
  for (let i = 0; i < current.shapes.length; i++) {
    const cs = current.shapes[i];
    const ss = start.shapes[i];
    if (!ss) return true;
    const dx = Math.abs(cs.pos.x - ss.pos.x);
    const dy = Math.abs(cs.pos.y - ss.pos.y);
    if (dx > 2 || dy > 2) return true; // at least one shape moved meaningfully
  }
  return false;
}

// Evaluates a submission: runs scoring + coaching, returns a RepResult.
export function submitRep(challenge: Challenge, finalComposition: Composition): RepResult {
  const score = scoreComposition(finalComposition, challenge.scoringProfile);
  const coach = analyzeComposition(finalComposition, challenge.principle, challenge.coachLenses);
  return { challenge, finalComposition, score, coach };
}
