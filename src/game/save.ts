import { SAVE_KEY } from "./config/balance";

export interface SaveData {
  version: number;
  shards: number;
  upgrades: {
    helperSpeed: number;
    punchAccuracy: number;
    pebbleValue: number;
    punchRhythm: number;
  };
  helperCount: number;
  pebbleCount: number;
  selectedCosmetic: string;
  totalHits: number;
  totalMisses: number;
}

const CURRENT_VERSION = 1;

export function createDefaultSave(): SaveData {
  return {
    version: CURRENT_VERSION,
    shards: 0,
    upgrades: {
      helperSpeed: 0,
      punchAccuracy: 0,
      pebbleValue: 0,
      punchRhythm: 0,
    },
    helperCount: 1,
    pebbleCount: 1,
    selectedCosmetic: "default",
    totalHits: 0,
    totalMisses: 0,
  };
}

export function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;

    const data = JSON.parse(raw);

    if (
      typeof data.version !== "number" ||
      typeof data.shards !== "number" ||
      !data.upgrades ||
      typeof data.upgrades.helperSpeed !== "number" ||
      typeof data.upgrades.punchAccuracy !== "number" ||
      typeof data.upgrades.pebbleValue !== "number" ||
      typeof data.upgrades.punchRhythm !== "number" ||
      typeof data.helperCount !== "number" ||
      typeof data.pebbleCount !== "number" ||
      typeof data.selectedCosmetic !== "string"
    ) {
      return null;
    }

    return data as SaveData;
  } catch {
    return null;
  }
}

export function saveGame(data: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // storage full or unavailable
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}
