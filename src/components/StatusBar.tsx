interface StatusBarProps {
  openSet: Set<string>;
  xray: number;
  exploded: boolean;
  onXrayChange: (value: number) => void;
  onToggleExploded: () => void;
  onCloseAll: () => void;
}

const DRUM_CHIPS: Array<{ id: string; label: string }> = [
  { id: "imageDrumK", label: "K" },
  { id: "imageDrumY", label: "Y" },
  { id: "imageDrumM", label: "M" },
  { id: "imageDrumC", label: "C" },
];

export function StatusBar({ openSet, xray, exploded, onXrayChange, onToggleExploded, onCloseAll }: StatusBarProps) {
  return (
    <div className="status-bar">
      <div className="chips-row">
        {DRUM_CHIPS.map((c) => {
          const installed = !openSet.has(c.id);
          return (
            <span key={c.id} className={installed ? "chip ok" : "chip warn"}>
              <span className="chip-dot" />
              {c.label} {installed ? "Installed" : "Removed"}
            </span>
          );
        })}
        <span className={openSet.has("beltUnit") ? "chip warn" : "chip ok"}>
          <span className="chip-dot" />
          Belt {openSet.has("beltUnit") ? "Unlocked" : "Locked"}
        </span>
      </div>

      <div className="view-controls">
        <label className="xray-control">
          X-RAY
          <input
            type="range"
            min={0}
            max={100}
            value={xray}
            onChange={(e) => onXrayChange(Number(e.target.value))}
          />
        </label>
        <button className={exploded ? "exploded-btn on" : "exploded-btn"} onClick={onToggleExploded}>
          EXPLODED VIEW
        </button>
        <button className="exploded-btn" onClick={onCloseAll}>
          CLOSE ALL PARTS
        </button>
      </div>

      <div className="hint">
        Drag to orbit &middot; scroll to zoom &middot; &larr;&rarr; to step &middot; click any part to open/close it and see its manual entry
      </div>
    </div>
  );
}
