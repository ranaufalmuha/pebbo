import { useEffect, useRef, useCallback } from "react";
import { GameCanvas } from "./GameCanvas";
import { Header } from "./Header";
import { UpgradePanel } from "./UpgradePanel";
import { CosmeticPanel } from "./CosmeticPanel";
import { useGameStore } from "../store/useGameStore";
import type { PebboGame } from "../game/PebboGame";
import type { StoreReader } from "../game/PebboGame";
import { AUTOSAVE_INTERVAL_MS } from "../game/config/balance";

export function GameLayout() {
  const gameRef = useRef<PebboGame | null>(null);
  const initializedRef = useRef(false);
  const gameReadyRef = useRef(false);

  const readStore = useCallback((): StoreReader => {
    const s = useGameStore.getState();
    return {
      upgrades: {
        helperSpeed: s.upgrades.helperSpeed,
        punchAccuracy: s.upgrades.punchAccuracy,
        pebbleValue: s.upgrades.pebbleValue,
        punchRhythm: s.upgrades.punchRhythm,
      },
    };
  }, []);

  const handleShardGain = useCallback((amount: number) => {
    useGameStore.getState().addShards(amount);
  }, []);

  const spawnEntities = useCallback(() => {
    const game = gameRef.current;
    if (!game || !gameReadyRef.current) return;

    const state = useGameStore.getState();
    
    const targetPebbles = Math.max(1, state.pebbleCount);
    const targetHelpers = Math.max(1, state.helperCount);
    
    while (game.helpers.length < targetHelpers) {
      game.spawnHelper(state.selectedCosmetic);
    }
    while (game.pebbles.length < targetPebbles) {
      game.spawnPebble();
    }
    
    initializedRef.current = true;
  }, []);

  const handleGameReady = useCallback(() => {
    gameReadyRef.current = true;
    spawnEntities();
  }, [spawnEntities]);

  useEffect(() => {
    const interval = setInterval(() => {
      useGameStore.getState().saveGame();
    }, AUTOSAVE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const game = gameRef.current;
    if (!game) return;

    const unsub = useGameStore.subscribe((state, prev) => {
      if (!initializedRef.current) return;
      
      if (state.selectedCosmetic !== prev.selectedCosmetic) {
        game.setHelperCosmetic(state.selectedCosmetic);
      }
      if (state.helperCount > prev.helperCount) {
        for (let i = prev.helperCount; i < state.helperCount; i++) {
          game.spawnHelper(state.selectedCosmetic);
        }
      }
      if (state.pebbleCount > prev.pebbleCount) {
        for (let i = prev.pebbleCount; i < state.pebbleCount; i++) {
          game.spawnPebble();
        }
      }
    });

    return () => unsub();
  }, []);

  return (
    <div className="game-container">
      <GameCanvas onShardGain={handleShardGain} readStore={readStore} gameRef={gameRef} onGameReady={handleGameReady} />
      <div className="ui-overlay">
        <Header />
        <UpgradePanel />
        <CosmeticPanel />
      </div>
    </div>
  );
}
