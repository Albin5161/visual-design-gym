import { NavLink } from "react-router-dom";
import { useProgressionStore } from "../../app/stores/progressionStore";

export function GlobalNav() {
  const streak = useProgressionStore((s) => s.progression.globalStreak);

  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b border-white/10 bg-[#16213e]">
      <span className="font-bold text-white tracking-tight">Visual Design Gym</span>
      <div className="flex items-center gap-6 text-sm">
        <NavLink
          to="/"
          className={({ isActive }) =>
            isActive ? "text-white font-semibold" : "text-[#a8a8b3] hover:text-white transition-colors"
          }
        >
          Home
        </NavLink>
        <NavLink
          to="/progress"
          className={({ isActive }) =>
            isActive ? "text-white font-semibold" : "text-[#a8a8b3] hover:text-white transition-colors"
          }
        >
          Progress
        </NavLink>
        {streak > 0 && (
          <span className="flex items-center gap-1 text-[#fff176] font-semibold">
            🔥 {streak}
          </span>
        )}
      </div>
    </nav>
  );
}
