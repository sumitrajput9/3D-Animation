import type { PaperType } from "../types";

interface StatusBarProps {
  openSet: Set<string>;
  xray: number;
  exploded: boolean;
  paperType: PaperType;
  onXrayChange: (value: number) => void;
  onToggleExploded: () => void;
  onCloseAll: () => void;
  onPaperTypeChange: (value: PaperType) => void;
  onPrint: () => void;
}

const PAPER_LABELS: Record<PaperType, string> = {
  letter: "Letter",
  a4: "A4",
  photo: "Photo 4x6",
  legal: "Legal",
};

const DRUM_CHIPS: Array<{ id: string; label: string }> = [
  { id: "imageDrumK", label: "K" },
  { id: "imageDrumY", label: "Y" },
  { id: "imageDrumM", label: "M" },
  { id: "imageDrumC", label: "C" },
];

export function StatusBar({
  openSet,
  xray,
  exploded,
  paperType,
  onXrayChange,
  onToggleExploded,
  onCloseAll,
  onPaperTypeChange,
  onPrint,
}: StatusBarProps) {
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
          {openSet.has("beltUnit") ? null : <span aria-hidden>&#128275;&nbsp;</span>}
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
          &#128065;&nbsp; {exploded ? "ASSEMBLED VIEW" : "EXPLODED VIEW"} &#8250;
        </button>
        <button className="exploded-btn" onClick={onCloseAll}>
          &#10005;&nbsp; CLOSE ALL PARTS
        </button>
        <label className="paper-control">
          PAPER
          <select value={paperType} onChange={(e) => onPaperTypeChange(e.target.value as PaperType)}>
            {Object.entries(PAPER_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button className="exploded-btn" onClick={onPrint}>
          &#128424;&nbsp; TEST PRINT
        </button>
      </div>

      <div className="hint">
        Drag to orbit &middot; scroll to zoom &middot; &larr;&rarr; to step &middot; click any part to open/close it and see its manual entry
      </div>
    </div>
  );
}
