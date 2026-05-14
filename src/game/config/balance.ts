import type { Cosmetic } from "../types";

export const ARENA_RADIUS_SCALE = 0.35;
export const ARENA_SIDES = 10;
export const ARENA_COLOR = 0xc4b098;
export const ARENA_BORDER_COLOR = 0xa89070;
export const ARENA_BG_COLOR = 0x7a9a6d;
export const GROUND_COLOR = 0xd4c5a9;
export const WALL_RESTITUTION = 0.2;

export const PEBBLE_RADIUS = 16;
export const PEBBLE_COLOR = 0x8fbc8f;
export const PEBBLE_HIGHLIGHT = 0xa8d5a8;
export const PEBBLE_SHADOW = 0x6b9e6b;
export const PEBBLE_BASE_VALUE = 10;
export const PEBBLE_FRICTION = 0.96;
export const PEBBLE_SPEED_CAP = 3;

export const HELPER_RADIUS = 32;
export const HELPER_BASE_SPEED = 2;
export const HELPER_SPEED_PER_LEVEL = 0.3;
export const HELPER_BASE_ACCURACY = 0.75;
export const HELPER_ACCURACY_PER_LEVEL = 0.03;
export const HELPER_MAX_ACCURACY = 0.95;
export const HELPER_BASE_RHYTHM_FRAMES = 70;
export const HELPER_RHYTHM_REDUCTION_PER_LEVEL = 4;
export const HELPER_MIN_RHYTHM_FRAMES = 25;
export const HELPER_RECOVERY_FRAMES = 120;
export const HELPER_PUNCH_RANGE = 55;
export const HELPER_COST_BASE = 50;
export const HELPER_COST_MULTIPLIER = 1.5;
export const HELPER_MAX_COUNT = 12;

export const PEBBLE_COST_BASE = 40;
export const PEBBLE_COST_MULTIPLIER = 1.6;
export const PEBBLE_MAX_COUNT = 10;
export const PEBBLE_VALUE_PER_LEVEL = 2;

export const IMPULSE_STRENGTH = 9;
export const AIM_STATE_FRAMES = 18;
export const PUNCH_STATE_FRAMES = 12;
export const MISS_STATE_FRAMES = 35;

export const FLOATING_TEXT_SPEED = -1.4;
export const FLOATING_TEXT_LIFE = 55;
export const HIT_TEXT_COLOR = 0xffeaa7;
export const MISS_TEXT_COLOR = 0xdfe6e9;
export const MISS_SPARKLE_SHARD = 1;

export const UPGRADES = {
  helperSpeed: {
    key: "helperSpeed",
    name: "Helper Speed",
    baseCost: 20,
    costMultiplier: 1.15,
    description: "Helpers move faster",
  },
  punchAccuracy: {
    key: "punchAccuracy",
    name: "Punch Accuracy",
    baseCost: 25,
    costMultiplier: 1.15,
    description: "Better hit chance",
  },
  pebbleValue: {
    key: "pebbleValue",
    name: "Pebble Value",
    baseCost: 30,
    costMultiplier: 1.15,
    description: "More shards per hit",
  },
  punchRhythm: {
    key: "punchRhythm",
    name: "Punch Rhythm",
    baseCost: 20,
    costMultiplier: 1.15,
    description: "Faster punching",
  },
} as const;

export const COSMETICS: Cosmetic[] = [
  {
    id: "default",
    name: "Default Pebbo",
    bodyColor: 0x8fbc8f,
    accentColor: 0x6b9e6b,
    description: "The classic little helper",
  },
  {
    id: "boxer",
    name: "Boxer Pebbo",
    bodyColor: 0xe8a87c,
    accentColor: 0xd4956b,
    description: "Wears tiny boxing gloves",
  },
  {
    id: "beanie",
    name: "Beanie Pebbo",
    bodyColor: 0xa8d8ea,
    accentColor: 0x7ec8e3,
    description: "Cozy beanie helper",
  },
];

export const TICK_INTERVAL_MS = 1000 / 60;
export const AUTOSAVE_INTERVAL_MS = 10000;
export const SAVE_KEY = "pebbo-save";
