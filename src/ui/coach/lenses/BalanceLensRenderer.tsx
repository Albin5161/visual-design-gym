import React from "react";
import type { Annotation } from "../../../domain/shared/types";

interface Props {
  annotation: Annotation;
  canvasWidth: number;
  canvasHeight: number;
}

export function BalanceLensRenderer({ annotation, canvasWidth, canvasHeight }: Props) {
  const elements: React.ReactNode[] = [];

  for (const prim of annotation.primitives) {
    if (prim.kind === "vector") {
      const { from, to, label } = prim;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      const isBalanced = len < canvasWidth * 0.04;

      elements.push(
        <g key="vector">
          {/* Line from CoM to canvas center */}
          {!isBalanced && (
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke="#4fc3f7"
              strokeWidth={2}
              strokeDasharray="6 3"
              opacity={0.9}
            />
          )}
          {/* Arrowhead */}
          {!isBalanced && len > 10 && (
            <polygon
              points={arrowHead(from, to)}
              fill="#4fc3f7"
              opacity={0.9}
            />
          )}
          {/* Label */}
          {label && (
            <text
              x={from.x + dx * 0.5}
              y={from.y + dy * 0.5 - 8}
              fill="#4fc3f7"
              fontSize={12}
              fontWeight={600}
              textAnchor="middle"
              dominantBaseline="auto"
              style={{ fontFamily: "Inter, system-ui, sans-serif" }}
            >
              {label}
            </text>
          )}
        </g>
      );
    }

    if (prim.kind === "badge" && prim.rank === 0) {
      // Center-of-mass dot
      elements.push(
        <g key="com-dot">
          <circle cx={prim.at.x} cy={prim.at.y} r={8} fill="#4fc3f7" opacity={0.9} />
          <circle cx={prim.at.x} cy={prim.at.y} r={4} fill="#ffffff" opacity={0.9} />
          <text
            x={prim.at.x + 14}
            y={prim.at.y + 4}
            fill="#4fc3f7"
            fontSize={11}
            fontWeight={600}
            style={{ fontFamily: "Inter, system-ui, sans-serif" }}
          >
            CoM
          </text>
        </g>
      );

      // Canvas center crosshair
      const cx = canvasWidth / 2;
      const cy = canvasHeight / 2;
      elements.push(
        <g key="canvas-center" opacity={0.5}>
          <line x1={cx - 12} y1={cy} x2={cx + 12} y2={cy} stroke="#4fc3f7" strokeWidth={1.5} />
          <line x1={cx} y1={cy - 12} x2={cx} y2={cy + 12} stroke="#4fc3f7" strokeWidth={1.5} />
          <circle cx={cx} cy={cy} r={4} fill="none" stroke="#4fc3f7" strokeWidth={1.5} />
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
  const size = 8;
  const tip = to;
  const left = { x: tip.x - ux * size - uy * (size / 2), y: tip.y - uy * size + ux * (size / 2) };
  const right = { x: tip.x - ux * size + uy * (size / 2), y: tip.y - uy * size - ux * (size / 2) };
  return `${tip.x},${tip.y} ${left.x},${left.y} ${right.x},${right.y}`;
}
