import { PROCEDURES } from "../data/procedure";

interface TopBarProps {
  procedureIndex: number;
  onProcedureChange: (index: number) => void;
}

export function TopBar({ procedureIndex, onProcedureChange }: TopBarProps) {
  const procedure = PROCEDURES[procedureIndex];

  return (
    <div className="top-bar">
      <div className="brand-block">
        <span className="brand-dot" />
        <span className="brand-name">NORITSU&nbsp;|&nbsp;931-BL</span>
        <span className="brand-subtitle">Interactive Service Procedure</span>
      </div>

      <div className="breadcrumb-row">
        <span className="wrench">&#128295;</span>
        <span>{procedure.breadcrumb}</span>
        <span className="sep">&rsaquo;</span>
        <select
          className="procedure-select"
          value={procedureIndex}
          onChange={(e) => onProcedureChange(Number(e.target.value))}
        >
          {PROCEDURES.map((p, i) => (
            <option key={p.id} value={i}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      <div className="top-icons">
        <button title="Home">&#8962;</button>
        <button title="Help">&#63;</button>
        <button title="Download">&#8681;</button>
        <button title="Print">&#9113;</button>
      </div>
    </div>
  );
}
