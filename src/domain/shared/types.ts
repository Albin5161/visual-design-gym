// ---------- primitives ----------
export type Vec2 = { x: number; y: number };
export type ID = string;

export type ShapeType = "square" | "circle" | "triangle";
export type Principle = "balance" | "emphasis" | "contrast" | "hierarchy" | "rhythm" | "harmony";
export type Tier = 1 | 2 | 3;
export type CanvasMode = "constrained" | "sandbox";

// ---------- shapes & composition ----------
export interface Shape {
  id: ID;
  type: ShapeType;
  pos: Vec2; // top-left in canvas coords (px)
  size: number; // px — LOCKED in constrained mode
  rotation: number; // deg — LOCKED in constrained mode
  color: string; // hex — LOCKED in constrained mode
  z: number; // layer order
}

export interface CanvasDimensions {
  width: number;
  height: number;
}

export interface Composition {
  shapes: Shape[];
  canvas: CanvasDimensions;
}

// ---------- challenge ----------
export interface ScoringProfile {
  principle: Principle;
  weights: Partial<Record<Principle, number>>;
  tier: Tier;
}

export type LensId = "eyeFlow" | "focalConflict" | "grouping" | "balance" | "hierarchy";

export interface Challenge {
  id: ID;
  archetypeId: string;
  principle: Principle;
  tier: Tier;
  objectiveText: string;
  startComposition: Composition;
  shapeSetLocked: true;
  scoringProfile: ScoringProfile;
  coachLenses: LensId[];
  seed: number;
}

// ---------- scoring ----------
export interface SubScore {
  principle: Principle;
  score: number; // 0..10
}

export type DegenerateFlag = "stacked" | "cornered" | "single_line" | "clustered" | null;

export interface ScoreResult {
  overall: number; // 0..100
  subScores: SubScore[];
  flagged?: DegenerateFlag;
  fallback?: boolean;
}

// ---------- coach ----------
export type AnnotationPrimitive =
  | { kind: "path"; points: Vec2[]; numbered?: boolean }
  | { kind: "ring"; center: Vec2; radius: number }
  | { kind: "hull"; points: Vec2[] }
  | { kind: "vector"; from: Vec2; to: Vec2; label?: string }
  | { kind: "badge"; at: Vec2; rank: number };

export interface Annotation {
  lens: LensId;
  primitives: AnnotationPrimitive[];
  note: string;
  suggestion?: string;
  suppressed?: { reason: string };
}

export interface CoachReport {
  annotations: Annotation[];
  leadLens: LensId;
  fallback?: boolean;
}

// ---------- progression ----------
export interface PrincipleProgress {
  unlocked: boolean;
  tier: Tier;
  rollingScore: number; // EWMA 0..100
  repsCompleted: number;
  lastSeenAt: number; // epoch ms
  mastered: boolean;
  recentArchetypeIds: string[]; // most-recent first, capped at 3
}

export interface ProgressionState {
  principles: Record<Principle, PrincipleProgress>;
  globalStreak: number;
  freezeTokens: number;
  lastDailyDate: string | null; // local YYYY-MM-DD
}

// ---------- rep / session ----------
export type RepPhase = "assigned" | "arranging" | "evaluating" | "coached";

export interface RepResult {
  challenge: Challenge;
  finalComposition: Composition;
  score: ScoreResult;
  coach: CoachReport;
}

// ---------- unlock events ----------
export interface UnlockEvent {
  kind: "tier" | "principle";
  principle: Principle;
  tier?: Tier;
}
