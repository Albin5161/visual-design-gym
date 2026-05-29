import { useEffect, useState } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppShell } from "./ui/shell/AppShell";
import { HomeScreen } from "./ui/screens/HomeScreen";
import { PracticeScreen } from "./ui/screens/PracticeScreen";
import { ProgressScreen } from "./ui/screens/ProgressScreen";
import { bootApp } from "./app/orchestrator";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <HomeScreen /> },
      { path: "practice", element: <PracticeScreen /> },
      { path: "progress", element: <ProgressScreen /> },
    ],
  },
]);

export function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    bootApp().then(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
        <p className="text-[#a8a8b3]">Loading…</p>
      </div>
    );
  }

  return <RouterProvider router={router} />;
}
