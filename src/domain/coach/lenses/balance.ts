import type { Composition, Annotation } from "../../shared/types";
import { centerOfMass } from "../../scoring/primitives";
import { diagonal, distance } from "../../shared/geometry";

export function balanceLens(composition: Composition): Annotation {
  const { canvas } = composition;
  const com = centerOfMass(composition);
  const canvasCenter = { x: canvas.width / 2, y: canvas.height / 2 };
  const canvasDiag = diagonal(canvas.width, canvas.height);
  const offset = distance(com, canvasCenter) / canvasDiag;

  // Direction label for the lean
  const dx = com.x - canvasCenter.x;
  const dy = com.y - canvasCenter.y;
  const leanDir =
    Math.abs(dx) > Math.abs(dy)
      ? dx > 0 ? "right" : "left"
      : dy > 0 ? "down" : "up";
  const balanced = offset < 0.08;

  const label = balanced ? "Balanced" : `Weight leans ${leanDir}`;

  return {
    lens: "balance",
    primitives: [
      {
        kind: "vector",
        from: com,
        to: canvasCenter,
        label,
      },
      {
        kind: "badge",
        at: com,
        rank: 0, // rank=0 = center-of-mass dot marker
      },
    ],
    note: balanced
      ? "The visual weight is well distributed across the canvas."
      : `The center of visual mass sits ${Math.round(offset * 100)}% off-center — weight leans ${leanDir}.`,
    suggestion: balanced
      ? undefined
      : `Move a shape toward the ${leanDir === "left" ? "right" : leanDir === "right" ? "left" : leanDir === "up" ? "bottom" : "top"} side to redistribute weight.`,
  };
}
