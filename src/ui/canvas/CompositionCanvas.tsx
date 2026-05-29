import { useRef, useState } from "react";
import type { CanvasMode } from "../../domain/shared/types";
import { useSessionStore } from "../../app/stores/sessionStore";
import { getConstraints } from "../../domain/game/constraints";
import { ShapeNode } from "./ShapeNode";
import { useKeyboardNudge } from "../../hooks/useKeyboardNudge";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

interface Props {
  mode: CanvasMode;
}

export function CompositionCanvas({ mode }: Props) {
  const composition = useSessionStore((s) => s.composition);
  const phase = useSessionStore((s) => s.phase);
  const constraints = getConstraints(mode);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Deselect on blur when coached
  const canInteract = phase === "arranging" && constraints.canMove;

  useKeyboardNudge(canInteract ? selectedId : null);

  if (!composition) {
    return (
      <div
        style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
        className="relative rounded-xl border border-white/10 bg-[#16213e] flex items-center justify-center"
      >
        <p className="text-[#a8a8b3] text-sm">Loading challenge…</p>
      </div>
    );
  }

  return (
    <div
      ref={canvasRef}
      style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
      className="relative rounded-xl border border-white/10 bg-[#16213e] overflow-hidden select-none"
      onPointerDown={(e) => {
        // Deselect when clicking canvas background
        if (e.target === canvasRef.current) setSelectedId(null);
      }}
      data-testid="composition-canvas"
    >
      {/* Subtle grid */}
      <svg
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
      >
        <defs>
          <pattern id="grid" width="80" height="60" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 60" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        {/* Canvas center crosshair (always visible, subtle) */}
        <line x1={CANVAS_WIDTH / 2} y1={CANVAS_HEIGHT / 2 - 8} x2={CANVAS_WIDTH / 2} y2={CANVAS_HEIGHT / 2 + 8} stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
        <line x1={CANVAS_WIDTH / 2 - 8} y1={CANVAS_HEIGHT / 2} x2={CANVAS_WIDTH / 2 + 8} y2={CANVAS_HEIGHT / 2} stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
      </svg>

      {/* Shape layer */}
      {composition.shapes.map((shape) => (
        <ShapeNode
          key={shape.id}
          shape={shape}
          canMove={canInteract}
          isSelected={selectedId === shape.id}
          onSelect={canInteract ? setSelectedId : () => {}}
          canvasRef={canvasRef}
        />
      ))}
    </div>
  );
}

export { CANVAS_WIDTH, CANVAS_HEIGHT };
