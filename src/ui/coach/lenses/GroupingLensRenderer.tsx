import React from "react";
import type { Annotation } from "../../../domain/shared/types";

interface Props {
  annotation: Annotation;
}

const HULL_COLORS = ["#81c784", "#4fc3f7", "#fff176", "#ff8c42"];

export function GroupingLensRenderer({ annotation }: Props) {
  const elements: React.ReactNode[] = [];
  let hullIndex = 0;

  for (const prim of annotation.primitives) {
    if (prim.kind === "hull" && prim.points.length >= 3) {
      const pts = prim.points.map((p) => `${p.x},${p.y}`).join(" ");
      const color = HULL_COLORS[hullIndex % HULL_COLORS.length];
      elements.push(
        <polygon
          key={`hull-${hullIndex}`}
          points={pts}
          fill={color}
          fillOpacity={0.06}
          stroke={color}
          strokeWidth={2}
          strokeDasharray="8 4"
          strokeOpacity={0.7}
        />
      );
      hullIndex++;
    }
  }

  return <>{elements}</>;
}
