import { useEffect } from "react";
import { applyMove } from "../app/orchestrator";
import { useSessionStore } from "../app/stores/sessionStore";
import type { ID } from "../domain/shared/types";

const NUDGE_AMOUNT = 4; // px per arrow key press

export function useKeyboardNudge(selectedShapeId: ID | null) {
  const composition = useSessionStore((s) => s.composition);
  const phase = useSessionStore((s) => s.phase);

  useEffect(() => {
    if (!selectedShapeId || !composition || phase === "coached" || phase === "evaluating") return;

    const shape = composition.shapes.find((s) => s.id === selectedShapeId);
    if (!shape) return;

    function handleKey(e: KeyboardEvent) {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();

      if (!shape) return;
      const nudge = e.shiftKey ? NUDGE_AMOUNT * 5 : NUDGE_AMOUNT;
      const pos = { ...shape.pos };
      if (e.key === "ArrowUp") pos.y -= nudge;
      if (e.key === "ArrowDown") pos.y += nudge;
      if (e.key === "ArrowLeft") pos.x -= nudge;
      if (e.key === "ArrowRight") pos.x += nudge;
      applyMove(selectedShapeId!, pos);
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selectedShapeId, composition, phase]);
}
