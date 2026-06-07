import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "@/App";
import { UIProvider } from "@/ui/UIProvider";
import { AuthProvider } from "@/auth/auth";
import { applyLang } from "@/i18n/i18n";
import "@/styles/stratark.css";
import "@/styles/app.css";
import "@/styles/controls.css";

applyLang();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <UIProvider>
          <App />
        </UIProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
