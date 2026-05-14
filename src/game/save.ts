import type { GameState } from "./types";
import { SAVE_KEY } from "./constants";

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as GameState;
    if (
      typeof data.animals?.ant !== "number" ||
      typeof data.animals?.bedbug !== "number" ||
      typeof data.grass !== "number" ||
      typeof data.water !== "number" ||
      typeof data.food !== "number" ||
      typeof data.oxygen !== "number" ||
      typeof data.carbonDioxide !== "number" ||
      typeof data.ecosystemHealth !== "number"
    ) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function saveGame(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // localStorage full or unavailable
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}
