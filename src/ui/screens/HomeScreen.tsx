import { useProgressionStore } from "../../app/stores/progressionStore";
import { ContinueTrainingButton } from "../shell/ContinueTrainingButton";

export function HomeScreen() {
  const progression = useProgressionStore((s) => s.progression);
  const balance = progression.principles.balance;

  const masteryLabel =
    balance.rollingScore >= 90 ? "Fluent" :
    balance.rollingScore >= 75 ? "Mastered" :
    balance.rollingScore >= 50 ? "Competent" : "Forming";

  const masteryColor =
    balance.rollingScore >= 90 ? "#81c784" :
    balance.rollingScore >= 75 ? "#4fc3f7" :
    balance.rollingScore >= 50 ? "#fff176" : "#a8a8b3";

  return (
    <div className="w-full max-w-2xl space-y-8">
      {/* Hero */}
      <div className="text-center space-y-3 pt-4">
        <h1 className="text-4xl font-bold text-white">Train your eye.</h1>
        <p className="text-[#a8a8b3] text-lg max-w-md mx-auto">
          You can only move shapes. That's the point.
        </p>
      </div>

      {/* Primary CTA */}
      <div className="flex justify-center">
        <ContinueTrainingButton />
      </div>

      {/* Balance progress card */}
      <div className="rounded-xl border border-white/10 bg-[#16213e] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-white">Balance</h2>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: masteryColor, border: `1px solid ${masteryColor}40` }}>
            {masteryLabel}
          </span>
        </div>

        {/* Rolling score bar */}
        <div>
          <div className="flex justify-between text-xs text-[#a8a8b3] mb-1">
            <span>Rolling score</span>
            <span className="tabular-nums">{Math.round(balance.rollingScore)}</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${balance.rollingScore}%`,
                backgroundColor: masteryColor,
              }}
            />
          </div>
        </div>

        {/* Tier pills */}
        <div className="flex gap-2">
          {([1, 2, 3] as const).map((t) => (
            <div
              key={t}
              className={`flex-1 rounded-lg py-2 text-center text-xs font-semibold border ${
                balance.tier >= t
                  ? "bg-[#4fc3f7]/10 border-[#4fc3f7]/40 text-[#4fc3f7]"
                  : "bg-transparent border-white/10 text-[#a8a8b3]"
              }`}
            >
              L{t} {balance.tier >= t ? "✓" : ""}
            </div>
          ))}
        </div>

        <p className="text-xs text-[#a8a8b3]">
          {balance.repsCompleted} reps completed
        </p>
      </div>

      {/* Constraint reminder */}
      <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
        <p className="text-xs text-[#a8a8b3] text-center leading-relaxed">
          In Practice, you can only <strong className="text-white">move shapes</strong> — not resize, rotate, or recolor them.
          Constraint is the teacher.
        </p>
      </div>
    </div>
  );
}
