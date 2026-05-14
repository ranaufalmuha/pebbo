export interface GameState {
  animals: {
    ant: number;
    bedbug: number;
  };
  grass: number;
  water: number;
  food: number;
  oxygen: number;
  carbonDioxide: number;
  ecosystemHealth: number;
  overgrown: boolean;
  lastTickAt: number;
  totalTicks: number;
  lowPowerMode: boolean;
  musicEnabled: boolean;
}
