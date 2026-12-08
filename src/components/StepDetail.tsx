import type { PaperType, ProcedureDef } from "../types";

interface StepDetailProps {
  procedure: ProcedureDef;
  stepIndex: number;
  playing: boolean;
  onBack: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  collapsed: boolean;
  printStatus: "feeding" | "done" | null;
  paperType: PaperType;
  muted: boolean;
  onToggleMute: () => void;
}

const PAPER_LABELS: Record<PaperType, string> = {
  letter: "Letter",
  a4: "A4",
  photo: "Photo 4x6",
  legal: "Legal",
};

export function StepDetail({
  procedure,
  stepIndex,
  playing,
  onBack,
  onNext,
  onTogglePlay,
  collapsed,
  printStatus,
  paperType,
  muted,
  onToggleMute,
}: StepDetailProps) {
  const step = procedure.steps[stepIndex];
  const isLast = stepIndex === procedure.steps.length - 1;

  return (
    <div className={collapsed ? "step-detail collapsed" : "step-detail"}>
      <div className="step-detail-head">
        <span className="step-pill">
          <span className="step-pill-diamond" />
          STEP {step.id}
        </span>
        <span className="step-detail-head-right">
          <span className="manual-ref">User Manual {procedure.manualRef}</span>
          <button
            className="mute-btn"
            onClick={onToggleMute}
            aria-label={muted ? "Unmute step narration" : "Mute step narration"}
            title={muted ? "Unmute narration" : "Mute narration"}
          >
            {muted ? <>&#128263;</> : <>&#128266;</>}
          </button>
        </span>
      </div>

      {printStatus && (
        <div className={printStatus === "feeding" ? "print-status feeding" : "print-status done"}>
          {printStatus === "feeding" ? (
            <>&#128424;&nbsp; Test print ({PAPER_LABELS[paperType]}) feeding through the machine&hellip;</>
          ) : (
            <>&#10003;&nbsp; Test print ({PAPER_LABELS[paperType]}) complete &mdash; check the output tray</>
          )}
        </div>
      )}

      <h2 className="step-detail-title">{step.title}</h2>
      <p className="step-detail-instruction">{step.instruction}</p>

      <div className="illustration-box">
        <div className="illustration-label">{step.instruction}</div>
        {step.caution && (
          <div className="illustration-caution">
            <span className="warn-icon">&#9888;</span> CAUTION
            <span className="burn-icon">&#9888;</span>
          </div>
        )}
        {step.manualImage ? (
          <img className="illustration-img" src={step.manualImage} alt={step.title} />
        ) : (
          <div className="illustration-art" aria-hidden>
            <div className="illustration-body" />
            <div className="illustration-arrow" />
          </div>
        )}
      </div>

      {step.tip && <div className="tip-box">{step.tip}</div>}

      {step.caution && (
        <div className="caution-box">
          <div className="caution-title">CAUTION</div>
          <div>{step.caution}</div>
        </div>
      )}

      <div className="step-detail-actions">
        <button onClick={onBack} disabled={stepIndex === 0}>
          &#9664; Back
        </button>
        <button className="next" onClick={onNext} disabled={isLast}>
          Next step &#9654;
        </button>
        <button onClick={onTogglePlay}>{playing ? "⏸ Pause" : "▶ Play all"}</button>
      </div>
    </div>
  );
}
