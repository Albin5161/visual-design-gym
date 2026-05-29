import { Outlet } from "react-router-dom";
import { GlobalNav } from "./GlobalNav";

export function AppShell() {
  return (
    <div className="min-h-screen bg-[#1a1a2e] text-[#e8e8f0] flex flex-col">
      <GlobalNav />
      <main className="flex-1 flex flex-col items-center px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
