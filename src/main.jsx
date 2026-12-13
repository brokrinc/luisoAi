import { initMoreMenu } from "./behaviors/moreMenu";
const __luisoMoreTimer = setInterval(() => { if (document.querySelector('.luiso-menu-bar')) { clearInterval(__luisoMoreTimer); initMoreMenu(); } }, 300);
setTimeout(() => clearInterval(__luisoMoreTimer), 15000);
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/landing.css";

createRoot(document.getElementById("root")).render(<App />);
