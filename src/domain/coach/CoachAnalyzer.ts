import type { Composition, Principle, CoachReport, LensId, Annotation } from "../shared/types";
import { balanceLens } from "./lenses/balance";
import { eyeFlowLens } from "./lenses/eyeFlow";
import { hierarchyLens } from "./lenses/hierarchy";
import { groupingLens } from "./lenses/grouping";
import { focalConflictLens } from "./lenses/focalConflict";

const PRINCIPLE_LEAD_LENS: Record<Principle, LensId> = {
  balance: "balance",
  emphasis: "focalConflict",
  contrast: "grouping",
  hierarchy: "hierarchy",
  rhythm: "eyeFlow",
  harmony: "balance",
};

const ALL_LENSES: Record<LensId, (c: Composition) => Annotation> = {
  balance: balanceLens,
  eyeFlow: eyeFlowLens,
  hierarchy: hierarchyLens,
  grouping: groupingLens,
  focalConflict: focalConflictLens,
};

export function analyzeComposition(
  composition: Composition,
  principle: Principle,
  _availableLenses?: LensId[]
): CoachReport {
  const annotations = (Object.keys(ALL_LENSES) as LensId[]).map((id) =>
    ALL_LENSES[id](composition)
  );

  return {
    annotations,
    leadLens: PRINCIPLE_LEAD_LENS[principle],
  };
}
