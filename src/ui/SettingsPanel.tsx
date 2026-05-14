import { useGameStore } from "../store/useGameStore";

export function SettingsPanel() {
  const lowPowerMode = useGameStore((s) => s.lowPowerMode);
  const toggleLowPowerMode = useGameStore((s) => s.toggleLowPowerMode);

  return (
    <div className="settings-overlay">
      <button
        className="settings-btn"
        onClick={toggleLowPowerMode}
        title={lowPowerMode ? "Disable Low Power" : "Enable Low Power"}
      >
        {lowPowerMode ? "⚡" : "🔋"}
      </button>
    </div>
  );
}
