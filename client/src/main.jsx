import { createRoot } from "react-dom/client";
import "@fontsource-variable/roboto-flex";
import "material-symbols/rounded.css";
import { App } from "./app/App.jsx";
import "./design-system/tokens/global.css";
createRoot(document.getElementById("root")).render(<App />);
