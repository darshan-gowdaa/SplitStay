import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App.jsx";
import "./design-system/tokens/global.css";
import { applyTheme } from "./design-system/tokens/theme.js";

applyTheme();
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
