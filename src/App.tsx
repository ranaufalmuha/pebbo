import { useEffect } from "react";
import { GameLayout } from "./ui/GameLayout";
import { useGameStore } from "./store/useGameStore";

export function App() {
  const loadGameState = useGameStore((s) => s.loadGameState);

  useEffect(() => {
    loadGameState();
  }, [loadGameState]);

  return <GameLayout />;
}
