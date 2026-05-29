import type { LensId } from "../../domain/shared/types";

const LENS_LABELS: Record<LensId, string> = {
  balance: "Balance",
  eyeFlow: "Eye Flow",
  focalConflict: "Focal",
  grouping: "Grouping",
  hierarchy: "Hierarchy",
};

interface Props {
  availableLenses: LensId[];
  activeLenses: Set<LensId>;
  onToggle: (lens: LensId) => void;
}

export function LensToggleBar({ availableLenses, activeLenses, onToggle }: Props) {
  return (
    <div className="flex gap-2 flex-wrap">
      {availableLenses.map((lens) => {
        const active = activeLenses.has(lens);
        return (
          <button
            key={lens}
            onClick={() => onToggle(lens)}
            aria-pressed={active}
            className={`
              px-3 py-1 rounded-full text-xs font-semibold border transition-all
              ${active
                ? "bg-[#4fc3f7] text-[#1a1a2e] border-[#4fc3f7]"
                : "bg-transparent text-[#4fc3f7] border-[#4fc3f7]/40 hover:border-[#4fc3f7]/80"
              }
            `}
          >
            {LENS_LABELS[lens]}
          </button>
        );
      })}
    </div>
  );
}
