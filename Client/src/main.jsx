/**
 * Main Entry Point
 *
 * This file bootstraps the React application.
 * It renders the App component into the root DOM element.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Import global styles (Tailwind CSS)
import "./index.css";

// Import main App component
import App from "./App.jsx";

// Get the root element
const rootElement = document.getElementById("root");

// Create React root and render app
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
