import { create } from "zustand";
import {
  UPGRADES,
  HELPER_COST_BASE,
  HELPER_COST_MULTIPLIER,
  HELPER_MAX_COUNT,
  PEBBLE_COST_BASE,
  PEBBLE_COST_MULTIPLIER,
  PEBBLE_MAX_COUNT,
} from "../game/config/balance";
import {
  type SaveData,
  createDefaultSave,
  loadSave,
  saveGame as persistSave,
  clearSave,
} from "../game/save";

interface PebboState {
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

  addShards: (amount: number) => void;
  spendShards: (amount: number) => boolean;
  getUpgradeCost: (key: keyof PebboState["upgrades"]) => number;
  buyUpgrade: (key: keyof PebboState["upgrades"]) => boolean;
  getHelperCost: () => number;
  addHelper: () => boolean;
  getPebbleCost: () => number;
  addPebble: () => boolean;
  setCosmetic: (id: string) => void;
  loadGame: () => void;
  saveGame: () => void;
  resetGame: () => void;
}

function calcCost(base: number, multiplier: number, level: number): number {
  return Math.round(base * Math.pow(multiplier, level));
}

export const useGameStore = create<PebboState>((set, get) => ({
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

  addShards: (amount: number) => {
    set((s) => ({ shards: s.shards + amount }));
  },

  spendShards: (amount: number): boolean => {
    const { shards } = get();
    if (shards < amount) return false;
    set({ shards: shards - amount });
    return true;
  },

  getUpgradeCost: (key: keyof PebboState["upgrades"]): number => {
    const upgrade = UPGRADES[key];
    const level = get().upgrades[key];
    return calcCost(upgrade.baseCost, upgrade.costMultiplier, level);
  },

  buyUpgrade: (key: keyof PebboState["upgrades"]): boolean => {
    const cost = get().getUpgradeCost(key);
    if (!get().spendShards(cost)) return false;
    set((s) => ({
      upgrades: {
        ...s.upgrades,
        [key]: s.upgrades[key] + 1,
      },
    }));
    return true;
  },

  getHelperCost: (): number => {
    const count = get().helperCount;
    return calcCost(HELPER_COST_BASE, HELPER_COST_MULTIPLIER, count - 1);
  },

  addHelper: (): boolean => {
    const { helperCount } = get();
    if (helperCount >= HELPER_MAX_COUNT) return false;
    const cost = get().getHelperCost();
    if (!get().spendShards(cost)) return false;
    set({ helperCount: helperCount + 1 });
    return true;
  },

  getPebbleCost: (): number => {
    const count = get().pebbleCount;
    return calcCost(PEBBLE_COST_BASE, PEBBLE_COST_MULTIPLIER, count - 1);
  },

  addPebble: (): boolean => {
    const { pebbleCount } = get();
    if (pebbleCount >= PEBBLE_MAX_COUNT) return false;
    const cost = get().getPebbleCost();
    if (!get().spendShards(cost)) return false;
    set({ pebbleCount: pebbleCount + 1 });
    return true;
  },

  setCosmetic: (id: string) => {
    set({ selectedCosmetic: id });
  },

  loadGame: () => {
    const data = loadSave();
    if (data) {
      set({
        shards: data.shards,
        upgrades: { ...data.upgrades },
        helperCount: data.helperCount,
        pebbleCount: data.pebbleCount,
        selectedCosmetic: data.selectedCosmetic,
        totalHits: data.totalHits ?? 0,
        totalMisses: data.totalMisses ?? 0,
      });
    }
  },

  saveGame: () => {
    const s = get();
    const data: SaveData = {
      version: 1,
      shards: s.shards,
      upgrades: { ...s.upgrades },
      helperCount: s.helperCount,
      pebbleCount: s.pebbleCount,
      selectedCosmetic: s.selectedCosmetic,
      totalHits: s.totalHits,
      totalMisses: s.totalMisses,
    };
    persistSave(data);
  },

  resetGame: () => {
    clearSave();
    set(createDefaultSave());
  },
}));
