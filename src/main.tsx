import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "@/App";
import { UIProvider } from "@/ui/UIProvider";
import { AuthProvider } from "@/auth/auth";
import { appEnv } from "@/config/env";
import { applyLang } from "@/i18n/i18n";
import "@/styles/stratark.css";
import "@/styles/app.css";
import "@/styles/controls.css";

document.title = appEnv.appTitle;
applyLang();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter basename={appEnv.routerBasename} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <UIProvider>
          <App />
        </UIProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
