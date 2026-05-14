import { useGameStore } from "../store/useGameStore";

export function StatsPanel() {
  const animals = useGameStore((s) => s.animals);
  const grass = useGameStore((s) => s.grass);
  const water = useGameStore((s) => s.water);
  const food = useGameStore((s) => s.food);
  const oxygen = useGameStore((s) => s.oxygen);
  const carbonDioxide = useGameStore((s) => s.carbonDioxide);
  const ecosystemHealth = useGameStore((s) => s.ecosystemHealth);
  const overgrown = useGameStore((s) => s.overgrown);

  const healthColor =
    ecosystemHealth >= 70 ? "#4ade80" : ecosystemHealth >= 40 ? "#facc15" : "#f87171";

  return (
    <div className="stats-overlay">
      <div className="stats-grid">
        <span className="stat-item">🐜 {Math.floor(animals.ant)}</span>
        <span className="stat-item">🪲 {Math.floor(animals.bedbug)}</span>
        <span className="stat-item">🌿 {Math.floor(grass)}</span>
        <span className="stat-item">💧 {Math.floor(water)}%</span>
        <span className="stat-item">🍎 {Math.floor(food)}</span>
        <span className="stat-item">O₂ {Math.floor(oxygen)}%</span>
        <span className="stat-item">CO₂ {Math.floor(carbonDioxide)}%</span>
        <span className="stat-item" style={{ color: healthColor }}>
          ❤️ {ecosystemHealth.toFixed(1)}%
        </span>
      </div>
      {overgrown && <div className="warning-tag">Overgrown!</div>}
    </div>
  );
}
