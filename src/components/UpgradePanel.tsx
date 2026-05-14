import { useGameStore } from "../store/useGameStore";
import { UPGRADES } from "../game/config/balance";

export function UpgradePanel() {
  const shards = useGameStore((s) => s.shards);
  const upgrades = useGameStore((s) => s.upgrades);
  const helperCount = useGameStore((s) => s.helperCount);
  const pebbleCount = useGameStore((s) => s.pebbleCount);
  const buyUpgrade = useGameStore((s) => s.buyUpgrade);
  const getUpgradeCost = useGameStore((s) => s.getUpgradeCost);
  const addHelper = useGameStore((s) => s.addHelper);
  const getHelperCost = useGameStore((s) => s.getHelperCost);
  const addPebble = useGameStore((s) => s.addPebble);
  const getPebbleCost = useGameStore((s) => s.getPebbleCost);

  const upgradeEntries = Object.values(UPGRADES);

  return (
    <div className="upgrade-panel">
      <h2 className="panel-title">Upgrades</h2>
      <div className="upgrade-list">
        {upgradeEntries.map((upg) => {
          const level = upgrades[upg.key];
          const cost = getUpgradeCost(upg.key);
          const canAfford = shards >= cost;
          return (
            <button
              key={upg.key}
              className={`upgrade-btn ${canAfford ? "" : "upgrade-btn--locked"}`}
              disabled={!canAfford}
              onClick={() => buyUpgrade(upg.key)}
            >
              <span className="upgrade-name">{upg.name}</span>
              <span className="upgrade-level">Lv.{level}</span>
              <span className="upgrade-cost">{cost.toLocaleString()} &#9670;</span>
            </button>
          );
        })}

        <button
          className={`upgrade-btn ${shards >= getHelperCost() ? "" : "upgrade-btn--locked"}`}
          disabled={shards < getHelperCost()}
          onClick={() => addHelper()}
        >
          <span className="upgrade-name">Add Helper</span>
          <span className="upgrade-level">{helperCount}</span>
          <span className="upgrade-cost">{getHelperCost().toLocaleString()} &#9670;</span>
        </button>

        <button
          className={`upgrade-btn ${shards >= getPebbleCost() ? "" : "upgrade-btn--locked"}`}
          disabled={shards < getPebbleCost()}
          onClick={() => addPebble()}
        >
          <span className="upgrade-name">Add Pebble</span>
          <span className="upgrade-level">{pebbleCount}</span>
          <span className="upgrade-cost">{getPebbleCost().toLocaleString()} &#9670;</span>
        </button>
      </div>
    </div>
  );
}
