"use client";

import { useState, useEffect } from "react";
import { MenuDrawer } from "./MenuDrawer";
import { getActiveTheme, AVAILABLE_THEMES } from "@/lib/storage";

export function MenuButton() {
  const [open, setOpen] = useState(false);

  const applyTheme = (id: string) => {
    const theme = AVAILABLE_THEMES.find((t) => t.id === id) || AVAILABLE_THEMES[0];
    const root = document.documentElement;
    root.style.setProperty("--color-biodex-water", theme.primaryColor);
    root.style.setProperty("--color-biodex-sky", theme.secondaryColor);
    root.style.setProperty("--color-biodex-foam", theme.accentColor);
  };

  useEffect(() => {
    const handleThemeChange = () => {
      applyTheme(getActiveTheme());
    };
    window.addEventListener("storage", handleThemeChange);
    applyTheme(getActiveTheme());
    return () => window.removeEventListener("storage", handleThemeChange);
  }, []);

  const handleThemeChange = (newThemeId: string) => {
    applyTheme(newThemeId);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed left-4 top-4 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-sky-300/60 bg-slate-900/80 text-sky-50 shadow-lg shadow-sky-900/40 backdrop-blur transition-transform hover:scale-105"
        aria-label="Open BioDex menu"
      >
        <span className="sr-only">Open BioDex menu</span>
        <div className="relative flex h-4 w-4 flex-col items-center justify-between">
          <span
            className={`h-0.5 w-full rounded-full bg-sky-200 transition-transform ${
              open ? "translate-y-1.5 rotate-45" : ""
            }`}
          />
          <span
            className={`h-0.5 w-full rounded-full bg-sky-400 transition-opacity ${
              open ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`h-0.5 w-full rounded-full bg-sky-200 transition-transform ${
              open ? "-translate-y-1.5 -rotate-45" : ""
            }`}
          />
        </div>
      </button>

      <MenuDrawer open={open} onClose={() => setOpen(false)} onThemeChange={handleThemeChange} />
    </>
  );
}

