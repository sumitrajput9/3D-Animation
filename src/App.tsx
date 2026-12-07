import { useCallback, useEffect, useMemo, useState } from "react";
import { Scene } from "./components/Scene";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { TopBar } from "./components/TopBar";
import { Sidebar, type LeftTab } from "./components/Sidebar";
import { StepDetail } from "./components/StepDetail";
import { StatusBar } from "./components/StatusBar";
import { PARTS, PROCEDURES } from "./data/procedure";
import "./App.css";

export default function App() {
  const [procedureIndex, setProcedureIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [leftTab, setLeftTab] = useState<LeftTab>("steps");
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [xray, setXray] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Parts the user opened/removed themselves by clicking, independent of the
   * guided step script — lets trays, the cabinet's other panels, etc. be opened
   * freely, not just the parts the current maintenance procedure calls out. */
  const [manualOpen, setManualOpen] = useState<Set<string>>(new Set());

  const procedure = PROCEDURES[procedureIndex];
  const totalSteps = procedure.steps.length;

  const goTo = useCallback(
    (index: number) => {
      setStepIndex(Math.max(0, Math.min(totalSteps - 1, index)));
    },
    [totalSteps]
  );

  const handleProcedureChange = useCallback((index: number) => {
    setProcedureIndex(index);
    setStepIndex(0);
    setSelectedPart(null);
    setManualOpen(new Set());
    setPlaying(false);
  }, []);

  const handleSelectPart = useCallback(
    (id: string) => {
      setSelectedPart(id);
      const stepForPart = procedure.steps.findIndex((s) => s.activeParts[0] === id);
      if (stepForPart !== -1) goTo(stepForPart);
      // The cabinet itself doesn't move — every other part toggles open/closed
      // right on click, so trays, covers etc. can be explored freely, not just
      // the ones the current guided step happens to call out.
      if (id !== "body") {
        setManualOpen((prev) => {
          const next = new Set(prev);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
      }
    },
    [goTo, procedure]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") goTo(stepIndex + 1);
      if (e.key === "ArrowLeft") goTo(stepIndex - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepIndex, goTo]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setStepIndex((i) => {
        if (i >= totalSteps - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 3200);
    return () => clearInterval(id);
  }, [playing, totalSteps]);

  const step = procedure.steps[stepIndex];

  const openSet = useMemo(() => {
    if (exploded) return new Set(PARTS.map((p) => p.id));
    const set = new Set(step.openParts);
    manualOpen.forEach((id) => set.add(id));
    return set;
  }, [exploded, step, manualOpen]);

  const activePartId = step.activeParts[0] ?? null;

  return (
    <div className="app">
      <TopBar procedureIndex={procedureIndex} onProcedureChange={handleProcedureChange} />

      <div className="app-body">
        <Sidebar
          tab={leftTab}
          onTabChange={setLeftTab}
          procedure={procedure}
          stepIndex={stepIndex}
          onStepSelect={goTo}
          activePartId={activePartId}
          selectedPartId={selectedPart}
          onPartSelect={handleSelectPart}
          onPartHover={setHoveredPart}
        />

        <div className="viewport">
          <ErrorBoundary>
            <Scene
              step={step}
              hoveredPart={hoveredPart}
              selectedPart={selectedPart}
              xray={xray}
              openSet={openSet}
              onHover={setHoveredPart}
              onSelect={handleSelectPart}
              onCloseInfo={() => setSelectedPart(null)}
            />
          </ErrorBoundary>
          <StatusBar
            openSet={openSet}
            xray={xray}
            exploded={exploded}
            onXrayChange={setXray}
            onToggleExploded={() => setExploded((v) => !v)}
            onCloseAll={() => setManualOpen(new Set())}
          />
        </div>

        <StepDetail
          procedure={procedure}
          stepIndex={stepIndex}
          playing={playing}
          onBack={() => goTo(stepIndex - 1)}
          onNext={() => goTo(stepIndex + 1)}
          onTogglePlay={() => setPlaying((p) => !p)}
        />
      </div>
    </div>
  );
}
