import { motion } from "framer-motion";
import type { CoachReport, LensId } from "../../domain/shared/types";
import { LensToggleBar } from "./LensToggleBar";
import { useReducedMotion } from "../../hooks/useReducedMotion";

interface Props {
  report: CoachReport;
  score: number;
  activeLenses: Set<LensId>;
  onToggleLens: (lens: LensId) => void;
}

export function CoachOverlay({ report, score, activeLenses, onToggleLens }: Props) {
  const reducedMotion = useReducedMotion();
  const availableLenses = report.annotations
    .filter((a) => !a.suppressed)
    .map((a) => a.lens);

  const activeAnnotations = report.annotations.filter(
    (a) => activeLenses.has(a.lens) && !a.suppressed
  );

  const animProps = reducedMotion
    ? {}
    : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } };

  return (
    <motion.div
      {...animProps}
      className="mt-4 rounded-xl border border-white/10 bg-[#16213e] p-4 space-y-3"
    >
      {/* Score row */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-[#a8a8b3] font-medium">Score</span>
        <div className="flex items-center gap-2">
          <div className="w-32 h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${score}%`,
                backgroundColor: score >= 75 ? "#81c784" : score >= 50 ? "#fff176" : "#ff8a65",
              }}
            />
          </div>
          <span className="text-white font-bold tabular-nums w-8 text-right">{score}</span>
        </div>
      </div>

      {/* Lens toggles */}
      {availableLenses.length > 1 && (
        <LensToggleBar
          availableLenses={availableLenses}
          activeLenses={activeLenses}
          onToggle={onToggleLens}
        />
      )}

      {/* Annotation notes */}
      {activeAnnotations.map((annotation) => (
        <div key={annotation.lens} className="space-y-1">
          <p className="text-sm text-[#e8e8f0]">{annotation.note}</p>
          {annotation.suggestion && (
            <p className="text-xs text-[#a8a8b3] flex items-start gap-1">
              <span className="text-[#4fc3f7] mt-0.5 shrink-0">→</span>
              {annotation.suggestion}
            </p>
          )}
        </div>
      ))}

      {report.fallback && (
        <p className="text-xs text-[#a8a8b3] border-t border-white/10 pt-2 mt-2">
          Simplified feedback — full analysis unavailable
        </p>
      )}
    </motion.div>
  );
}
