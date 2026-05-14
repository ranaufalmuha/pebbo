import { create } from "zustand";
import type { GameState } from "../game/types";
import { INITIAL_STATE, RESOURCE_LIMITS } from "../game/constants";
import { simulateTick } from "../game/simulation";
import { loadGame, saveGame, clearSave } from "../game/save";

interface GameActions {
  tick: () => void;
  addAnt: () => void;
  addBedbug: () => void;
  addGrass: () => void;
  addWater: () => void;
  trimGrass: () => void;
  manualTick: () => void;
  resetGame: () => void;
  toggleLowPowerMode: () => void;
  toggleMusic: () => void;
  loadGameState: () => void;
  saveGameState: () => void;
}

export type GameStore = GameState & GameActions;

function clampValue(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...INITIAL_STATE,

  tick: () => {
    const current = get();
    const next = simulateTick(current, 1);
    set({ ...next });
  },

  addAnt: () => {
    set((s) => ({
      animals: { ...s.animals, ant: s.animals.ant + 1 },
    }));
  },

  addBedbug: () => {
    set((s) => ({
      animals: { ...s.animals, bedbug: s.animals.bedbug + 1 },
    }));
  },

  addGrass: () => {
    set((s) => ({
      grass: clampValue(s.grass + 5, RESOURCE_LIMITS.grass.min, RESOURCE_LIMITS.grass.max),
    }));
  },

  addWater: () => {
    set((s) => ({
      water: clampValue(s.water + 10, RESOURCE_LIMITS.water.min, RESOURCE_LIMITS.water.max),
    }));
  },

  trimGrass: () => {
    set((s) => ({
      grass: clampValue(s.grass - 10, RESOURCE_LIMITS.grass.min, RESOURCE_LIMITS.grass.max),
    }));
  },

  manualTick: () => {
    const current = get();
    const next = simulateTick(current, 1);
    set({ ...next });
  },

  resetGame: () => {
    clearSave();
    set({ ...INITIAL_STATE, lastTickAt: Date.now() });
  },

  toggleLowPowerMode: () => {
    set((s) => ({ lowPowerMode: !s.lowPowerMode }));
  },

  toggleMusic: () => {
    set((s) => ({ musicEnabled: !s.musicEnabled }));
  },

  loadGameState: () => {
    const saved = loadGame();
    if (saved) {
      set({ ...saved });
    }
  },

  saveGameState: () => {
    saveGame(get());
  },
}));
