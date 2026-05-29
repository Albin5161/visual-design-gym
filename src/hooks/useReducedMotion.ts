import { useEffect, useState } from "react";
import { useSettingsStore } from "../app/stores/settingsStore";

export function useReducedMotion(): boolean {
  const settingsOverride = useSettingsStore((s) => s.reducedMotion);
  const [systemPrefers, setSystemPrefers] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setSystemPrefers(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return settingsOverride || systemPrefers;
}
