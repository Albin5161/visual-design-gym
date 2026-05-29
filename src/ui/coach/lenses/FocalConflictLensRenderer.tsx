import React from "react";
import type { Annotation } from "../../../domain/shared/types";

interface Props {
  annotation: Annotation;
}

export function FocalConflictLensRenderer({ annotation }: Props) {
  const rings = annotation.primitives.filter((p) => p.kind === "ring");
  const hasConflict = rings.length >= 2;
  // Red rings for conflict, blue ring for clear focal point
  const color = hasConflict ? "#e94560" : "#4fc3f7";
  const elements: React.ReactNode[] = [];

  for (let i = 0; i < rings.length; i++) {
    const prim = rings[i];
    if (prim.kind !== "ring") continue;
    elements.push(
      <g key={`ring-${i}`}>
        <circle
          cx={prim.center.x}
          cy={prim.center.y}
          r={prim.radius}
          fill="none"
          stroke={color}
          strokeWidth={2.5}
          strokeDasharray={hasConflict ? "6 3" : "none"}
          opacity={0.85}
        />
        {/* Inner accent */}
        <circle
          cx={prim.center.x}
          cy={prim.center.y}
          r={prim.radius - 5}
          fill="none"
          stroke={color}
          strokeWidth={1}
          opacity={0.3}
        />
      </g>
    );
  }

  return <>{elements}</>;
}
