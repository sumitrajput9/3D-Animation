import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { PartDef } from "../types";

// The reference site's X-ray effect tints the shell a bright cyan-blue "hologram"
// colour as it fades, rather than just draining to grey/black.
const XRAY_TINT = new THREE.Color("#4fc3ff");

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
      // Captured once, before any X-ray tinting — the colour to lerp back toward
      // when X-ray fades back to 0, since the in-place tint below overwrites
      // mat.color directly rather than keeping a separate "base" material.
      mat.userData.baseColor = mat.color.clone();
      mesh.material = mat;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    });
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, tint, file]);

  const shellFade = isShell ? xray / 100 : 0;
  // Never below ~0.35 — the reference site's own X-ray look stays a readable glassy
  // tint even at max, not faded to near-nothing.
  const opacity = 1 - shellFade * 0.65;
  const isTransparent = shellFade > 0.02;

  useEffect(() => {
    clone.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const baseColor = (mat.userData.baseColor as THREE.Color) ?? mat.color;
      if (isTransparent) {
        // Glowing cyan "hologram" look (matches the reference site's own X-ray
        // treatment) instead of flipping to literal wireframe, which read as broken/
        // missing geometry against our dark background once compared side by side.
        mat.color.copy(baseColor).lerp(XRAY_TINT, shellFade);
        mat.emissive = XRAY_TINT.clone();
        mat.emissiveIntensity = highlighted ? 0.55 : 0.25 + shellFade * 0.9;
      } else {
        mat.color.copy(baseColor);
        mat.emissive = new THREE.Color(highlighted ? "#c0392b" : "#000000");
        mat.emissiveIntensity = highlighted ? 0.55 : 0;
      }
      mat.transparent = isTransparent;
      mat.opacity = opacity;
      mat.depthWrite = !isTransparent;
      mat.wireframe = false;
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
  /** True only for the single part a step's camera actually frames (activeParts[0]) —
   * several parts can be `active` at once (e.g. all four drums during "Remove the four
   * image drums"), but showing a tooltip for every one of them during autoplay was
   * giant overlapping clutter, not a label. Only this one gets an automatic tooltip. */
  primary: boolean;
  /** 0-100 — how far the outer shell has faded away to reveal the mechanism. */
  xray: number;
  open: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

/** One printer part — a real client-supplied GLB mesh where one exists, otherwise a
 * placeholder box/cylinder standing in until one is modelled. */
export function Part({ def, hovered, selected, active, primary, xray, open, onHover, onSelect }: PartProps) {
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
    // Slower than a snap (was delta*6, basically done in one frame) so the open/close
    // glide is actually visible to watch during "Play all" autoplay, not just a jump cut.
    groupRef.current.position.lerp(targetPos.current, Math.min(1, delta * 2.6));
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
  const opacity = 1 - shellFade * 0.65;
  const isTransparent = shellFade > 0.02;
  const size = def.size ?? [0.2, 0.2, 0.2];
  const radius = Math.min(0.02, Math.min(...size) * 0.18);

  const material = (
    <meshStandardMaterial
      color={isTransparent ? "#4fc3ff" : def.color}
      emissive={isTransparent ? "#4fc3ff" : highlight ? "#c0392b" : "#000000"}
      emissiveIntensity={isTransparent ? 0.25 + shellFade * 0.9 : highlight ? 0.55 : 0}
      transparent={isTransparent}
      opacity={opacity}
      depthWrite={!isTransparent}
      roughness={0.55}
      metalness={0.08}
    />
  );

  const modelsContent = hasRealModel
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
      );

  return (
    <group ref={groupRef} position={restPos}>
      <group {...handlers}>
        {def.closedPlaceholder && !open ? (
          <RoundedBox args={def.closedPlaceholder.size} radius={0.008} smoothness={3} position={def.closedPlaceholder.position}>
            <meshStandardMaterial
              color={def.color}
              emissive={highlight ? "#c0392b" : "#000000"}
              emissiveIntensity={highlight ? 0.55 : 0}
              roughness={0.55}
              metalness={0.08}
            />
          </RoundedBox>
        ) : (
          modelsContent
        )}

        {/* Blue grip/knob/handle marker — the manual calls these out by colour (p.186-191). */}
        {def.hasGrip && (
          <mesh position={def.gripOffset ?? [0, 0.15, 0]}>
            <sphereGeometry args={[0.025, 16, 16]} />
            <meshStandardMaterial
              color="#c0392b"
              emissive="#c0392b"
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

      {/* Shows on hover as before, but also for the step's one primary part — so during
          "Play all" autoplay, with nobody hovering anything, the part the step is
          actually about still gets labelled, not just highlighted. No distanceFactor:
          that billboard-scales by camera distance, which blew up into giant overlapping
          text once the camera framed a step closely — a fixed on-screen size stays
          readable at any zoom. */}
      {(hovered || primary) && (
        <Html position={[0, (def.size?.[1] ?? 0.3) / 2 + 0.12, 0]}>
          {/* key={def.id} forces a fresh mount (not just a re-render) each time this
              shows up for a new primary part during autoplay, so the CSS entrance
              animation — which only plays on mount — actually replays every step
              instead of only once on the very first part it ever appears on. */}
          <div className="part-tooltip" key={def.id}>
            {def.componentNo != null && <span className="part-tooltip-no">{def.componentNo}</span>}
            {def.label}
          </div>
        </Html>
      )}
    </group>
  );
}
