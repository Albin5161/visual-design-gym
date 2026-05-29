import { motion, AnimatePresence } from "framer-motion";
import type { CoachReport, LensId } from "../../domain/shared/types";
import { BalanceLensRenderer } from "./lenses/BalanceLensRenderer";
import { EyeFlowLensRenderer } from "./lenses/EyeFlowLensRenderer";
import { HierarchyLensRenderer } from "./lenses/HierarchyLensRenderer";
import { GroupingLensRenderer } from "./lenses/GroupingLensRenderer";
import { FocalConflictLensRenderer } from "./lenses/FocalConflictLensRenderer";
import { useReducedMotion } from "../../hooks/useReducedMotion";

interface Props {
  report: CoachReport;
  activeLenses: Set<LensId>;
  canvasWidth: number;
  canvasHeight: number;
}

export function CoachAnnotationLayer({ report, activeLenses, canvasWidth, canvasHeight }: Props) {
  const reducedMotion = useReducedMotion();
  const activeAnnotations = report.annotations.filter(
    (a) => activeLenses.has(a.lens) && !a.suppressed
  );

  const animProps = reducedMotion
    ? {}
    : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } };

  return (
    <AnimatePresence>
      <motion.svg
        key="coach-svg"
        {...animProps}
        style={{
          position: "absolute",
          inset: 0,
          width: canvasWidth,
          height: canvasHeight,
          pointerEvents: "none",
          overflow: "visible",
        }}
      >
        {activeAnnotations.map((annotation) => {
          switch (annotation.lens) {
            case "balance":
              return (
                <BalanceLensRenderer
                  key="balance"
                  annotation={annotation}
                  canvasWidth={canvasWidth}
                  canvasHeight={canvasHeight}
                />
              );
            case "eyeFlow":
              return <EyeFlowLensRenderer key="eyeFlow" annotation={annotation} />;
            case "hierarchy":
              return <HierarchyLensRenderer key="hierarchy" annotation={annotation} />;
            case "grouping":
              return <GroupingLensRenderer key="grouping" annotation={annotation} />;
            case "focalConflict":
              return <FocalConflictLensRenderer key="focalConflict" annotation={annotation} />;
            default:
              return null;
          }
        })}
      </motion.svg>
    </AnimatePresence>
  );
}
