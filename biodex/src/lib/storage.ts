"use client";

import type { BioDexEntity } from "@/app/page";

export type ScanHistoryEntry = {
  id: string;
  entity: BioDexEntity;
  timestamp: number;
};

export type Goal = {
  id: string;
  title: string;
  target: number;
  current: number;
  completed: boolean;
};

export type Theme = {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  price: number;
};

const STORAGE_KEYS = {
  SCAN_HISTORY: "biodex_scan_history",
  SCAN_POINTS: "biodex_scan_points",
  GOALS: "biodex_goals",
  PURCHASED_THEMES: "biodex_purchased_themes",
  ACTIVE_THEME: "biodex_active_theme",
} as const;

// Scan History
export function getScanHistory(): ScanHistoryEntry[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(STORAGE_KEYS.SCAN_HISTORY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function addScanToHistory(entity: BioDexEntity): void {
  if (typeof window === "undefined") return;
  const history = getScanHistory();
  const entry: ScanHistoryEntry = {
    id: `${entity.id}-${Date.now()}`,
    entity,
    timestamp: Date.now(),
  };
  const updated = [entry, ...history];
  localStorage.setItem(STORAGE_KEYS.SCAN_HISTORY, JSON.stringify(updated));
}

// Scan Points
export function getScanPoints(): number {
  if (typeof window === "undefined") return 0;
  const stored = localStorage.getItem(STORAGE_KEYS.SCAN_POINTS);
  if (!stored) return 0;
  try {
    return parseInt(stored, 10) || 0;
  } catch {
    return 0;
  }
}

export function addScanPoints(amount: number): void {
  if (typeof window === "undefined") return;
  const current = getScanPoints();
  localStorage.setItem(STORAGE_KEYS.SCAN_POINTS, String(current + amount));
}

export function spendPoints(amount: number): boolean {
  if (typeof window === "undefined") return false;
  const current = getScanPoints();
  if (current < amount) return false;
  localStorage.setItem(STORAGE_KEYS.SCAN_POINTS, String(current - amount));
  return true;
}

// Goals
export function getGoals(): Goal[] {
  if (typeof window === "undefined") return getDefaultGoals();
  const stored = localStorage.getItem(STORAGE_KEYS.GOALS);
  if (!stored) return getDefaultGoals();
  try {
    return JSON.parse(stored);
  } catch {
    return getDefaultGoals();
  }
}

function getDefaultGoals(): Goal[] {
  return [
    {
      id: "goal-1",
      title: "Find 5 aquatic plants",
      target: 5,
      current: 0,
      completed: false,
    },
    {
      id: "goal-2",
      title: "Scan 10 animals",
      target: 10,
      current: 0,
      completed: false,
    },
    {
      id: "goal-3",
      title: "Discover 3 mammals",
      target: 3,
      current: 0,
      completed: false,
    },
  ];
}

export function updateGoalProgress(goalId: string, increment: number = 1): void {
  if (typeof window === "undefined") return;
  const goals = getGoals();
  const updated = goals.map((goal) => {
    if (goal.id === goalId) {
      const newCurrent = Math.min(goal.current + increment, goal.target);
      return {
        ...goal,
        current: newCurrent,
        completed: newCurrent >= goal.target,
      };
    }
    return goal;
  });
  localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(updated));
}

// Themes
export const AVAILABLE_THEMES: Theme[] = [
  {
    id: "skyblue",
    name: "Sky Blue",
    primaryColor: "#0ea5e9",
    secondaryColor: "#38bdf8",
    accentColor: "#e0f2fe",
    price: 0, // Free default theme
  },
  {
    id: "forest-green",
    name: "Forest Green",
    primaryColor: "#16a34a",
    secondaryColor: "#22c55e",
    accentColor: "#dcfce7",
    price: 50,
  },
  {
    id: "sunset-orange",
    name: "Sunset Orange",
    primaryColor: "#ea580c",
    secondaryColor: "#f97316",
    accentColor: "#ffedd5",
    price: 75,
  },
  {
    id: "lavender-purple",
    name: "Lavender Purple",
    primaryColor: "#9333ea",
    secondaryColor: "#a855f7",
    accentColor: "#f3e8ff",
    price: 100,
  },
];

export function getPurchasedThemes(): string[] {
  if (typeof window === "undefined") return ["skyblue"];
  const stored = localStorage.getItem(STORAGE_KEYS.PURCHASED_THEMES);
  if (!stored) return ["skyblue"];
  try {
    return JSON.parse(stored);
  } catch {
    return ["skyblue"];
  }
}

export function purchaseTheme(themeId: string): boolean {
  if (typeof window === "undefined") return false;
  const theme = AVAILABLE_THEMES.find((t) => t.id === themeId);
  if (!theme) return false;
  if (theme.price === 0) return true; // Free theme

  const purchased = getPurchasedThemes();
  if (purchased.includes(themeId)) return true; // Already purchased

  if (!spendPoints(theme.price)) return false;

  const updated = [...purchased, themeId];
  localStorage.setItem(STORAGE_KEYS.PURCHASED_THEMES, JSON.stringify(updated));
  return true;
}

export function getActiveTheme(): string {
  if (typeof window === "undefined") return "skyblue";
  const stored = localStorage.getItem(STORAGE_KEYS.ACTIVE_THEME);
  return stored || "skyblue";
}

export function setActiveTheme(themeId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.ACTIVE_THEME, themeId);
}
