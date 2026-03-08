"use client";

import { useEffect } from "react";
import { getActiveTheme, AVAILABLE_THEMES } from "@/lib/storage";

export function ThemeInitializer() {
  useEffect(() => {
    const themeId = getActiveTheme();
    const theme = AVAILABLE_THEMES.find((t) => t.id === themeId) || AVAILABLE_THEMES[0];
    const root = document.documentElement;
    root.style.setProperty("--color-biodex-water", theme.primaryColor);
    root.style.setProperty("--color-biodex-sky", theme.secondaryColor);
    root.style.setProperty("--color-biodex-foam", theme.accentColor);
  }, []);

  return null;
}
