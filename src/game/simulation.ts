import type { GameState } from "./types";
import { RESOURCE_LIMITS } from "./constants";

function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value) || !Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function copyState(state: GameState): GameState {
  return {
    animals: { ant: state.animals.ant, bedbug: state.animals.bedbug },
    grass: state.grass,
    water: state.water,
    food: state.food,
    oxygen: state.oxygen,
    carbonDioxide: state.carbonDioxide,
    ecosystemHealth: state.ecosystemHealth,
    overgrown: state.overgrown,
    lastTickAt: state.lastTickAt,
    totalTicks: state.totalTicks,
    lowPowerMode: state.lowPowerMode,
    musicEnabled: state.musicEnabled,
  };
}

export function simulateTick(state: GameState, _deltaSeconds: number): GameState {
  const next = copyState(state);
  const { animals } = next;
  const ant = Math.max(0, animals.ant);
  const bedbug = Math.max(0, animals.bedbug);

  // ── water cycle (unlimited, slowly regenerates) ──
  next.water = clamp(next.water + 0.35, RESOURCE_LIMITS.water.min, RESOURCE_LIMITS.water.max);

  // ── grass growth (photosynthesis: CO₂ + water + light → grass + O₂) ──
  const co2Factor = next.carbonDioxide / 100;
  const grassGrowRate = 0.4 + co2Factor * 0.3 + (next.water / 100) * 0.2;
  const grassGrowth = Math.min(grassGrowRate, 1000 - next.grass);

  next.grass += grassGrowth;
  next.carbonDioxide -= grassGrowth * 0.7;
  next.oxygen += grassGrowth * 1.1;

  // ── food = edible grass biomass ──
  next.food = next.grass * 0.45 + 5;

  // ── animals graze on grass (tiny amounts — real scale) ──
  const antGrassEat = ant * 0.008;
  const bugGrassEat = bedbug * 0.025;
  next.grass -= antGrassEat + bugGrassEat;

  // ── small animals → tiny respiration ──
  const antO2 = ant * 0.01;
  const antCO2 = ant * 0.006;
  const bugO2 = bedbug * 0.02;
  const bugCO2 = bedbug * 0.012;
  next.oxygen -= antO2 + bugO2;
  next.carbonDioxide += antCO2 + bugCO2;

  // ── reproduction ──
  if (next.ecosystemHealth >= 65 && next.grass > 5 && next.oxygen > 5) {
    next.animals.ant += ant * 0.004;
  }
  if (next.ecosystemHealth >= 50 && next.grass > 5 && bedbug > 0) {
    next.animals.bedbug += bedbug * 0.012;
  }

  // ── starvation (grass depleted) ──
  if (next.grass < 2 && ant > 0) {
    next.animals.ant -= Math.max(1, ant * 0.015);
  }
  if (next.grass < 2 && bedbug > 0) {
    next.animals.bedbug -= Math.max(1, bedbug * 0.03);
  }
  // suffocation
  if (next.oxygen < 5 && ant > 0) {
    next.animals.ant -= ant * 0.003;
  }
  if (next.oxygen < 5 && bedbug > 0) {
    next.animals.bedbug -= bedbug * 0.006;
  }

  // ── ecosystem health ──
  // overgrowth chokes the ecosystem
  if (next.grass > 800) {
    next.overgrown = true;
    next.ecosystemHealth -= 0.25;
  } else if (next.grass < 500) {
    next.overgrown = false;
  }
  // bedbug swarm stresses the system
  if (bedbug > ant * 3 && bedbug > 2) {
    next.ecosystemHealth -= 0.1;
  }
  // healthy balance slowly recovers
  if (ant > 0 && next.grass > 20 && next.grass < 700 && next.oxygen > 10) {
    next.ecosystemHealth += 0.04;
  }
  // bare ground hurts health
  if (next.grass < 5) {
    next.ecosystemHealth -= 0.15;
  }

  // ── floor at zero ──
  if (ant < 0.5) next.animals.ant = 0;
  if (bedbug < 0.5) next.animals.bedbug = 0;

  // ── clamp ──
  next.animals.ant = clamp(next.animals.ant, 0, 9999);
  next.animals.bedbug = clamp(next.animals.bedbug, 0, 9999);
  next.grass = clamp(next.grass, RESOURCE_LIMITS.grass.min, RESOURCE_LIMITS.grass.max);
  next.water = clamp(next.water, RESOURCE_LIMITS.water.min, RESOURCE_LIMITS.water.max);
  next.food = clamp(next.food, RESOURCE_LIMITS.food.min, RESOURCE_LIMITS.food.max);
  next.oxygen = clamp(next.oxygen, RESOURCE_LIMITS.oxygen.min, RESOURCE_LIMITS.oxygen.max);
  next.carbonDioxide = clamp(
    next.carbonDioxide,
    RESOURCE_LIMITS.carbonDioxide.min,
    RESOURCE_LIMITS.carbonDioxide.max,
  );
  next.ecosystemHealth = clamp(
    next.ecosystemHealth,
    RESOURCE_LIMITS.ecosystemHealth.min,
    RESOURCE_LIMITS.ecosystemHealth.max,
  );

  next.totalTicks += 1;
  next.lastTickAt = Date.now();

  return next;
}
