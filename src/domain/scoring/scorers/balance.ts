import type { Composition, SubScore, ScoringProfile } from "../../shared/types";
import { centerOfMass } from "../primitives";
import { diagonal, distance, clamp } from "../../shared/geometry";

// Balance scorer: measures how close the center of visual mass is to the canvas center.
// Returns a raw 0–10 quality signal — tier adjustment is applied by ScoringEngine via applyTolerance.
export function scoreBalance(composition: Composition, profile: ScoringProfile): SubScore {
  const { canvas } = composition;
  const com = centerOfMass(composition);
  const canvasCenter = { x: canvas.width / 2, y: canvas.height / 2 };
  const canvasDiag = diagonal(canvas.width, canvas.height);

  // Normalized offset: 0 = perfect, 0.5 = CoM at canvas corner (maximum possible)
  const offset = distance(com, canvasCenter) / canvasDiag;

  // Linear quality signal: 1 at perfect center, 0 at the maximum possible offset
  const MAX_OFFSET = 0.5;
  const quality = clamp(1 - offset / MAX_OFFSET, 0, 1);
  const score = parseFloat((quality * 10).toFixed(2));

  return { principle: profile.principle, score: clamp(score, 0, 10) };
}
