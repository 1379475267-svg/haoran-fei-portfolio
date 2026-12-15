import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { installAnalytics } from "./analytics";
import "./styles/site.css";
import "./styles/site-mobile.css";
import "./styles/ink.css";

installAnalytics();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
