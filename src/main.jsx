import { createRoot } from "react-dom/client";
import "leaflet/dist/leaflet.css";
import "./index.css";
import "./components/auth.css";
import App from "./App";

createRoot(document.getElementById("root")).render(<App />);
