"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "c24-done";
const LEGACY_STORAGE_KEY = "connossieur-progress";
const EMPTY_DONE: Record<string, boolean> = {};

let cachedSignature: string | null = null;
let cachedDone: Record<string, boolean> = EMPTY_DONE;

function parseCombinedProgress(
  primaryRaw: string | null,
  legacyRaw: string | null
): Record<string, boolean> {
  const merged: Record<string, boolean> = {};

  if (legacyRaw) {
    try {
      const parsedLegacy: unknown = JSON.parse(legacyRaw);
      if (Array.isArray(parsedLegacy)) {
        for (const item of parsedLegacy) {
          const normalized = String(item).trim();
          if (normalized) {
            merged[normalized] = true;
          }
        }
      }
    } catch {
      // Ignore malformed legacy progress data.
    }
  }

  if (primaryRaw) {
    try {
      const parsedPrimary: unknown = JSON.parse(primaryRaw);
      if (
        parsedPrimary &&
        typeof parsedPrimary === "object" &&
        !Array.isArray(parsedPrimary)
      ) {
        for (const [key, value] of Object.entries(parsedPrimary)) {
          if (value === true) {
            merged[key] = true;
          }
        }
      }
    } catch {
      // Ignore malformed progress data.
    }
  }

  return Object.keys(merged).length > 0 ? merged : EMPTY_DONE;
}

function getProgressSnapshot(): Record<string, boolean> {
  try {
    const primaryRaw = localStorage.getItem(STORAGE_KEY);
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    const signature = `${primaryRaw ?? ""}|${legacyRaw ?? ""}`;

    if (signature !== cachedSignature) {
      cachedSignature = signature;
      cachedDone = parseCombinedProgress(primaryRaw, legacyRaw);
    }

    return cachedDone;
  } catch {
    return cachedDone;
  }
}

function getProgressServerSnapshot(): Record<string, boolean> {
  return EMPTY_DONE;
}

function writeProgress(next: Record<string, boolean>) {
  const serialized = JSON.stringify(next);
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
  cachedSignature = `${serialized}|`;
  cachedDone = Object.keys(next).length > 0 ? next : EMPTY_DONE;
  window.dispatchEvent(new Event("c24:done-change"));
}

function subscribeProgress(onStoreChange: () => void): () => void {
  const handleReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    cachedSignature = "|";
    cachedDone = EMPTY_DONE;
    onStoreChange();
  };

  const handleChange = () => {
    onStoreChange();
  };

  window.addEventListener("storage", handleChange);
  window.addEventListener("c24:done-change", handleChange);
  window.addEventListener("c24:reset", handleReset);

  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener("c24:done-change", handleChange);
    window.removeEventListener("c24:reset", handleReset);
  };
}

export function useProgrammeProgress() {
  const done = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot
  );

  const completedCount = Object.values(done).filter(Boolean).length;

  const isDayDone = (day: number | string) => Boolean(done[String(day)]);

  const toggleDay = (day: number | string) => {
    const key = String(day);
    const next = { ...done };
    if (next[key]) {
      delete next[key];
    } else {
      next[key] = true;
    }
    writeProgress(next);
  };

  return {
    done,
    completedCount,
    isDayDone,
    toggleDay,
  };
}