import { AppDataState } from '../types';

const STORAGE_KEY = 'flowstate_state_v1';

export function loadAppState(): AppDataState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppDataState;
    if (
      !parsed ||
      !Array.isArray(parsed.meals) ||
      !Array.isArray(parsed.pickupSlots) ||
      !Array.isArray(parsed.orders)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveAppState(state: AppDataState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota errors in prototype mode
  }
}

export function clearAppState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}
