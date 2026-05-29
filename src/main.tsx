import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { initDependencies } from "./app/di";
import "./styles/index.css";

// Composition root: wire concrete implementations before React renders.
initDependencies();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
