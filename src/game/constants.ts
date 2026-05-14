import type { GameState } from "./types";

export const INITIAL_STATE: GameState = {
  animals: {
    ant: 2,
    bedbug: 0,
  },
  grass: 10,
  water: 50,
  food: 30,
  oxygen: 50,
  carbonDioxide: 20,
  ecosystemHealth: 70,
  overgrown: false,
  lastTickAt: Date.now(),
  totalTicks: 0,
  lowPowerMode: false,
  musicEnabled: false,
};

export const TICK_INTERVAL_MS = 1000;
export const AUTOSAVE_INTERVAL_MS = 10_000;
export const SAVE_KEY = "peridot-terrarium-save";

export const MAX_VISIBLE_ANTS = 30;
export const MAX_VISIBLE_BEDBUGS = 30;

export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 360;

export const RESOURCE_LIMITS = {
  grass: { min: 0, max: 1000 },
  water: { min: 0, max: 100 },
  food: { min: 0, max: 1000 },
  oxygen: { min: 0, max: 100 },
  carbonDioxide: { min: 0, max: 100 },
  ecosystemHealth: { min: 0, max: 100 },
} as const;
