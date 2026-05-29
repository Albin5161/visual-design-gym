import type { Composition, Tier } from "../../shared/types";

// An archetype defines a hand-authored starting scenario for a principle.
// Each archetype is engineered around a specific beginner mistake.
export interface Archetype {
  id: string;
  tier: Tier;
  objectiveText: string;
  // The "unsolved" starting layout — embodies a specific mistake
  startComposition: Composition;
  // A known-good reference solution for instructor reference (not used for auto-validation in Sprint 1)
  referenceSolution: Composition;
  // Which coach lens to lead with
  coachLenses: string[];
}
