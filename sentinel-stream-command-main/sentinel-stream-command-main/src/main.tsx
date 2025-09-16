import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App"; // use extension-less import to avoid some resolver issues
import "./index.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  // clearer runtime error instead of silent null crash
  throw new Error('Could not find root element with id "root". Check index.html contains <div id="root"></div>');
}

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
