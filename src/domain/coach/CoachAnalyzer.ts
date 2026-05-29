import type { Composition, Principle, CoachReport, LensId } from "../shared/types";
import { balanceLens } from "./lenses/balance";

const PRINCIPLE_LEAD_LENS: Record<Principle, LensId> = {
  balance: "balance",
  emphasis: "focalConflict",
  contrast: "grouping",
  hierarchy: "hierarchy",
  rhythm: "eyeFlow",
  harmony: "balance",
};

export function analyzeComposition(
  composition: Composition,
  principle: Principle,
  _availableLenses?: LensId[]
): CoachReport {
  const annotations = [];

  // Sprint 1: only balance lens implemented
  if (principle === "balance" || principle === "harmony") {
    annotations.push(balanceLens(composition));
  }

  // For unimplemented principles, return a fallback heuristic
  if (annotations.length === 0) {
    annotations.push({
      lens: "balance" as LensId,
      primitives: [],
      note: "Coach analysis for this principle coming soon.",
      suppressed: { reason: "Lens not yet implemented" },
    });
  }

  return {
    annotations,
    leadLens: PRINCIPLE_LEAD_LENS[principle],
    fallback: annotations.some((a) => a.suppressed !== undefined),
  };
}
