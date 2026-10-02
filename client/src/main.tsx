import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// The feed restores its own scroll position when you come back to it.
history.scrollRestoration = "manual";

createRoot(document.getElementById("root")!).render(<App />);
