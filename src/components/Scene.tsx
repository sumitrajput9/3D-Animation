import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Grid } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { Part } from "./Part";
import { PARTS } from "../data/procedure";
import type { StepDef } from "../types";

interface CameraRigProps {
  step: StepDef;
}

const FLIGHT_DURATION = 0.9;

/**
 * Flies the camera + orbit target to the current step's framing ONLY when the step
 * changes, over a fixed duration — not forever. The old version re-lerped the
 * camera toward the step's fixed position on every single frame with no end
 * condition, which fought the user's own OrbitControls input permanently: any manual
 * zoom/orbit got silently dragged back toward the preset a moment later, which read
 * as "zoom keeps going in and won't let go." Manual input now always wins — grabbing
 * the controls cancels the flight immediately.
 */
function CameraRig({ step }: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const fromPos = useRef(new THREE.Vector3());
  const fromTarget = useRef(new THREE.Vector3());
  const toPos = useRef(new THREE.Vector3(...step.cameraPos));
  const toTarget = useRef(new THREE.Vector3(...step.cameraTarget));
  const elapsed = useRef(FLIGHT_DURATION); // start settled, not mid-flight

  useEffect(() => {
    fromPos.current.copy(camera.position);
    fromTarget.current.copy(controlsRef.current?.target ?? toTarget.current);
    toPos.current.set(...step.cameraPos);
    toTarget.current.set(...step.cameraTarget);
    elapsed.current = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.cameraPos, step.cameraTarget]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cancelFlight = () => {
      elapsed.current = FLIGHT_DURATION;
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
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.1}
      minDistance={0.15}
      maxDistance={2.5}
    />
  );
}

interface SceneProps {
  step: StepDef;
  hoveredPart: string | null;
  selectedPart: string | null;
  xray: number;
  openSet: Set<string>;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onCloseInfo: () => void;
}

export function Scene({ step, hoveredPart, selectedPart, xray, openSet, onHover, onSelect, onCloseInfo }: SceneProps) {
  return (
    <Canvas shadows camera={{ position: [0.55, 0.35, 0.7], fov: 42, near: 0.01, far: 20 }}>
      <color attach="background" args={["#0e1116"]} />
      <hemisphereLight args={["#aebfe0", "#1a1f29", 0.7]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[0.6, 0.9, 0.6]}
        intensity={1.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.05}
        shadow-camera-far={3}
        shadow-camera-left={-0.6}
        shadow-camera-right={0.6}
        shadow-camera-top={0.6}
        shadow-camera-bottom={-0.6}
      />
      <directionalLight position={[-0.6, 0.3, -0.45]} intensity={0.4} />
      <Suspense fallback={null}>
        {PARTS.map((part) => (
          <Part
            key={part.id}
            def={part}
            hovered={hoveredPart === part.id}
            selected={selectedPart === part.id}
            active={step.activeParts.includes(part.id)}
            xray={xray}
            open={openSet.has(part.id)}
            onHover={onHover}
            onSelect={onSelect}
            onCloseInfo={onCloseInfo}
          />
        ))}
        <Grid position={[0, -0.002, 0]} args={[1.6, 1.6]} cellSize={0.05} sectionSize={0.25} cellColor="#2a2f3a" sectionColor="#3a4150" fadeDistance={2.2} />
      </Suspense>
      <CameraRig step={step} />
    </Canvas>
  );
}
