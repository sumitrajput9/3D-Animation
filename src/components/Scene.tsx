import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { GizmoHelper, GizmoViewport, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { Part } from "./Part";
import { EXPLODED_CAMERA, OVERVIEW, PARTS } from "../data/procedure";
import type { PaperType, StepDef } from "../types";

/**
 * Exact colour stops lifted from the reference site's own compiled bundle
 * (its scene background + floor-disc alpha maps) rather than guessed — see
 * the `createRadialGradient`/`createLinearGradient` calls in its index.js.
 */
function radialAlphaTexture(stops: Array<[number, string]>) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(128, 128, 4, 128, 128, 127);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/** Flat slate-grey behind the printer, per the exact hex given. Back to a canvas
 * texture (not a plain THREE.Color) — a raw Color assigned to scene.background runs
 * through the renderer's tone-mapping differently than a texture does and rendered
 * visibly darker than the actual hex on screen; the texture path is what the earlier
 * gradient version used and it rendered at the expected brightness. */
function GradientBackground() {
  const { scene } = useThree();
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#464951";
    ctx.fillRect(0, 0, 16, 16);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    scene.background = texture;
    return () => {
      scene.background = null;
      texture.dispose();
    };
  }, [scene]);
  return null;
}

/** Soft circular floor pool that fades to transparent at its edge, plus a
 * tighter dark contact-shadow disc right under the printer — replaces a flat
 * grid with the same soft-studio-floor look the reference site uses. */
