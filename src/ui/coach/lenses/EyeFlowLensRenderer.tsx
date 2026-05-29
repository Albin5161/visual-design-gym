import React from "react";
import type { Annotation } from "../../../domain/shared/types";

interface Props {
  annotation: Annotation;
}

export function EyeFlowLensRenderer({ annotation }: Props) {
  const elements: React.ReactNode[] = [];

  for (const prim of annotation.primitives) {
    if (prim.kind === "path" && prim.points.length >= 2) {
      for (let i = 0; i < prim.points.length - 1; i++) {
        const from = prim.points[i];
        const to = prim.points[i + 1];
        elements.push(
          <g key={`seg-${i}`}>
            <line
              x1={from.x} y1={from.y}
              x2={to.x} y2={to.y}
              stroke="#ff8c42"
              strokeWidth={2}
              strokeDasharray="8 4"
              opacity={0.75}
            />
            <polygon points={arrowHead(from, to)} fill="#ff8c42" opacity={0.85} />
          </g>
        );
      }
    }

    if (prim.kind === "badge" && prim.rank > 0) {
      elements.push(
        <g key={`badge-${prim.rank}`}>
          <circle cx={prim.at.x} cy={prim.at.y} r={13} fill="#ff8c42" opacity={0.9} />
          <text
            x={prim.at.x}
            y={prim.at.y + 1}
            fill="white"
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

function arrowHead(from: { x: number; y: number }, to: { x: number; y: number }): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1) return "";
  const ux = dx / len;
  const uy = dy / len;
  const size = 7;
  const tip = to;
  const left = { x: tip.x - ux * size - uy * (size / 2), y: tip.y - uy * size + ux * (size / 2) };
  const right = { x: tip.x - ux * size + uy * (size / 2), y: tip.y - uy * size - ux * (size / 2) };
  return `${tip.x},${tip.y} ${left.x},${left.y} ${right.x},${right.y}`;
}
