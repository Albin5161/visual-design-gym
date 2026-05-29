import { LocalStorageRepository } from "../persistence/LocalStorageRepository";
import { initOrchestrator } from "./orchestrator";

// Composition root: wire concrete adapters to the orchestrator.
// Called once from main.tsx before React renders.
export function initDependencies() {
  const repository = new LocalStorageRepository();
  initOrchestrator(repository);
}
