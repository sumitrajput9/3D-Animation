import { useCallback, useEffect, useMemo, useState } from "react";
import { FEED_FADE, FEED_HOLD, FEED_TRAVEL, Scene } from "./components/Scene";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { TopBar } from "./components/TopBar";
import { Sidebar, type LeftTab } from "./components/Sidebar";
import { StepDetail } from "./components/StepDetail";
import { StatusBar } from "./components/StatusBar";
import { PARTS, PROCEDURES } from "./data/procedure";
import type { PaperType } from "./types";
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
  // Both floating panels are a fixed ~260-320px wide, meant to sit beside the 3D view
  // on a real desktop window — on a narrow/phone-width viewport that's most or all of
  // the screen, hiding the printer completely with no way to see it. Starting both
  // collapsed there instead shows the printer first; the edge tabs still open either
  // panel on demand as an overlay.
  const isNarrow = () => typeof window !== "undefined" && window.innerWidth < 760;
  const [leftCollapsed, setLeftCollapsed] = useState(isNarrow);
  const [rightCollapsed, setRightCollapsed] = useState(isNarrow);
  /** Visual-only "test print" demo — paper size is cosmetic (not read from any real
   * tray config), printTrigger is just a counter bumped on each click so the feed
   * animation re-triggers even if the paper type hasn't changed. */
  const [paperType, setPaperType] = useState<PaperType>("letter");
  const [printTrigger, setPrintTrigger] = useState(0);
  /** Mirrors the print-sheet animation's own feeding/holding/fading phases (Scene.tsx)
   * so the right-side panel can say where that print actually is — "where does it show
   * after printing" was a fair question: nothing was visible outside the 3D view. */
  const [printStatus, setPrintStatus] = useState<"feeding" | "done" | null>(null);
  /** Step narration — the reference site has a speaker/pause icon pair right in its
   * step header reading the current instruction aloud; confirmed from its own page
   * text ("⏸ 🔊" next to "Step 0"), not guessed. Uses the browser's built-in speech
   * synthesis, no audio files needed. */
  const [muted, setMuted] = useState(false);
  /** Parts the user has forced open/closed themselves by clicking, as an explicit
   * override of the current step's own baseline — not just additive. A step's script
   * (e.g. "Remove the four image drums") can list the output tray as open for the
   * whole step, but clicking it directly must still be able to close it for a look,
   * not just add parts the step didn't already call for. `true` = forced open,
   * `false` = forced closed; a part with no entry just follows the step's baseline. */
  const [manualOverrides, setManualOverrides] = useState<Map<string, boolean>>(new Map());

  const procedure = PROCEDURES[procedureIndex];
  const totalSteps = procedure.steps.length;
  const step = procedure.steps[stepIndex];

  const goTo = useCallback(
    (index: number) => {
      setStepIndex(Math.max(0, Math.min(totalSteps - 1, index)));
      // Parts opened/closed by hand (free exploration) are specific to wherever the user was
      // in the procedure — stepping to a different step should fall back to that step's own
      // scripted openParts, not keep dragging along covers/trays forced open or closed on a
      // step the user has since moved away from.
      setManualOverrides(new Map());
    },
    [totalSteps]
  );

  const handleProcedureChange = useCallback((index: number) => {
    setProcedureIndex(index);
    setStepIndex(0);
    setSelectedPart(null);
    setManualOverrides(new Map());
    setPlaying(false);
  }, []);

  const handleSelectPart = useCallback(
    (id: string) => {
      setSelectedPart(id);
      const stepForPart = procedure.steps.findIndex((s) => s.activeParts[0] === id);
      if (stepForPart !== -1) {
        // Jumping to the step that calls this part out — let that step's own script
        // decide what's open/closed; don't also force a manual override on top of it.
        goTo(stepForPart);
        return;
      }
      // The cabinet itself doesn't move — every other part toggles open/closed right on
      // click, overriding whatever the current step's own baseline says, so trays, covers
      // etc. can be closed again for a look even on a step whose script wants them open.
      if (id !== "body") {
        setManualOverrides((prev) => {
          const next = new Map(prev);
          const baseOpen = step.openParts.includes(id);
          const currentOpen = next.has(id) ? next.get(id)! : baseOpen;
          next.set(id, !currentOpen);
          return next;
        });
      }
    },
    [goTo, procedure, step]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") goTo(stepIndex + 1);
      if (e.key === "ArrowLeft") goTo(stepIndex - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepIndex, goTo]);

  // Re-collapses both floating panels the moment the window is resized narrow — not
  // just at page load. A wide window loaded first, then dragged narrower without a
  // reload, used to leave both panels at their fixed 260-320px width with nowhere left
  // to go, running them off the right edge of the browser entirely (the panel's own
  // CSS width-clamp should have stopped that; this is the belt-and-braces JS fix so it
  // can't happen regardless of any CSS/caching quirk). Only acts exactly when the
  // narrow/wide boundary is actually crossed, so a manual toggle in between resizes
  // isn't fought on every pixel of further resizing within the same size class.
  useEffect(() => {
    let wasNarrow = isNarrow();
    function onResize() {
      const narrow = isNarrow();
      if (narrow === wasNarrow) return;
      wasNarrow = narrow;
      setLeftCollapsed(narrow);
      setRightCollapsed(narrow);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // X-ray auto-reveals in sync with step progress during "Play all" — matching the
  // reference site, which ramps X-ray up through its own autoplay instead of leaving
  // it wherever the slider last sat. Camera framing is untouched by this (CameraRig
  // never reads xray), so this never causes the "automatic zoom in" the camera-distance
  // fixes already addressed — it only fades the shell, nothing moves closer. Capped at
  // 55, not 100 — Part.tsx/ModelPiece switches the shell to full wireframe past 60,
  // which against the dark background reads as broken/missing geometry rather than a
  // reveal; that mode is for deliberate manual inspection, not an autoplay effect.
  useEffect(() => {
    if (!playing) return;
    const progress = totalSteps > 1 ? stepIndex / (totalSteps - 1) : 0;
    setXray(Math.round(progress * 55));
  }, [playing, stepIndex, totalSteps]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    // "Play all" advances every 3.2s, which usually isn't enough time for a full
    // instruction sentence to finish — every step was cancelling the last one
    // mid-word and starting over, sounding like constant overlapping chatter.
    // Narration only reads anything during manual step navigation, where the user
    // controls the pace and can actually hear a sentence through.
    if (muted || playing) return;
    const utterance = new SpeechSynthesisUtterance(step.instruction);
    window.speechSynthesis.speak(utterance);
    return () => window.speechSynthesis.cancel();
  }, [step, muted, playing]);

  useEffect(() => {
    if (printTrigger === 0) return; // skip on initial mount, nothing was actually printed
    setPrintStatus("feeding");
    const toDone = setTimeout(() => setPrintStatus("done"), FEED_TRAVEL * 1000);
    const toHide = setTimeout(() => setPrintStatus(null), (FEED_TRAVEL + FEED_HOLD + FEED_FADE) * 1000);
    return () => {
      clearTimeout(toDone);
      clearTimeout(toHide);
    };
  }, [printTrigger]);

  const openSet = useMemo(() => {
    if (exploded) return new Set(PARTS.map((p) => p.id));
    const set = new Set(step.openParts);
    manualOverrides.forEach((forcedOpen, id) => {
      if (forcedOpen) set.add(id);
      else set.delete(id);
    });
    return set;
  }, [exploded, step, manualOverrides]);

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
          collapsed={leftCollapsed}
        />
        <button
          className={leftCollapsed ? "panel-toggle left collapsed" : "panel-toggle left"}
          onClick={() => setLeftCollapsed((v) => !v)}
          aria-label={leftCollapsed ? "Show steps panel" : "Hide steps panel"}
        >
          {leftCollapsed ? "›" : "‹"}
        </button>

        <div className="viewport">
          <ErrorBoundary>
            <Scene
              step={step}
              hoveredPart={hoveredPart}
              selectedPart={selectedPart}
              xray={xray}
              openSet={openSet}
              exploded={exploded}
              playing={playing}
              paperType={paperType}
              printTrigger={printTrigger}
              onHover={setHoveredPart}
              onSelect={handleSelectPart}
            />
          </ErrorBoundary>
          <StatusBar
            openSet={openSet}
            xray={xray}
            exploded={exploded}
            paperType={paperType}
            onPaperTypeChange={setPaperType}
            onPrint={() => setPrintTrigger((t) => t + 1)}
            onXrayChange={setXray}
            onToggleExploded={() => setExploded((v) => !v)}
            onCloseAll={() =>
              setManualOverrides((prev) => {
                // Force every currently-open part closed, not just whatever was opened
                // by hand — the step's own baseline-open parts (e.g. the current step's
                // scripted openParts) need to actually close too, not just reset to that
                // same baseline.
                const next = new Map(prev);
                openSet.forEach((id) => {
                  if (id !== "body") next.set(id, false);
                });
                return next;
              })
            }
          />
        </div>

        <StepDetail
          procedure={procedure}
          stepIndex={stepIndex}
          playing={playing}
          onBack={() => goTo(stepIndex - 1)}
          onNext={() => goTo(stepIndex + 1)}
          onTogglePlay={() => setPlaying((p) => !p)}
          collapsed={rightCollapsed}
          printStatus={printStatus}
          paperType={paperType}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
        />
        <button
          className={rightCollapsed ? "panel-toggle right collapsed" : "panel-toggle right"}
          onClick={() => setRightCollapsed((v) => !v)}
          aria-label={rightCollapsed ? "Show instructions panel" : "Hide instructions panel"}
        >
          {rightCollapsed ? "‹" : "›"}
        </button>
      </div>
    </div>
  );
}
