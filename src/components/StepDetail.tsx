import type { ProcedureDef } from "../types";

interface StepDetailProps {
  procedure: ProcedureDef;
  stepIndex: number;
  playing: boolean;
  onBack: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
}

export function StepDetail({ procedure, stepIndex, playing, onBack, onNext, onTogglePlay }: StepDetailProps) {
  const step = procedure.steps[stepIndex];
  const isLast = stepIndex === procedure.steps.length - 1;

  return (
    <div className="step-detail">
      <div className="step-detail-head">
        <span className="step-pill">
          <span className="step-pill-diamond" />
          STEP {step.id}
        </span>
        <span className="manual-ref">User Manual {procedure.manualRef}</span>
      </div>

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
