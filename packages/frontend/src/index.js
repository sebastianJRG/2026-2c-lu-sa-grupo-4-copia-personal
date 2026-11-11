import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/tokens.css";
import "./styles/g4.css";
import "./styles/app.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

reportWebVitals();
