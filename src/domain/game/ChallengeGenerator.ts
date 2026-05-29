import type { Challenge, Principle, Tier } from "../shared/types";
import { createRng } from "../shared/rng";
import { getBalanceArchetypes } from "./archetypes/balance";
import type { Archetype } from "./archetypes/types";

function getArchetypes(principle: Principle, tier: Tier): Archetype[] {
  switch (principle) {
    case "balance":
      return getBalanceArchetypes(tier);
    default:
      return [];
  }
}

// Jitters shape positions slightly using the seeded RNG so each challenge
// feels slightly different even from the same archetype.
// Only positions are jittered; size/color/type/rotation remain locked.
function jitterPositions(archetype: Archetype, seed: number): Archetype {
  const rng = createRng(seed);
  const { canvas } = archetype.startComposition;

  const shapes = archetype.startComposition.shapes.map((s) => {
    const jitterX = rng.float(-15, 15);
    const jitterY = rng.float(-15, 15);
    const newX = Math.max(0, Math.min(canvas.width - s.size, s.pos.x + jitterX));
    const newY = Math.max(0, Math.min(canvas.height - s.size, s.pos.y + jitterY));
    return { ...s, pos: { x: Math.round(newX), y: Math.round(newY) } };
  });

  return {
    ...archetype,
    startComposition: { ...archetype.startComposition, shapes },
  };
}

export function generateChallenge(
  principle: Principle,
  tier: Tier,
  seed: number,
  recentArchetypeIds: string[] = []
): Challenge {
  const archetypes = getArchetypes(principle, tier);
  if (archetypes.length === 0) {
    throw new Error(`No archetypes available for principle=${principle} tier=${tier}`);
  }

  const rng = createRng(seed);

  // Prefer archetypes not recently seen
  const fresh = archetypes.filter((a) => !recentArchetypeIds.includes(a.id));
  const pool = fresh.length > 0 ? fresh : archetypes;

  const idx = rng.int(0, pool.length - 1);
  const archetype = jitterPositions(pool[idx], seed + 1);

  const id = `${principle}-${tier}-${seed}`;

  return {
    id,
    archetypeId: archetype.id,
    principle,
    tier,
    objectiveText: archetype.objectiveText,
    startComposition: archetype.startComposition,
    shapeSetLocked: true,
    scoringProfile: {
      principle,
      weights: { [principle]: 1 },
      tier,
    },
    coachLenses: archetype.coachLenses as Challenge["coachLenses"],
    seed,
  };
}
