import { generateChallenge } from "../domain/game/ChallengeGenerator";
import { applyMove as domainApplyMove, canSubmit, submitRep } from "../domain/game/GameEngine";
import {
  selectNextChallenge,
  applyRepResult,
  createInitialProgressionState,
} from "../domain/progression/ProgressionEngine";
import type { ID, Vec2 } from "../domain/shared/types";
import { useSessionStore } from "./stores/sessionStore";
import { useProgressionStore } from "./stores/progressionStore";
import { useSettingsStore } from "./stores/settingsStore";
import type { Repository } from "../persistence/Repository";

let _repository: Repository;

export function initOrchestrator(repository: Repository) {
  _repository = repository;
}

function getRepository(): Repository {
  if (!_repository) {
    throw new Error("Repository not initialized. Call initOrchestrator() before using the orchestrator.");
  }
  return _repository;
}

// Boot: load persisted state or create fresh initial state.
export async function bootApp() {
  const repo = getRepository();
  const { initialize: initProgression } = useProgressionStore.getState();
  const { initialize: initSettings } = useSettingsStore.getState();

  const [savedProgression, savedSettings] = await Promise.all([
    repo.loadProgression(),
    repo.loadSettings(),
  ]);

  initProgression(savedProgression ?? createInitialProgressionState());
  if (savedSettings) initSettings(savedSettings);
}

// The spine: pick the next challenge and load it into the session.
export async function continueTraining() {
  const { progression } = useProgressionStore.getState();
  const { loadChallenge } = useSessionStore.getState();

  const spec = selectNextChallenge(progression);
  const challenge = generateChallenge(spec.principle, spec.tier, spec.seed, spec.recentArchetypeIds);
  loadChallenge(challenge);
}

// Move a shape on the canvas (called from drag handler).
export function applyMove(shapeId: ID, newPos: Vec2) {
  const { composition, updateComposition } = useSessionStore.getState();
  if (!composition) return;
  const updated = domainApplyMove(composition, shapeId, newPos);
  updateComposition(updated);
}

// Return to arranging phase after reviewing coach feedback (keeps composition + lastResult).
export function adjustCurrentRep() {
  useSessionStore.getState().startAdjusting();
}

// Submit the current arrangement for scoring + coaching.
export async function submitCurrentRep(): Promise<boolean> {
  const { challenge, composition, phase } = useSessionStore.getState();
  if (!challenge || !composition || phase === "evaluating" || phase === "coached") return false;

  const startComp = challenge.startComposition;
  if (!canSubmit(composition, startComp)) return false;

  const { setEvaluating, setResult } = useSessionStore.getState();
  setEvaluating(true);

  // Scoring and coaching are synchronous pure functions.
  // Wrapped in a microtask so the "evaluating" state renders before the CPU work.
  await Promise.resolve();

  const result = submitRep(challenge, composition);
  setResult(result);

  // Update progression
  const { progression, applyUpdate } = useProgressionStore.getState();
  const { updatedState, unlocks } = applyRepResult(progression, result);
  applyUpdate(updatedState, unlocks);

  // Persist (debounced inside the repository)
  getRepository().saveProgression(updatedState);

  return true;
}