function FloorDisc() {
  const outerAlpha = useMemo(
    () => radialAlphaTexture([[0, "#ffffff"], [0.4, "#e2e2e2"], [0.78, "#4c4c4c"], [1, "#000000"]]),
    []
  );
  const innerAlpha = useMemo(() => radialAlphaTexture([[0, "#ffffff"], [0.5, "#9a9a9a"], [1, "#000000"]]), []);

  return (
    <>
      {/* Outer disc colour set to EXACTLY match the background (#464951) and switched
          from a lit meshStandardMaterial to an unlit meshBasicMaterial — a lit material
          shades differently depending on view/light angle, which is why this kept
          reading as a visible dark circle/"shadow" from some angles (most obviously a
          top-down view) no matter how much the colour alone was lightened. Matching the
          background colour exactly, on a material that never shades, means the disc is
          now genuinely invisible against the background outside of where the inner
          contact-shadow disc darkens it. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.6, 96]} />
        <meshBasicMaterial color="#464951" transparent alphaMap={outerAlpha} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0015, 0]} renderOrder={-1}>
        <circleGeometry args={[0.28, 64]} />
        <meshBasicMaterial color="#2b2e34" transparent opacity={0.28} alphaMap={innerAlpha} depthWrite={false} />
      </mesh>
    </>
  );
}

// Visual-demo only — not tied to any real tray/media configuration. Width/depth in
// the same metres-scale as the printer model, roughly matching tray1's own footprint.
const PAPER_SIZES: Record<PaperType, [number, number]> = {
  letter: [0.17, 0.22],
  a4: [0.168, 0.238],
  photo: [0.1, 0.15],
  legal: [0.17, 0.28],
};

/** One reusable "sample print" face — a procedural stand-in photo (no real asset
 * needed) with a white photo-paper border, so the ejected sheet reads as an actual
 * printed photo rather than a blank rectangle. */
function sampleImageTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 512, 512);
  const pad = 22;
  const sky = ctx.createLinearGradient(0, pad, 0, 512 - pad);
  sky.addColorStop(0, "#6fa8dc");
  sky.addColorStop(0.55, "#bcd9ee");
  sky.addColorStop(0.56, "#7fb86a");
  sky.addColorStop(1, "#4f8a3c");
  ctx.fillStyle = sky;
  ctx.fillRect(pad, pad, 512 - pad * 2, 512 - pad * 2);
  ctx.fillStyle = "#fff6c7";
  ctx.beginPath();
  ctx.arc(380, 110, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath();
  ctx.ellipse(150, 150, 55, 22, 0, 0, Math.PI * 2);
  ctx.ellipse(210, 160, 40, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#355e22";
  ctx.beginPath();
  ctx.moveTo(60, 300);
  ctx.lineTo(120, 230);
  ctx.lineTo(190, 300);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(300, 300);
  ctx.lineTo(380, 210);
  ctx.lineTo(460, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(20,20,20,0.55)";
  ctx.font = "600 16px sans-serif";
  ctx.fillText("SAMPLE PRINT", pad + 10, 512 - pad - 14);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface PrintSheetProps {
  paperType: PaperType;
  /** Bumped on every "Print" click — a plain counter so clicking the same paper type
   * twice in a row still re-triggers the animation. */
  trigger: number;
}

// Exported so App.tsx can time the right-panel print-status banner off the exact same
// durations as the animation itself, instead of a second guessed timeout.
export const FEED_TRAVEL = 1.7;
export const FEED_HOLD = 1.3;
export const FEED_FADE = 0.5;
const FEED_TOTAL = FEED_TRAVEL + FEED_HOLD + FEED_FADE;

// Intake (sitting in Tray 1) -> mid-feed (inside the body) -> output (resting on the
// output tray) — see tray1/outputTray positions in data/procedure.ts. Not exact
// print-path geometry (the real feed path isn't modelled), just a believable arc from
// where paper loads to where it lands.
const FEED_P0 = new THREE.Vector3(-0.08, 0.01, 0.2);
const FEED_P1 = new THREE.Vector3(0.0, 0.2, 0.02);
const FEED_P2 = new THREE.Vector3(0.02, 0.34, 0.1);

/** Animates one sheet from the tray through the machine to the output tray, carrying
 * a sample printed image — the "select paper, press print, watch it come out"
 * visual-demo feature. Purely cosmetic: no real tray configuration is read or changed. */
function PrintSheet({ paperType, trigger }: PrintSheetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const elapsed = useRef(FEED_TOTAL); // start settled/hidden
  const texture = useMemo(() => sampleImageTexture(), []);
  const isFirstRun = useRef(true);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    elapsed.current = 0;
  }, [trigger]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    const mesh = meshRef.current;
    if (!group || !mesh) return;
    if (elapsed.current >= FEED_TOTAL) {
      if (group.visible) group.visible = false;
      return;
    }
    if (!group.visible) group.visible = true;
    elapsed.current = Math.min(FEED_TOTAL, elapsed.current + delta);
    const t = elapsed.current;
    const material = mesh.material as THREE.MeshStandardMaterial;

    if (t <= FEED_TRAVEL) {
      const u = t / FEED_TRAVEL;
      const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      if (eased < 0.5) {
        group.position.lerpVectors(FEED_P0, FEED_P1, eased * 2);
      } else {
        group.position.lerpVectors(FEED_P1, FEED_P2, (eased - 0.5) * 2);
      }
      // Lies flat in the tray, tilts up through the rollers mid-feed, settles flat again
      // resting on the output tray.
      group.rotation.x = -Math.PI / 2 + Math.sin(eased * Math.PI) * 0.55;
      material.opacity = 1;
    } else if (t <= FEED_TRAVEL + FEED_HOLD) {
      group.position.copy(FEED_P2);
      group.rotation.x = -Math.PI / 2;
      material.opacity = 1;
    } else {
      const fadeT = (t - FEED_TRAVEL - FEED_HOLD) / FEED_FADE;
      material.opacity = 1 - fadeT;
    }
    material.transparent = true;
    material.needsUpdate = true;
  });

  const [w, d] = PAPER_SIZES[paperType];

  return (
    <group ref={groupRef} position={FEED_P0} visible={false}>
      <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={texture} roughness={0.85} metalness={0} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

interface CameraRigProps {
  step: StepDef;
  exploded: boolean;
  playing: boolean;
}

const FLIGHT_DURATION = 0.9;

/**
 * Flies the camera + orbit target to the current step's framing whenever the step
 * changes, OR to a wide preset that fits every part at its exploded offset whenever
 * the exploded/assembled toggle flips — matching the reference site's own automatic
 * reframe on that toggle, which plain per-step framing never triggered on its own.
 * While "Play all" autoplay is running, the camera instead holds at one wide overview
 * the whole time — flying to each step's own (sometimes close-up) framing every few
 * seconds was disorienting to just watch, not useful; the per-step highlight + tooltip
 * already show what's happening without the camera needing to chase it.
 * Runs over a fixed duration, not forever: the old version re-lerped the camera
 * toward the target on every single frame with no end condition, which fought the
 * user's own OrbitControls input permanently. Manual input now always wins — grabbing
 * the controls cancels the flight immediately.
 */
function CameraRig({ step, exploded, playing }: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const fromPos = useRef(new THREE.Vector3());
  const fromTarget = useRef(new THREE.Vector3());
  const toPos = useRef(new THREE.Vector3(...step.cameraPos));
  const toTarget = useRef(new THREE.Vector3(...step.cameraTarget));
  const elapsed = useRef(FLIGHT_DURATION); // start settled, not mid-flight

  useEffect(() => {
    const { cameraPos, cameraTarget } = exploded ? EXPLODED_CAMERA : playing ? OVERVIEW : step;
    fromPos.current.copy(camera.position);
    fromTarget.current.copy(controlsRef.current?.target ?? toTarget.current);
    toPos.current.set(...cameraPos);
    toTarget.current.set(...cameraTarget);
    elapsed.current = 0;
    // OrbitControls' damping keeps applying leftover momentum from the user's last
    // scroll/drag on its own schedule, independent of whatever we set camera.position
    // to here — compounding with this scripted flight and overshooting past the
    // intended target (reported as "it zoomed in further, I had to zoom back out by
    // hand"). Switching damping off for the duration of our own flight stops that;
    // it goes back on the moment the flight ends or the user grabs the controls.
    if (controlsRef.current) controlsRef.current.enableDamping = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.cameraPos, step.cameraTarget, exploded, playing]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cancelFlight = () => {
      elapsed.current = FLIGHT_DURATION;
      controls.enableDamping = true;
    };
    controls.addEventListener("start", cancelFlight);
    return () => controls.removeEventListener("start", cancelFlight);
  }, []);

  useFrame((_, delta) => {
    if (elapsed.current >= FLIGHT_DURATION) return;
    elapsed.current = Math.min(FLIGHT_DURATION, elapsed.current + delta);
    const t = elapsed.current / FLIGHT_DURATION;
    const eased = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(fromPos.current, toPos.current, eased);
    if (controlsRef.current) {
      controlsRef.current.target.lerpVectors(fromTarget.current, toTarget.current, eased);
      controlsRef.current.update();
      if (elapsed.current >= FLIGHT_DURATION) controlsRef.current.enableDamping = true;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.1}
      minDistance={0.15}
      maxDistance={3.5}
    />
  );
}

interface SceneProps {
  step: StepDef;
  hoveredPart: string | null;
  selectedPart: string | null;
  xray: number;
  openSet: Set<string>;
  exploded: boolean;
  playing: boolean;
  paperType: PaperType;
  printTrigger: number;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

export function Scene({
  step,
  hoveredPart,
  selectedPart,
  xray,
  openSet,
  exploded,
  playing,
  paperType,
  printTrigger,
  onHover,
  onSelect,
}: SceneProps) {
  // fov is vertical-only on a PerspectiveCamera — raised from 42 so every framing (not
  // just the ones explicitly re-tuned so far) carries extra vertical headroom by
  // default. The output tray's hood opens well above the cabinet's own height; states
  // nobody has specifically tuned a camera distance for yet (a half-open transition
  // mid-animation, a procedure's own final "Done" step, etc.) kept cropping its top
  // edge against the old narrower FOV.
  return (
    <Canvas camera={{ position: [0.55, 0.35, 0.7], fov: 50, near: 0.01, far: 20 }}>
      <GradientBackground />
      {/* The reference site's own lighting numbers left the printer nearly a black
          silhouette once rotated away from the key light — fine behind its own small
          fixed viewport, not on our full-bleed, freely-orbitable one. A plain ambient
          fill (no equivalent in the reference) keeps every face readable regardless of
          which way the user has dragged the camera, and the hemisphere/key lights are
          bumped up a step for the same reason. */}
      <ambientLight intensity={0.38} />
      {/* Ground-bounce colour matched to the new #464951 background — it was a dark
          navy left over from the old background colour, adding an off-family tinted
          bounce once the background moved to a neutral grey. */}
      <hemisphereLight args={["#c8d0dc", "#3a3d44", 0.35]} />
      {/* No castShadow here (or receiveShadow on the floor below) — a real-time cast
          shadow from this light spread across most of the floor disc at some camera
          angles (a large dark wedge, not the soft, localised grounding the reference
          site has), and kept reappearing at whichever new angle/framing came up next.
          The floor's own baked-in alpha-map contact-shadow disc already does the
          grounding job the reference actually uses. */}
      <directionalLight color="#fff4ea" position={[1.1, 1.6, 1.2]} intensity={1.1} />
      <directionalLight color="#aebdf0" position={[-1.3, 0.8, -1]} intensity={0.35} />
      <Suspense fallback={null}>
        {PARTS.map((part) => (
          <Part
            key={part.id}
            def={part}
            hovered={hoveredPart === part.id}
            selected={selectedPart === part.id}
            active={step.activeParts.includes(part.id)}
            primary={part.id === step.activeParts[0]}
            xray={xray}
            open={openSet.has(part.id)}
            onHover={onHover}
            onSelect={onSelect}
          />
        ))}
        <FloorDisc />
        <PrintSheet paperType={paperType} trigger={printTrigger} />
      </Suspense>
      <CameraRig step={step} exploded={exploded} playing={playing} />
      {/* Sits low-left in screen space; clears the bottom status bar's height, but can
          end up behind the floating steps panel when that's open since both occupy the
          same screen-space column — collapsing that panel (the small edge tab) reveals
          it. Not worth the complexity of repositioning it reactively for this. */}
      <GizmoHelper alignment="bottom-left" margin={[90, 110]}>
        <GizmoViewport axisColors={["#e0393e", "#2fb344", "#2f6fed"]} labelColor="#1a1d24" />
      </GizmoHelper>
    </Canvas>
  );
}
