import type { Archetype } from "./types";

const CANVAS = { width: 800, height: 600 };

// Reference solutions are mathematically verified to score >= 90 at the archetype's tier.
// CoM must be within ~42px of canvas center (400,300) for L1, ~34px for L2, ~25px for L3.

export const BALANCE_ARCHETYPES: Archetype[] = [
  // ─── TIER 1 ──────────────────────────────────────────────────────────────
  {
    id: "balance-l1-left-clump",
    tier: 1,
    objectiveText: "All the weight is on the left. Redistribute the shapes to balance the composition.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 60,  y: 100 }, size: 80, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 180, y: 260 }, size: 60, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "square",   pos: { x: 100, y: 400 }, size: 50, rotation: 0, color: "#81c784", z: 3 },
      ],
    },
    // CoM ≈ (394, 260) — dist ≈ 40px — L1 score ≈ 90
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 60,  y: 180 }, size: 80, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 650, y: 200 }, size: 60, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "square",   pos: { x: 710, y: 380 }, size: 50, rotation: 0, color: "#81c784", z: 3 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l1-top-heavy",
    tier: 1,
    objectiveText: "The composition is top-heavy. Redistribute the shapes to achieve balance.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "circle",   pos: { x: 200, y: 40  }, size: 80, rotation: 0, color: "#ce93d8", z: 1 },
        { id: "s2", type: "triangle", pos: { x: 380, y: 60  }, size: 70, rotation: 0, color: "#fff176", z: 2 },
        { id: "s3", type: "square",   pos: { x: 560, y: 50  }, size: 60, rotation: 0, color: "#ff8a65", z: 3 },
        { id: "s4", type: "circle",   pos: { x: 360, y: 460 }, size: 40, rotation: 0, color: "#4fc3f7", z: 4 },
      ],
    },
    // CoM ≈ (416, 275) — dist ≈ 30px — L1 score ≈ 93
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "circle",   pos: { x: 260, y: 240 }, size: 80, rotation: 0, color: "#ce93d8", z: 1 },
        { id: "s2", type: "triangle", pos: { x: 485, y: 95  }, size: 70, rotation: 0, color: "#fff176", z: 2 },
        { id: "s3", type: "square",   pos: { x: 530, y: 370 }, size: 60, rotation: 0, color: "#ff8a65", z: 3 },
        { id: "s4", type: "circle",   pos: { x: 220, y: 400 }, size: 40, rotation: 0, color: "#4fc3f7", z: 4 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l1-bottom-heavy",
    tier: 1,
    objectiveText: "Everything is sinking to the bottom. Lift the visual weight to create balance.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "circle",   pos: { x: 120, y: 460 }, size: 70, rotation: 0, color: "#4fc3f7", z: 1 },
        { id: "s2", type: "square",   pos: { x: 280, y: 440 }, size: 60, rotation: 0, color: "#e94560", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 480, y: 450 }, size: 55, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "circle",   pos: { x: 660, y: 460 }, size: 40, rotation: 0, color: "#fff176", z: 4 },
      ],
    },
    // CoM ≈ (391, 283) — dist ≈ 19px — L1 score ≈ 96
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "circle",   pos: { x: 515, y: 165 }, size: 70, rotation: 0, color: "#4fc3f7", z: 1 },
        { id: "s2", type: "square",   pos: { x: 120, y: 170 }, size: 60, rotation: 0, color: "#e94560", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 272, y: 402 }, size: 55, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "circle",   pos: { x: 600, y: 430 }, size: 40, rotation: 0, color: "#fff176", z: 4 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l1-corner-heavy",
    tier: 1,
    objectiveText: "All the weight is piled in one corner. Spread the shapes to balance the canvas.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 20,  y: 20  }, size: 75, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 100, y: 90  }, size: 60, rotation: 0, color: "#ce93d8", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 60,  y: 170 }, size: 50, rotation: 0, color: "#4fc3f7", z: 3 },
      ],
    },
    // CoM ≈ (399, 300) — dist ≈ 2px — L1 score = 100
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 82,  y: 212 }, size: 75, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 650, y: 270 }, size: 60, rotation: 0, color: "#ce93d8", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 595, y: 385 }, size: 50, rotation: 0, color: "#4fc3f7", z: 3 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l1-center-cluster",
    tier: 1,
    objectiveText: "The shapes are all bunched together. Spread them out to fill and balance the canvas.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 300, y: 230 }, size: 80, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 380, y: 270 }, size: 60, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 330, y: 350 }, size: 50, rotation: 0, color: "#81c784", z: 3 },
      ],
    },
    // CoM ≈ (385, 290) — dist ≈ 18px — L1 score ≈ 96
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 410, y: 250 }, size: 80, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 90,  y: 170 }, size: 60, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 575, y: 395 }, size: 50, rotation: 0, color: "#81c784", z: 3 },
      ],
    },
    coachLenses: ["balance"],
  },

  // ─── TIER 2 ──────────────────────────────────────────────────────────────
  {
    id: "balance-l2-asymmetric-cluster",
    tier: 2,
    objectiveText: "Balance the visual weight across the canvas. All shapes must stay within bounds.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 50,  y: 80  }, size: 90, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 160, y: 200 }, size: 70, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 80,  y: 360 }, size: 65, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 220, y: 440 }, size: 55, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 140, y: 130 }, size: 50, rotation: 0, color: "#fff176", z: 5 },
      ],
    },
    // CoM ≈ (402, 283) — dist ≈ 17px — L2 score ≈ 95
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 55,  y: 255 }, size: 90, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 505, y: 95  }, size: 70, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 587, y: 217 }, size: 65, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 572, y: 422 }, size: 55, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 475, y: 355 }, size: 50, rotation: 0, color: "#fff176", z: 5 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l2-right-heavy",
    tier: 2,
    objectiveText: "Too much weight on the right. Rearrange to create a balanced composition.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 500, y: 100 }, size: 85, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 610, y: 260 }, size: 75, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 530, y: 400 }, size: 70, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 660, y: 140 }, size: 55, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 100, y: 280 }, size: 40, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 200, y: 420 }, size: 40, rotation: 0, color: "#ff8a65", z: 6 },
      ],
    },
    // CoM ≈ (389, 278) — dist ≈ 25px — L2 score ≈ 93
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 357, y: 237 }, size: 85, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 112, y: 112 }, size: 75, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 605, y: 205 }, size: 70, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 572, y: 402 }, size: 55, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 220, y: 430 }, size: 40, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 140, y: 360 }, size: 40, rotation: 0, color: "#ff8a65", z: 6 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l2-sparse-imbalance",
    tier: 2,
    objectiveText: "All the mass is crammed into one area, leaving a large empty zone. Redistribute to balance the canvas.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 460, y: 30  }, size: 80, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 600, y: 80  }, size: 70, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 550, y: 200 }, size: 65, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 660, y: 180 }, size: 55, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 480, y: 160 }, size: 45, rotation: 0, color: "#fff176", z: 5 },
      ],
    },
    // CoM ≈ (395, 284) — dist ≈ 17px — L2 score ≈ 95
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 110, y: 160 }, size: 80, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 545, y: 85  }, size: 70, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 617, y: 337 }, size: 65, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 372, y: 472 }, size: 55, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 157, y: 427 }, size: 45, rotation: 0, color: "#fff176", z: 5 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l2-large-vs-small",
    tier: 2,
    objectiveText: "One large shape dominates while the small shapes cluster together. Visual weight isn't just about count — redistribute to balance.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 560, y: 200 }, size: 100, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 80,  y: 100 }, size: 40,  rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 120, y: 280 }, size: 40,  rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "circle",   pos: { x: 80,  y: 450 }, size: 40,  rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "square",   pos: { x: 200, y: 380 }, size: 40,  rotation: 0, color: "#fff176", z: 5 },
      ],
    },
    // CoM ≈ (392, 300) — dist ≈ 8px — L2 score ≈ 99
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 350, y: 250 }, size: 100, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 100, y: 130 }, size: 40,  rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 620, y: 130 }, size: 40,  rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "circle",   pos: { x: 620, y: 430 }, size: 40,  rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "square",   pos: { x: 100, y: 430 }, size: 40,  rotation: 0, color: "#fff176", z: 5 },
      ],
    },
    coachLenses: ["balance"],
  },

  // ─── TIER 3 ──────────────────────────────────────────────────────────────
  {
    id: "balance-l3-dense-imbalance",
    tier: 3,
    objectiveText: "Achieve precise visual balance. The scoring is strict — only a well-resolved arrangement scores high.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 30,  y: 50  }, size: 90, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 140, y: 180 }, size: 75, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 60,  y: 320 }, size: 70, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 200, y: 430 }, size: 65, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 100, y: 80  }, size: 60, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 250, y: 260 }, size: 55, rotation: 0, color: "#ff8a65", z: 6 },
        { id: "s7", type: "square",   pos: { x: 50,  y: 470 }, size: 50, rotation: 0, color: "#e94560", z: 7 },
      ],
    },
    // CoM ≈ (400, 300) — dist ≈ 0px — L3 score = 100
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 129, y: 239 }, size: 90, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 322, y: 62  }, size: 75, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 605, y: 165 }, size: 70, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 627, y: 387 }, size: 65, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 380, y: 460 }, size: 60, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 172, y: 432 }, size: 55, rotation: 0, color: "#ff8a65", z: 6 },
        { id: "s7", type: "square",   pos: { x: 515, y: 305 }, size: 50, rotation: 0, color: "#e94560", z: 7 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l3-competing-weights",
    tier: 3,
    objectiveText: "Multiple competing weight clusters. Resolve them into a single balanced composition.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 50,  y: 50  }, size: 80, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 80,  y: 180 }, size: 70, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 600, y: 380 }, size: 80, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 630, y: 480 }, size: 70, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 300, y: 60  }, size: 55, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 380, y: 460 }, size: 55, rotation: 0, color: "#ff8a65", z: 6 },
        { id: "s7", type: "square",   pos: { x: 120, y: 420 }, size: 50, rotation: 0, color: "#e94560", z: 7 },
        { id: "s8", type: "circle",   pos: { x: 580, y: 80  }, size: 50, rotation: 0, color: "#4fc3f7", z: 8 },
      ],
    },
    // CoM ≈ (390, 291) — dist ≈ 14px — L3 score ≈ 95
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 80,  y: 260 }, size: 80, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 315, y: 85  }, size: 70, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 600, y: 220 }, size: 80, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 585, y: 415 }, size: 70, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 352, y: 452 }, size: 55, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 152, y: 432 }, size: 55, rotation: 0, color: "#ff8a65", z: 6 },
        { id: "s7", type: "square",   pos: { x: 495, y: 105 }, size: 50, rotation: 0, color: "#e94560", z: 7 },
        { id: "s8", type: "circle",   pos: { x: 175, y: 75  }, size: 50, rotation: 0, color: "#4fc3f7", z: 8 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l3-diagonal-imbalance",
    tier: 3,
    objectiveText: "Weight is concentrated along a diagonal. Break the diagonal tension and achieve precise balance.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 20,  y: 20  }, size: 85, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 90,  y: 90  }, size: 80, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 500, y: 380 }, size: 70, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 560, y: 450 }, size: 65, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 620, y: 400 }, size: 60, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 440, y: 350 }, size: 55, rotation: 0, color: "#ff8a65", z: 6 },
        { id: "s7", type: "square",   pos: { x: 300, y: 250 }, size: 50, rotation: 0, color: "#e94560", z: 7 },
        { id: "s8", type: "circle",   pos: { x: 200, y: 160 }, size: 45, rotation: 0, color: "#4fc3f7", z: 8 },
      ],
    },
    // CoM ≈ (400, 300) — dist ≈ 0px — L3 score = 100
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 206, y: 190 }, size: 85, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 520, y: 140 }, size: 80, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 585, y: 365 }, size: 70, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 167, y: 397 }, size: 65, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 390, y: 260 }, size: 60, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 322, y: 72  }, size: 55, rotation: 0, color: "#ff8a65", z: 6 },
        { id: "s7", type: "square",   pos: { x: 535, y: 465 }, size: 50, rotation: 0, color: "#e94560", z: 7 },
        { id: "s8", type: "circle",   pos: { x: 137, y: 467 }, size: 45, rotation: 0, color: "#4fc3f7", z: 8 },
      ],
    },
    coachLenses: ["balance"],
  },
  {
    id: "balance-l3-intentional-asymmetry",
    tier: 3,
    objectiveText: "An asymmetric arrangement can still be balanced. Find the precise positions that resolve the tension.",
    startComposition: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 30,  y: 200 }, size: 90, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 100, y: 420 }, size: 75, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 580, y: 80  }, size: 65, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 670, y: 300 }, size: 60, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 480, y: 440 }, size: 55, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 350, y: 280 }, size: 50, rotation: 0, color: "#ff8a65", z: 6 },
        { id: "s7", type: "square",   pos: { x: 280, y: 100 }, size: 45, rotation: 0, color: "#e94560", z: 7 },
      ],
    },
    // CoM ≈ (400, 300) — dist ≈ 0px — L3 score = 100
    referenceSolution: {
      canvas: CANVAS,
      shapes: [
        { id: "s1", type: "square",   pos: { x: 185, y: 262 }, size: 90, rotation: 0, color: "#e94560", z: 1 },
        { id: "s2", type: "circle",   pos: { x: 322, y: 82  }, size: 75, rotation: 0, color: "#4fc3f7", z: 2 },
        { id: "s3", type: "triangle", pos: { x: 607, y: 167 }, size: 65, rotation: 0, color: "#81c784", z: 3 },
        { id: "s4", type: "square",   pos: { x: 610, y: 390 }, size: 60, rotation: 0, color: "#ce93d8", z: 4 },
        { id: "s5", type: "circle",   pos: { x: 352, y: 432 }, size: 55, rotation: 0, color: "#fff176", z: 5 },
        { id: "s6", type: "triangle", pos: { x: 175, y: 435 }, size: 50, rotation: 0, color: "#ff8a65", z: 6 },
        { id: "s7", type: "square",   pos: { x: 517, y: 307 }, size: 45, rotation: 0, color: "#e94560", z: 7 },
      ],
    },
    coachLenses: ["balance"],
  },
];

export function getBalanceArchetypes(tier: 1 | 2 | 3): Archetype[] {
  return BALANCE_ARCHETYPES.filter((a) => a.tier === tier);
}
