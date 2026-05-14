import { useGameStore } from "../store/useGameStore";

export function Header() {
  const shards = useGameStore((s) => s.shards);

  return (
    <div className="header">
      <h1 className="header-title">Pebbo</h1>
      <div className="header-shards">
        <span className="shard-icon">&#9670;</span>
        <span className="shard-count">{shards.toLocaleString()}</span>
        <span className="shard-label">Peridot Shards</span>
      </div>
    </div>
  );
}
