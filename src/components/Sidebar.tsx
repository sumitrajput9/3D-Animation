import { PART_LIST } from "../data/procedure";
import type { ProcedureDef } from "../types";

export type LeftTab = "steps" | "parts";

interface SidebarProps {
  tab: LeftTab;
  onTabChange: (tab: LeftTab) => void;
  procedure: ProcedureDef;
  stepIndex: number;
  onStepSelect: (index: number) => void;
  activePartId: string | null;
  selectedPartId: string | null;
  onPartSelect: (partId: string) => void;
  onPartHover: (partId: string | null) => void;
}

export function Sidebar({
  tab,
  onTabChange,
  procedure,
  stepIndex,
  onStepSelect,
  activePartId,
  selectedPartId,
  onPartSelect,
  onPartHover,
}: SidebarProps) {
  return (
    <div className="sidebar">
      <div className="tabs">
        <button className={tab === "steps" ? "tab active" : "tab"} onClick={() => onTabChange("steps")}>
          Steps
        </button>
        <button className={tab === "parts" ? "tab active" : "tab"} onClick={() => onTabChange("parts")}>
          Parts
        </button>
      </div>

      <div className="sidebar-list">
        {tab === "steps"
          ? procedure.steps.map((s, i) => (
              <button
                key={s.id}
                className={i === stepIndex ? "list-row active" : "list-row"}
                onClick={() => onStepSelect(i)}
              >
                <span className="badge">{s.id}</span>
                <div className="list-row-text">
                  <div className="list-row-title">{s.title}</div>
                  <div className="list-row-desc">{s.instruction}</div>
                </div>
              </button>
            ))
          : PART_LIST.map((p, i) => {
              const isActive = p.partId === activePartId || p.partId === selectedPartId;
              return (
                <button
                  key={`${p.partId}-${i}`}
                  className={isActive ? "list-row active" : "list-row"}
                  onClick={() => onPartSelect(p.partId)}
                  onMouseEnter={() => onPartHover(p.partId)}
                  onMouseLeave={() => onPartHover(null)}
                >
                  {p.componentNo != null && <span className="badge">{p.componentNo}</span>}
                  <div className="list-row-text">
                    <div className="list-row-title">{p.label}</div>
                    <div className="list-row-desc">{p.description}</div>
                  </div>
                </button>
              );
            })}
      </div>
    </div>
  );
}
