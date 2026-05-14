import { useEffect } from "react";
import { GameLayout } from "./components/GameLayout";
import { useGameStore } from "./store/useGameStore";

export function App() {
  const loadGame = useGameStore((s) => s.loadGame);

  useEffect(() => {
    loadGame();
  }, []);

  return <GameLayout />;
}
