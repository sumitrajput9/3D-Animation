import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { PartDef } from "../types";

interface PointerHandlers {
  onPointerOver: (e: { stopPropagation: () => void }) => void;
  onPointerOut: (e: { stopPropagation: () => void }) => void;
  onClick: (e: { stopPropagation: () => void }) => void;
}

/** One real GLB file making up a part. Cloned per instance so the same source file
 * (the drum/toner cartridge reused four times, once per colour) never shares a
 * mesh/material with another instance. */
function ModelPiece({
  file,
  scale,
  tint,
  offset,
  highlighted,
  isShell,
  xray,
}: {
  file: string;
  scale: number | [number, number, number];
  tint?: string;
  offset?: [number, number, number];
  highlighted: boolean;
  isShell?: boolean;
  xray: number;
}) {
  const { scene } = useGLTF(`/models/${file}`);

  const clone = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as THREE.MeshStandardMaterial;
      const mat = src.clone();
      if (tint) mat.color = new THREE.Color(tint);
      mesh.material = mat;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    });
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, tint, file]);

  const shellFade = isShell ? xray / 100 : 0;
  const opacity = 1 - shellFade * 0.88;
  const isTransparent = shellFade > 0.02;

  useEffect(() => {
    clone.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissive = new THREE.Color(highlighted ? "#2f6fed" : "#000000");
      mat.emissiveIntensity = highlighted ? 0.5 : 0;
      mat.transparent = isTransparent;
      mat.opacity = opacity;
      mat.depthWrite = !isTransparent;
      mat.wireframe = isTransparent && shellFade > 0.6;
      mat.needsUpdate = true;
    });
  }, [clone, highlighted, isTransparent, opacity, shellFade]);

  return <primitive object={clone} position={offset ?? [0, 0, 0]} scale={scale} />;
}

interface PartProps {
  def: PartDef;
  hovered: boolean;
  selected: boolean;
  active: boolean;
  /** 0-100 — how far the outer shell has faded away to reveal the mechanism. */
  xray: number;
  open: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  /** Dismiss the in-3D detail card without toggling the part open/closed. */
  onCloseInfo: () => void;
}

/** One printer part — a real client-supplied GLB mesh where one exists, otherwise a
 * placeholder box/cylinder standing in until one is modelled. */
export function Part({ def, hovered, selected, active, xray, open, onHover, onSelect, onCloseInfo }: PartProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [restPos] = useState(() => new THREE.Vector3(...def.position));
  const targetPos = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    targetPos.current.set(
      def.position[0] + (open ? def.explodeOffset[0] : 0),
      def.position[1] + (open ? def.explodeOffset[1] : 0),
      def.position[2] + (open ? def.explodeOffset[2] : 0)
    );
    groupRef.current.position.lerp(targetPos.current, Math.min(1, delta * 6));
  });

  const highlight = hovered || selected || active;
  const handlers: PointerHandlers = {
    onPointerOver: (e) => {
      e.stopPropagation();
      onHover(def.id);
    },
    onPointerOut: (e) => {
      e.stopPropagation();
      onHover(null);
    },
    onClick: (e) => {
      e.stopPropagation();
      onSelect(def.id);
    },
  };

  const hasRealModel = def.models && def.models.length > 0;

  const shellFade = def.isShell ? xray / 100 : 0;
  const opacity = 1 - shellFade * 0.88;
  const isTransparent = shellFade > 0.02;
  const size = def.size ?? [0.2, 0.2, 0.2];
  const radius = Math.min(0.02, Math.min(...size) * 0.18);

  const material = (
    <meshStandardMaterial
      color={isTransparent ? "#6f9bff" : def.color}
      emissive={highlight ? "#2f6fed" : "#000000"}
      emissiveIntensity={highlight ? 0.55 : 0}
      transparent={isTransparent}
      opacity={opacity}
      depthWrite={!isTransparent}
      wireframe={isTransparent && shellFade > 0.6}
      roughness={0.55}
      metalness={0.08}
    />
  );

  return (
    <group ref={groupRef} position={restPos}>
      <group {...handlers}>
        {hasRealModel
          ? def.models!.map((m, i) => (
              <ModelPiece
                key={i}
                file={m.file}
                scale={m.scale}
                tint={m.tint}
                offset={m.offset}
                highlighted={highlight}
                isShell={def.isShell}
                xray={xray}
              />
            ))
          : def.shape === "box" ? (
              <RoundedBox args={size} radius={radius} smoothness={3}>
                {material}
              </RoundedBox>
            ) : (
              <mesh>
                <cylinderGeometry args={[size[0] / 2, size[0] / 2, size[1], 32]} />
                {material}
              </mesh>
            )}

        {/* Blue grip/knob/handle marker — the manual calls these out by colour (p.186-191). */}
        {def.hasGrip && (
          <mesh position={def.gripOffset ?? [0, 0.15, 0]}>
            <sphereGeometry args={[0.025, 16, 16]} />
            <meshStandardMaterial
              color="#2f6fed"
              emissive="#2f6fed"
              emissiveIntensity={highlight ? 0.9 : 0.4}
            />
          </mesh>
        )}

        {/* K/Y/M/C colour tag — real photos of the client's own unit show the toner
            cartridge body is plain tan/grey; only this small end-cap label is coloured. */}
        {def.accentChip && (
          <RoundedBox args={def.accentChip.size} radius={0.004} position={def.accentChip.position}>
            <meshStandardMaterial
              color={def.accentChip.color}
              roughness={0.3}
              emissive={def.accentChip.color}
              emissiveIntensity={0.18}
            />
          </RoundedBox>
        )}
      </group>

      {hovered && !selected && (
        <Html distanceFactor={3} position={[0, (def.size?.[1] ?? 0.3) / 2 + 0.12, 0]}>
          <div className="part-tooltip">
            {def.componentNo != null && <span className="part-tooltip-no">{def.componentNo}</span>}
            {def.label}
          </div>
        </Html>
      )}

      {selected && (
        <Html distanceFactor={2.2} position={[0, (def.size?.[1] ?? 0.3) / 2 + 0.16, 0]} occlude={false}>
          <div className="part-info-3d" onPointerDown={(e) => e.stopPropagation()}>
            <button
              className="part-info-3d-close"
              onClick={(e) => {
                e.stopPropagation();
                onCloseInfo();
              }}
            >
              &times;
            </button>
            <div className="part-info-3d-header">
              {def.componentNo != null && <span className="badge">{def.componentNo}</span>}
              <span className="part-info-3d-title">{def.label}</span>
            </div>
            <div className="part-info-3d-ref">{def.manualRef}</div>
            <p className="part-info-3d-desc">{def.description}</p>
            {def.referencePhoto && (
              <figure className="part-info-3d-photo">
                <img src={def.referencePhoto} alt={`${def.label} on the client's own 931-BL`} />
                <figcaption>Client's actual unit</figcaption>
              </figure>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
