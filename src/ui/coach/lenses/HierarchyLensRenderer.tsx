import React from "react";
import type { Annotation } from "../../../domain/shared/types";

interface Props {
  annotation: Annotation;
}

// Rank badge color shifts from gold (rank 1) → silver → muted as rank increases
function badgeColor(rank: number): string {
  if (rank === 1) return "#ffd54f";
  if (rank === 2) return "#b0bec5";
  return "#78909c";
}

function textColor(rank: number): string {
  return rank <= 2 ? "#1a1a2e" : "white";
}

export function HierarchyLensRenderer({ annotation }: Props) {
  const elements: React.ReactNode[] = [];

  for (const prim of annotation.primitives) {
    if (prim.kind === "badge" && prim.rank > 0) {
      const fill = badgeColor(prim.rank);
      const text = textColor(prim.rank);
      elements.push(
        <g key={`rank-${prim.rank}`}>
          <circle cx={prim.at.x} cy={prim.at.y} r={13} fill={fill} opacity={0.92} />
          <text
            x={prim.at.x}
            y={prim.at.y + 1}
            fill={text}
            fontSize={11}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{ fontFamily: "Inter, system-ui, sans-serif" }}
          >
            {prim.rank}
          </text>
        </g>
      );
    }
  }

  return <>{elements}</>;
}
