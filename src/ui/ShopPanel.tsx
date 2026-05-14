import { useGameStore } from "../store/useGameStore";

export function ShopPanel() {
  const addAnt = useGameStore((s) => s.addAnt);
  const addBedbug = useGameStore((s) => s.addBedbug);
  const addGrass = useGameStore((s) => s.addGrass);
  const addWater = useGameStore((s) => s.addWater);
  const trimGrass = useGameStore((s) => s.trimGrass);
  const manualTick = useGameStore((s) => s.manualTick);
  const resetGame = useGameStore((s) => s.resetGame);

  return (
    <div className="hotbar">
      <div className="hotbar-slots">
        <button className="hotbar-slot" onClick={addAnt} title="Add Ant">
          <span className="slot-icon">🐜</span>
        </button>
        <button className="hotbar-slot" onClick={addBedbug} title="Add Bedbug">
          <span className="slot-icon">🪲</span>
        </button>
        <button className="hotbar-slot" onClick={addGrass} title="Add Grass +5">
          <span className="slot-icon">🌿</span>
        </button>
        <button className="hotbar-slot" onClick={addWater} title="Add Water +10">
          <span className="slot-icon">💧</span>
        </button>
        <button className="hotbar-slot" onClick={trimGrass} title="Trim Grass -10">
          <span className="slot-icon">✂️</span>
        </button>
        <button className="hotbar-slot" onClick={manualTick} title="Tick">
          <span className="slot-icon">⏭</span>
        </button>
        <button className="hotbar-slot" onClick={resetGame} title="Reset">
          <span className="slot-icon">🔄</span>
        </button>
      </div>
    </div>
  );
}
