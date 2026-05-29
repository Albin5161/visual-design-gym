import type { Principle, SubScore } from "../shared/types";

// Generates a single actionable sentence tied to the active principle gap.
export function generateAdvice(principle: Principle, subScores: SubScore[]): string {
  const sub = subScores.find((s) => s.principle === principle);
  const score = sub?.score ?? 0;

  switch (principle) {
    case "balance": {
      if (score >= 8) return "Good balance — try tightening the arrangement slightly for more precision.";
      if (score >= 5) return "Close to balanced — nudge the heavier side's shapes a little further from center.";
      return "Move one or more shapes toward the lighter side of the canvas to redistribute visual weight.";
    }
    case "hierarchy": {
      if (score >= 8) return "Clear hierarchy — each rank reads distinctly.";
      if (score >= 5) return "Hierarchy is present but muddled — widen the size gap between the top two shapes.";
      return "Vary sizes dramatically so the primary shape is unmistakably dominant.";
    }
    case "emphasis": {
      if (score >= 8) return "Strong focal point — the eye lands immediately on the dominant element.";
      if (score >= 5) return "Focal point is forming — isolate it further or increase its size.";
      return "Remove visual competition: one shape should be clearly larger and more isolated than all others.";
    }
    case "contrast": {
      if (score >= 8) return "Strong grouping contrast — groups are visually distinct.";
      if (score >= 5) return "Groups are emerging — push shapes within each group closer together.";
      return "Create clear proximity groups and separate them with visible negative space.";
    }
    case "rhythm": {
      if (score >= 8) return "The eye flows smoothly through the composition.";
      if (score >= 5) return "Flow is present but interrupted — smooth out the stepping stones.";
      return "Arrange shapes so the eye can hop naturally from one to the next in a clear sequence.";
    }
    case "harmony":
      return "Ensure the visual weight is evenly distributed so no area feels heavier than another.";
    default:
      return "Review the composition and consider the assigned principle.";
  }
}
