import { useEffect, useRef } from "react";
import { PixiTerrarium } from "../renderer/PixiTerrarium";
import { StatsPanel } from "./StatsPanel";
import { ShopPanel } from "./ShopPanel";
import { SettingsPanel } from "./SettingsPanel";
import { ControlsHelp } from "./ControlsHelp";
import { useGameStore } from "../store/useGameStore";
import { TICK_INTERVAL_MS, AUTOSAVE_INTERVAL_MS } from "../game/constants";

export function GameLayout() {
  const tick = useGameStore((s) => s.tick);
  const saveGameState = useGameStore((s) => s.saveGameState);
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const saveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    tickIntervalRef.current = setInterval(tick, TICK_INTERVAL_MS);
    saveIntervalRef.current = setInterval(saveGameState, AUTOSAVE_INTERVAL_MS);
    return () => {
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
    };
  }, [tick, saveGameState]);

  return (
    <div className="game-container">
      <PixiTerrarium />
      <div className="ui-overlay">
        <div className="ui-top-left">
          <SettingsPanel />
        </div>
        <div className="ui-top-right">
          <StatsPanel />
        </div>
        <div className="ui-bottom-left">
          <ControlsHelp />
        </div>
        <div className="ui-bottom">
          <ShopPanel />
        </div>
      </div>
    </div>
  );
}
