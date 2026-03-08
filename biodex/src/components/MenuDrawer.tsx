"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import {
  getScanHistory,
  getScanPoints,
  getGoals,
  AVAILABLE_THEMES,
  getPurchasedThemes,
  getActiveTheme,
  setActiveTheme,
  purchaseTheme,
  type ScanHistoryEntry,
  type Goal,
} from "@/lib/storage";

type Tab = "history" | "checklist" | "store";

export function MenuDrawer({
  open,
  onClose,
  onThemeChange,
}: {
  open: boolean;
  onClose: () => void;
  onThemeChange: (themeId: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<Tab>("history");
  const [history, setHistory] = useState<ScanHistoryEntry[]>([]);
  const [points, setPoints] = useState(0);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [purchasedThemes, setPurchasedThemes] = useState<string[]>([]);
  const [activeThemeId, setActiveThemeId] = useState("skyblue");

  useEffect(() => {
    if (!open) return;
    // Refresh data when drawer opens
    const refreshData = () => {
      setHistory(getScanHistory());
      setPoints(getScanPoints());
      setGoals(getGoals());
      setPurchasedThemes(getPurchasedThemes());
      setActiveThemeId(getActiveTheme());
    };
    refreshData();
  }, [open]);

  const handlePurchaseTheme = (themeId: string) => {
    if (purchaseTheme(themeId)) {
      setPurchasedThemes(getPurchasedThemes());
      setPoints(getScanPoints());
      if (getPurchasedThemes().includes(themeId)) {
        handleSetActiveTheme(themeId);
      }
    }
  };

  const handleSetActiveTheme = (themeId: string) => {
    setActiveTheme(themeId);
    setActiveThemeId(themeId);
    onThemeChange(themeId);
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 z-50 h-full w-full max-w-sm overflow-y-auto border-r border-sky-500/30 bg-slate-950/98 shadow-2xl shadow-sky-900/50 backdrop-blur-xl sm:max-w-md"
          >
            <div className="sticky top-0 z-10 border-b border-sky-500/30 bg-slate-950/95 backdrop-blur-xl">
              <div className="flex items-center justify-between p-4">
                <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-50">
                  BioDex Menu
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sky-500/30 bg-slate-900/80 text-sky-200 transition-colors hover:bg-sky-500/20"
                  aria-label="Close menu"
                >
                  ✕
                </button>
              </div>

              {/* Tabs */}
              <div className="flex border-t border-sky-500/20">
                {[
                  { id: "history" as Tab, label: "History" },
                  { id: "checklist" as Tab, label: "Checklist" },
                  { id: "store" as Tab, label: "Store" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 border-b-2 px-3 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors ${
                      activeTab === tab.id
                        ? "border-sky-400 text-sky-50"
                        : "border-transparent text-sky-300/60 hover:text-sky-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              {activeTab === "history" && (
                <div className="space-y-3">
                  <div className="mb-4 flex items-center justify-between rounded-lg border border-sky-500/20 bg-slate-900/50 p-3">
                    <span className="text-xs text-sky-300/80">Total Scans</span>
                    <span className="text-lg font-semibold text-sky-50">{history.length}</span>
                  </div>
                  {history.length === 0 ? (
                    <div className="py-8 text-center text-sm text-sky-300/60">
                      No scans yet. Start scanning to build your BioDex!
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {history.map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-lg border border-sky-500/20 bg-slate-900/50 p-3 transition-colors hover:border-sky-400/40 hover:bg-slate-900/70"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <h3 className="text-sm font-semibold text-sky-50">
                                {entry.entity.species.commonName}
                              </h3>
                              <p className="mt-0.5 text-[11px] font-mono text-sky-300/70">
                                {entry.entity.species.scientificName}
                              </p>
                              <div className="mt-1.5 flex items-center gap-2">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                    entry.entity.kind === "animal"
                                      ? "bg-sky-500/20 text-sky-300"
                                      : "bg-emerald-500/20 text-emerald-300"
                                  }`}
                                >
                                  {entry.entity.kind}
                                </span>
                                <span className="text-[10px] text-sky-400/60">
                                  {formatTimestamp(entry.timestamp)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "checklist" && (
                <div className="space-y-3">
                  <div className="mb-4 rounded-lg border border-sky-500/20 bg-slate-900/50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-sky-300/80">Goals Progress</span>
                      <span className="text-sm font-semibold text-sky-50">
                        {goals.filter((g) => g.completed).length} / {goals.length}
                      </span>
                    </div>
                  </div>
                  {goals.length === 0 ? (
                    <div className="py-8 text-center text-sm text-sky-300/60">
                      No goals set yet.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {goals.map((goal) => (
                        <div
                          key={goal.id}
                          className={`rounded-lg border p-3 transition-colors ${
                            goal.completed
                              ? "border-emerald-500/40 bg-emerald-500/10"
                              : "border-sky-500/20 bg-slate-900/50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-lg ${
                                    goal.completed ? "text-emerald-400" : "text-sky-400/60"
                                  }`}
                                >
                                  {goal.completed ? "✓" : "○"}
                                </span>
                                <h3
                                  className={`text-sm font-semibold ${
                                    goal.completed ? "text-emerald-50" : "text-sky-50"
                                  }`}
                                >
                                  {goal.title}
                                </h3>
                              </div>
                              <div className="mt-2 flex items-center gap-2">
                                <div className="flex-1 overflow-hidden rounded-full bg-slate-950/80">
                                  <div
                                    className="h-1.5 rounded-full bg-sky-400 transition-all"
                                    style={{
                                      width: `${Math.min((goal.current / goal.target) * 100, 100)}%`,
                                    }}
                                  />
                                </div>
                                <span className="text-[11px] text-sky-300/70">
                                  {goal.current} / {goal.target}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "store" && (
                <div className="space-y-4">
                  <div className="mb-4 rounded-lg border border-sky-500/30 bg-gradient-to-br from-sky-500/20 to-slate-900/50 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase tracking-[0.2em] text-sky-300/80">
                        Scan Points
                      </span>
                      <span className="text-2xl font-bold text-sky-50">{points}</span>
                    </div>
                    <p className="mt-2 text-[11px] text-sky-300/70">
                      Earn points by scanning species. Spend them to unlock new themes!
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300/80">
                      Themes
                    </h3>
                    {AVAILABLE_THEMES.map((theme) => {
                      const isPurchased = purchasedThemes.includes(theme.id);
                      const isActive = activeThemeId === theme.id;
                      const canAfford = points >= theme.price;

                      return (
                        <div
                          key={theme.id}
                          className={`rounded-lg border p-3 transition-colors ${
                            isActive
                              ? "border-sky-400/60 bg-sky-500/20"
                              : "border-sky-500/20 bg-slate-900/50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <div
                                  className="h-4 w-4 rounded-full border-2 border-sky-500/40"
                                  style={{ backgroundColor: theme.primaryColor }}
                                />
                                <h3 className="text-sm font-semibold text-sky-50">
                                  {theme.name}
                                </h3>
                                {isActive && (
                                  <span className="rounded-full bg-sky-500/30 px-2 py-0.5 text-[10px] text-sky-200">
                                    Active
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-[11px] text-sky-300/70">
                                {theme.price === 0 ? "Free" : `${theme.price} points`}
                              </p>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              {isPurchased ? (
                                <button
                                  type="button"
                                  onClick={() => handleSetActiveTheme(theme.id)}
                                  disabled={isActive}
                                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                                    isActive
                                      ? "border border-sky-400/60 bg-sky-500/20 text-sky-200"
                                      : "border border-sky-500/40 bg-slate-900/80 text-sky-50 hover:bg-sky-500/20"
                                  }`}
                                >
                                  {isActive ? "Active" : "Use"}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handlePurchaseTheme(theme.id)}
                                  disabled={!canAfford || theme.price === 0}
                                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                                    canAfford || theme.price === 0
                                      ? "border border-sky-400/60 bg-sky-500/20 text-sky-50 hover:bg-sky-500/30"
                                      : "border border-slate-600/40 bg-slate-900/80 text-slate-500"
                                  }`}
                                >
                                  {theme.price === 0 ? "Free" : `Buy ${theme.price}`}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
