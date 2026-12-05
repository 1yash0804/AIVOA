import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Database, CheckCircle2, AlertCircle, Shield, Sun, Moon } from "lucide-react";
import RcaFormWorkspace from "./components/RcaFormWorkspace";
import AivoaCopilotPanel from "./components/AivoaCopilotPanel";
import LandingPage from "./components/LandingPage";
import {
  fetchSavedInvestigations,
  loadSavedRecord,
  clearToast,
} from "./store/rcaSlice";

export default function App() {
  const dispatch = useDispatch();
  const { savedInvestigations, toast } = useSelector((state) => state.rca);

  // "landing" | "workspace"
  const [activeView, setActiveView] = useState("landing");

  // Dark mode — persisted to localStorage
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem("aivoa-dark-mode");
    if (stored !== null) return stored === "true";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Apply / remove the `dark` class on <html> so Tailwind dark: variants work
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("aivoa-dark-mode", String(darkMode));
  }, [darkMode]);

  const toggleDark = () => setDarkMode((d) => !d);

  useEffect(() => {
    dispatch(fetchSavedInvestigations());
  }, [dispatch]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dispatch(clearToast()), 4500);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  /* ── LANDING VIEW ────────────────────────────────────────────────── */
  if (activeView === "landing") {
    return (
      <LandingPage
        onLaunchWorkspace={() => setActiveView("workspace")}
        darkMode={darkMode}
        onToggleDark={toggleDark}
      />
    );
  }

  /* ── WORKSPACE VIEW ──────────────────────────────────────────────── */
  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-950 overflow-hidden transition-colors duration-300">

      {/* Top eQMS Navigation Bar */}
      <header className="h-13 border-b border-slate-200 dark:border-slate-800 px-5 flex items-center justify-between bg-white dark:bg-slate-950 shrink-0" style={{ height: "3.25rem" }}>

        {/* Clickable brand — returns to landing WITHOUT resetting Redux */}
        <button
          onClick={() => setActiveView("landing")}
          className="flex items-center gap-2.5 hover:opacity-80 transition"
          title="Return to AIVOA eQMS Home"
        >
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Shield className="w-3.5 h-3.5" />
          </div>
          <span className="font-extrabold text-slate-900 dark:text-white text-sm tracking-tight">
            AIVOA eQMS
          </span>
          <span className="text-slate-300 dark:text-slate-600 text-sm">/</span>
          <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">
            Quality Investigations &amp; RCA
          </span>
        </button>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {/* Dark-mode toggle */}
          <button
            onClick={toggleDark}
            aria-label="Toggle dark mode"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {darkMode
              ? <Sun style={{ width: "1rem", height: "1rem" }} />
              : <Moon style={{ width: "1rem", height: "1rem" }} />}
          </button>

          {/* Saved PostgreSQL Investigations */}
          <div className="flex items-center gap-1.5 text-xs">
            <Database className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <select
              defaultValue=""
              onChange={(e) => {
                const found = savedInvestigations.find(
                  (item) => String(item.id) === e.target.value
                );
                if (found) dispatch(loadSavedRecord(found));
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition"
            >
              <option value="" disabled>
                Saved PostgreSQL Records ({savedInvestigations.length})
              </option>
              {savedInvestigations.map((rec) => (
                <option key={rec.id} value={rec.id}>
                  {rec.deviation_id} — {rec.api_product_name} ({rec.investigation_status})
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Toast Notification Banner */}
      {toast && (
        <div
          className={`px-6 py-2.5 text-xs font-semibold flex items-center gap-2 shrink-0 ${
            toast.type === "error"
              ? "bg-rose-600 text-white"
              : "bg-emerald-600 text-white"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Split-Screen Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Editable RCA Form */}
        <main className="w-full lg:w-[64%] overflow-y-auto bg-white dark:bg-slate-950">
          <RcaFormWorkspace />
        </main>

        {/* Right: AIVOA Copilot Chat Sidebar */}
        <div className="w-full lg:w-[36%] h-full border-l border-slate-200 dark:border-slate-800">
          <AivoaCopilotPanel />
        </div>
      </div>
    </div>
  );
}
