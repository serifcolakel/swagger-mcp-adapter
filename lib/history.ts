// ============================================================
// History Management - localStorage-based
// Stores recent markdown generations for quick access
// ============================================================

import type { HistoryEntry, GenerateConfig } from "./swagger/types";

const HISTORY_KEY = "swagger-md-history";
const MAX_ENTRIES = 20;

/**
 * Gets all history entries from localStorage, sorted by timestamp (newest first).
 */
export function getHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];

    const entries = JSON.parse(raw) as HistoryEntry[];
    return entries.sort((a, b) => b.timestamp - a.timestamp);
  } catch {
    return [];
  }
}

/**
 * Adds a new entry to history. Limits to MAX_ENTRIES.
 */
export function addToHistory(entry: Omit<HistoryEntry, "id" | "timestamp">): HistoryEntry {
  const history = getHistory();

  const newEntry: HistoryEntry = {
    ...entry,
    id: generateId(),
    timestamp: Date.now(),
  };

  // Remove duplicates (same source value)
  const filtered = history.filter(
    (h) => !(h.source === entry.source && h.sourceValue === entry.sourceValue)
  );

  // Add new entry at the beginning
  filtered.unshift(newEntry);

  // Trim to max entries
  const trimmed = filtered.slice(0, MAX_ENTRIES);

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
    } catch {
      // localStorage might be full, remove oldest entries
      const reduced = trimmed.slice(0, Math.floor(MAX_ENTRIES / 2));
      localStorage.setItem(HISTORY_KEY, JSON.stringify(reduced));
    }
  }

  return newEntry;
}

/**
 * Gets a single history entry by ID.
 */
export function getHistoryEntry(id: string): HistoryEntry | undefined {
  const history = getHistory();
  return history.find((h) => h.id === id);
}

/**
 * Removes a history entry by ID.
 */
export function removeFromHistory(id: string): void {
  const history = getHistory();
  const filtered = history.filter((h) => h.id !== id);

  if (typeof window !== "undefined") {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
  }
}

/**
 * Clears all history entries.
 */
export function clearHistory(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(HISTORY_KEY);
  }
}

/**
 * Gets the total number of history entries.
 */
export function getHistoryCount(): number {
  return getHistory().length;
}

/**
 * Formats a timestamp into a human-readable relative time string (Turkish).
 */
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "Az once";
  if (minutes < 60) return `${minutes} dakika once`;
  if (hours < 24) return `${hours} saat once`;
  if (days < 7) return `${days} gun once`;

  return new Date(timestamp).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Creates a default GenerateConfig for use when loading history entries
 * that may have been saved with a different config shape.
 */
export function ensureValidConfig(config: Partial<GenerateConfig> | undefined): GenerateConfig {
  return {
    target: config?.target || "generic",
    detailLevel: config?.detailLevel || "detailed",
    sections: {
      authentication: config?.sections?.authentication ?? true,
      parameters: config?.sections?.parameters ?? true,
      requestBody: config?.sections?.requestBody ?? true,
      responses: config?.sections?.responses ?? true,
      examples: config?.sections?.examples ?? true,
      schemas: config?.sections?.schemas ?? true,
      tableOfContents: config?.sections?.tableOfContents ?? true,
    },
  };
}

// --- Internal Helpers ---

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
