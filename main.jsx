import { createRoot } from "react-dom/client";
import "./app/globals.css";
import Home from "./app/page.jsx";
createRoot(document.getElementById("root")).render(<Home />);
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(console.error);
