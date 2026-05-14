export type HelperState = "idle" | "moving" | "aiming" | "punching" | "recovering" | "missed";

export interface PebbleData {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  value: number;
  alive: boolean;
}

export interface HelperData {
  id: number;
  x: number;
  y: number;
  state: HelperState;
  stateTimer: number;
  targetPebbleId: number | null;
  punchCooldown: number;
  cosmeticId: string;
  squish: number;
}

export interface Cosmetic {
  id: string;
  name: string;
  bodyColor: number;
  accentColor: number;
  description: string;
}

export interface FloatingTextData {
  id: number;
  x: number;
  y: number;
  text: string;
  color: number;
  alpha: number;
  vy: number;
  life: number;
  maxLife: number;
}
