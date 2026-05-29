import { useProgressionStore } from "../../app/stores/progressionStore";
import { ContinueTrainingButton } from "../shell/ContinueTrainingButton";

export function ProgressScreen() {
  const progression = useProgressionStore((s) => s.progression);
  const balance = progression.principles.balance;

  const band =
    balance.rollingScore >= 90 ? "Fluent" :
    balance.rollingScore >= 75 ? "Mastered" :
    balance.rollingScore >= 50 ? "Competent" : "Forming";

  return (
    <div className="w-full max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-white">Progress</h1>

      <div className="rounded-xl border border-white/10 bg-[#16213e] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-white">Balance</span>
          <span className="text-xs text-[#4fc3f7] border border-[#4fc3f7]/40 px-2 py-0.5 rounded-full">
            {band} · L{balance.tier}
          </span>
        </div>

        <div>
          <div className="flex justify-between text-xs text-[#a8a8b3] mb-1">
            <span>Rolling score (EWMA)</span>
            <span className="tabular-nums">{balance.rollingScore.toFixed(1)}</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${balance.rollingScore}%`, backgroundColor: "#4fc3f7" }}
            />
          </div>
        </div>

        {/* Tier progress */}
        <div className="space-y-2">
          {([1, 2, 3] as const).map((t) => {
            const threshold = t === 1 ? 55 : t === 2 ? 70 : 75;
            const unlocked = balance.tier >= t;
            return (
              <div key={t} className="flex items-center gap-3">
                <span className={`text-xs w-6 font-mono ${unlocked ? "text-[#4fc3f7]" : "text-white/30"}`}>L{t}</span>
                <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: unlocked ? "100%" : `${Math.min((balance.rollingScore / threshold) * 100, 100)}%`,
                      backgroundColor: unlocked ? "#81c784" : "#4fc3f7",
                    }}
                  />
                </div>
                <span className="text-xs text-[#a8a8b3] w-8 text-right">{threshold}</span>
              </div>
            );
          })}
        </div>

        <div className="flex justify-between text-xs text-[#a8a8b3] pt-2 border-t border-white/10">
          <span>Reps completed</span>
          <span className="tabular-nums text-white">{balance.repsCompleted}</span>
        </div>
      </div>

      <div className="flex justify-center">
        <ContinueTrainingButton />
      </div>
    </div>
  );
}
