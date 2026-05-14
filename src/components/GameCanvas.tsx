import { useEffect, useRef } from "react";
import { PebboGame, type StoreReader } from "../game/PebboGame";

interface GameCanvasProps {
  onShardGain: (amount: number) => void;
  readStore: () => StoreReader;
  gameRef: { current: PebboGame | null };
  onGameReady: () => void;
}

export function GameCanvas({ onShardGain, readStore, gameRef, onGameReady }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let destroyed = false;

    const game = new PebboGame(canvas, onShardGain, readStore);
    gameRef.current = game;

    game.init().then(() => {
      if (!destroyed) {
        onGameReady();
      }
    }).catch((err) => {
      if (!destroyed) {
        console.error("Failed to init PebboGame:", err);
      }
    });

    return () => {
      destroyed = true;
      game.destroy();
      gameRef.current = null;
    };
  }, []);

  return <canvas ref={canvasRef} className="game-canvas" />;
}
