import React, { useCallback, useRef } from "react";
import type { Shape } from "../../domain/shared/types";
import { applyMove } from "../../app/orchestrator";

interface Props {
  shape: Shape;
  canMove: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  canvasRef: React.RefObject<HTMLDivElement | null>;
}


export function ShapeNode({ shape, canMove, isSelected, onSelect, canvasRef }: Props) {
  const isDragging = useRef(false);
  const dragStart = useRef({ mouseX: 0, mouseY: 0, shapeX: 0, shapeY: 0 });

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!canMove) return;
      e.preventDefault();
      e.stopPropagation();
      onSelect(shape.id);

      isDragging.current = true;
      dragStart.current = {
        mouseX: e.clientX,
        mouseY: e.clientY,
        shapeX: shape.pos.x,
        shapeY: shape.pos.y,
      };

      const canvas = canvasRef.current;
      if (!canvas) return;

      function handlePointerMove(ev: PointerEvent) {
        if (!isDragging.current) return;
        const dx = ev.clientX - dragStart.current.mouseX;
        const dy = ev.clientY - dragStart.current.mouseY;
        applyMove(shape.id, {
          x: dragStart.current.shapeX + dx,
          y: dragStart.current.shapeY + dy,
        });
      }

      function handlePointerUp() {
        isDragging.current = false;
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      }

      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    },
    [shape, canMove, onSelect, canvasRef]
  );

  const isTriangle = shape.type === "triangle";
  const isCircle = shape.type === "circle";

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    left: shape.pos.x,
    top: shape.pos.y,
    width: shape.size,
    height: shape.size,
    cursor: canMove ? (isDragging.current ? "grabbing" : "grab") : "default",
    zIndex: shape.z,
    outline: isSelected ? "2px solid rgba(255,255,255,0.8)" : "none",
    outlineOffset: "2px",
    transition: isDragging.current ? "none" : "outline 0.1s",
    userSelect: "none",
    touchAction: "none",
  };

  if (isTriangle) {
    return (
      <div
        style={{
          ...baseStyle,
          backgroundColor: shape.color,
          clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)",
          filter: isSelected ? "brightness(1.4) drop-shadow(0 0 4px rgba(255,255,255,0.6))" : "none",
        }}
        onPointerDown={handlePointerDown}
        role="button"
        tabIndex={0}
        aria-label={`${shape.type} shape`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onSelect(shape.id);
        }}
      />
    );
  }

  return (
    <div
      style={{
        ...baseStyle,
        backgroundColor: shape.color,
        borderRadius: isCircle ? "50%" : "2px",
        filter: isSelected ? "brightness(1.3) drop-shadow(0 0 6px rgba(255,255,255,0.5))" : "none",
      }}
      onPointerDown={handlePointerDown}
      role="button"
      tabIndex={0}
      aria-label={`${shape.type} shape`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onSelect(shape.id);
      }}
    />
  );
}

