import { useGameStore } from "../store/useGameStore";
import { COSMETICS } from "../game/config/balance";

export function CosmeticPanel() {
  const selectedCosmetic = useGameStore((s) => s.selectedCosmetic);
  const setCosmetic = useGameStore((s) => s.setCosmetic);

  return (
    <div className="cosmetic-panel">
      <h2 className="panel-title">Helper Style</h2>
      <div className="cosmetic-list">
        {COSMETICS.map((c) => {
          const isSelected = selectedCosmetic === c.id;
          return (
            <button
              key={c.id}
              className={`cosmetic-btn ${isSelected ? "cosmetic-btn--selected" : ""}`}
              onClick={() => setCosmetic(c.id)}
            >
              <span
                className="cosmetic-swatch"
                style={{ background: `#${c.bodyColor.toString(16).padStart(6, "0")}` }}
              />
              <span className="cosmetic-name">{c.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
