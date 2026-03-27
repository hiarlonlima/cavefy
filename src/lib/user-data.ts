// Per-user data isolation
// Saves and restores all store data when switching users

import { useHabitsStore } from "@/stores/use-habits-store";
import { useTasksStore } from "@/stores/use-tasks-store";
import { useFinanceStore } from "@/stores/use-finance-store";
import { useGoalsStore } from "@/stores/use-goals-store";
import { useUserStore } from "@/stores/use-user-store";

// Stores that contain per-user data and need isolation
const PER_USER_STORE_KEYS = [
  "cavefy-habits",
  "cavefy-tasks",
  "cavefy-finance",
  "cavefy-goals",
  "cavefy-user",
];

function backupKey(userId: string) {
  return `cavefy-backup-${userId}`;
}

/**
 * Save current store data for the given userId, then reset all stores in memory.
 * Call this BEFORE logout clears the user id.
 */
export function saveUserData(userId: string) {
  if (!userId) return;

  const backup: Record<string, string> = {};
  for (const key of PER_USER_STORE_KEYS) {
    const data = localStorage.getItem(key);
    if (data) backup[key] = data;
  }
  localStorage.setItem(backupKey(userId), JSON.stringify(backup));

  // Reset stores IN MEMORY + localStorage
  resetAllStores();
}

/**
 * Restore store data for the given userId.
 * Writes to localStorage AND rehydrates in-memory Zustand stores.
 * Call this BEFORE login sets the user id.
 */
export function restoreUserData(userId: string) {
  if (!userId) return;

  // First reset everything to clean state
  resetAllStores();

  const raw = localStorage.getItem(backupKey(userId));
  if (!raw) return;

  try {
    const backup = JSON.parse(raw) as Record<string, string>;

    // Write to localStorage first
    for (const [key, value] of Object.entries(backup)) {
      localStorage.setItem(key, value);
    }

    // Now rehydrate in-memory stores from localStorage
    rehydrateAllStores();
  } catch {
    // Corrupted backup, ignore
  }
}

/**
 * Reset all per-user stores to empty state (both in-memory and localStorage).
 */
export function resetAllStores() {
  // Reset in-memory state
  useHabitsStore.getState().reset();
  useTasksStore.getState().reset();
  useFinanceStore.getState().reset();
  useGoalsStore.getState().reset();
  useUserStore.getState().reset();

  // Clear localStorage
  for (const key of PER_USER_STORE_KEYS) {
    localStorage.removeItem(key);
  }
}

/**
 * Force all persisted stores to rehydrate from localStorage.
 */
function rehydrateAllStores() {
  useHabitsStore.persist.rehydrate();
  useTasksStore.persist.rehydrate();
  useFinanceStore.persist.rehydrate();
  useGoalsStore.persist.rehydrate();
  useUserStore.persist.rehydrate();
}
