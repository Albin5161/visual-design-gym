import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSessionStore } from "../../app/stores/sessionStore";
import { submitCurrentRep, continueTraining, adjustCurrentRep } from "../../app/orchestrator";
import { canSubmit } from "../../domain/game/GameEngine";
import { CompositionCanvas, CANVAS_WIDTH, CANVAS_HEIGHT } from "../canvas/CompositionCanvas";
import { CoachOverlay } from "../coach/CoachOverlay";
import { CoachAnnotationLayer } from "../coach/CoachAnnotationLayer";
import { ContinueTrainingButton } from "../shell/ContinueTrainingButton";
import { useProgressionStore } from "../../app/stores/progressionStore";
import type { LensId } from "../../domain/shared/types";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "../../hooks/useReducedMotion";

export function PracticeScreen() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const challenge = useSessionStore((s) => s.challenge);
  const composition = useSessionStore((s) => s.composition);
  const phase = useSessionStore((s) => s.phase);
  const lastResult = useSessionStore((s) => s.lastResult);
  const isEvaluating = useSessionStore((s) => s.isEvaluating);
  const pendingUnlocks = useProgressionStore((s) => s.pendingUnlocks);
  const clearUnlocks = useProgressionStore((s) => s.clearUnlocks);

  const [activeLenses, setActiveLenses] = useState<Set<LensId>>(() => new Set());

  // Reset to lead lens whenever a new result arrives
  useEffect(() => {
    if (lastResult?.coach) {
      setActiveLenses(new Set([lastResult.coach.leadLens]));
    }
  }, [lastResult]);

  // Redirect home if no challenge loaded
  if (!challenge) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-[#a8a8b3]">No challenge loaded.</p>
        <ContinueTrainingButton label="Start Training" />
      </div>
    );
  }

  const isDirty = composition && challenge
    ? canSubmit(composition, challenge.startComposition)
    : false;

  const isCoached = phase === "coached" && !!lastResult;
  const isAdjusting = phase === "arranging" && !!lastResult;
  const showCoach = (isCoached || isAdjusting) && !!lastResult;
  const canInteract = phase === "arranging";

  function toggleLens(lens: LensId) {
    setActiveLenses((prev) => {
      const next = new Set(prev);
      if (next.has(lens)) next.delete(lens);
      else next.add(lens);
      return next;
    });
  }

  async function handleSubmit() {
    if (!isDirty || isEvaluating) return;
    await submitCurrentRep();
  }

  async function handleContinue() {
    clearUnlocks();
    await continueTraining();
  }

  function handleAdjust() {
    adjustCurrentRep();
  }

  return (
    <div className="w-full max-w-[900px] space-y-5">
      {/* Unlock celebration banner */}
      <AnimatePresence>
        {pendingUnlocks.length > 0 && (
          <motion.div
            initial={reducedMotion ? {} : { opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border border-[#81c784]/40 bg-[#81c784]/10 p-4 text-center"
          >
            {pendingUnlocks.map((u, i) => (
              <p key={i} className="text-[#81c784] font-semibold">
                {u.kind === "tier"
                  ? `🎉 Tier ${u.tier} unlocked for ${u.principle}!`
                  : `🎉 ${u.principle} principle unlocked!`}
              </p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Principle + objective */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#4fc3f7]">
            {challenge.principle} · L{challenge.tier}
          </span>
        </div>
        <p className="text-white font-medium">{challenge.objectiveText}</p>
      </div>

      {/* Canvas + SVG annotation layer share the same positioned container */}
      <div className="relative" style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}>
        <CompositionCanvas mode="constrained" />
        {showCoach && lastResult && (
          <CoachAnnotationLayer
            report={lastResult.coach}
            activeLenses={activeLenses}
            canvasWidth={CANVAS_WIDTH}
            canvasHeight={CANVAS_HEIGHT}
          />
        )}
      </div>

      {/* Coach panel below canvas */}
      {showCoach && lastResult && (
        <CoachOverlay
          report={lastResult.coach}
          score={lastResult.score.overall}
          activeLenses={activeLenses}
          onToggleLens={toggleLens}
        />
      )}

      {/* Action bar */}
      <div className="flex items-center justify-between gap-4">
        {canInteract && !isDirty && !isAdjusting && (
          <p className="text-xs text-[#a8a8b3]">Move at least one shape to submit</p>
        )}
        {isAdjusting && (
          <p className="text-xs text-[#fff176]">Adjust your layout and resubmit</p>
        )}
        <div className="flex gap-3 ml-auto">
          {canInteract && (
            <button
              onClick={handleSubmit}
              disabled={!isDirty || isEvaluating}
              className={`
                px-6 py-3 rounded-xl font-semibold transition-all duration-150
                ${isDirty && !isEvaluating
                  ? "bg-[#4fc3f7] text-[#1a1a2e] hover:bg-[#38a8d8] shadow-lg shadow-[#4fc3f7]/20"
                  : "bg-white/10 text-[#a8a8b3] cursor-not-allowed"
                }
              `}
              data-testid="submit-btn"
            >
              {isEvaluating ? "Evaluating…" : isAdjusting ? "Resubmit" : "Submit"}
            </button>
          )}
          {isCoached && (
            <button
              onClick={handleAdjust}
              className="px-6 py-3 rounded-xl font-semibold border border-[#4fc3f7]/40 text-[#4fc3f7] hover:bg-[#4fc3f7]/10 transition-colors"
              data-testid="adjust-btn"
            >
              Adjust
            </button>
          )}
          {isCoached && (
            <button
              onClick={handleContinue}
              className="px-8 py-3 rounded-xl font-bold bg-[#e94560] hover:bg-[#c73652] text-white transition-colors shadow-lg shadow-[#e94560]/20"
              data-testid="next-btn"
            >
              ▶ Continue Training
            </button>
          )}
          <button
            onClick={() => navigate("/")}
            className="px-4 py-3 rounded-xl text-[#a8a8b3] hover:text-white border border-white/10 hover:border-white/30 transition-colors text-sm"
          >
            Home
          </button>
        </div>
      </div>

      {canInteract && (
        <p className="text-center text-xs text-[#a8a8b3]/60">
          Move-only · Size, color, and rotation are locked
        </p>
      )}
    </div>
  );
}
