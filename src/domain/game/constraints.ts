import type { CanvasMode } from "../shared/types";

export interface ModeConstraints {
  canMove: boolean;
  canResize: boolean;
  canRotate: boolean;
  canRecolor: boolean;
  canAddRemove: boolean;
}

// Single source of truth for what each mode permits.
// UI reads this to decide which handles to render (absence, not disabled).
export const MODE_CONSTRAINTS: Record<CanvasMode, ModeConstraints> = {
  constrained: {
    canMove: true,
    canResize: false,
    canRotate: false,
    canRecolor: false,
    canAddRemove: false,
  },
  sandbox: {
    canMove: true,
    canResize: true,
    canRotate: true,
    canRecolor: true,
    canAddRemove: true,
  },
};

export function getConstraints(mode: CanvasMode): ModeConstraints {
  return MODE_CONSTRAINTS[mode];
}
