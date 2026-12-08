export interface PartDef {
  id: string;
  /** Exact name from the manual's "Names of Components" diagram (p.23-24), or the
   * plain term used throughout the maintenance chapter when it isn't in that diagram
   * (e.g. the belt unit). */
  label: string;
  /** The manual's own "Functions" column text for this part, verbatim where available. */
  description: string;
  /** The component number from the "Names of Components" diagram (p.23-24), if it has one. */
  componentNo?: number;
  color: string;
  position: [number, number, number];
  /** Placeholder-geometry parts only (no real model yet) — box/cylinder size. */
  size?: [number, number, number];
  shape?: "box" | "cylinder";
  /** Direction + distance this part moves away from the body in exploded view. */
  explodeOffset: [number, number, number];
  /** Some scanned GLBs (e.g. the output tray/hood) were captured with the real lid
   * physically propped open — the mesh has no "closed" pose baked in at all (and isn't
   * a simple hinge shape a single rotation can approximate — it has real depth in more
   * than one axis). Rather than guess a rotation blind, show this simple flat box
   * instead of the real model while the part is closed; the real scanned mesh still
   * renders once it's actually opened. */
  closedPlaceholder?: {
    size: [number, number, number];
    position: [number, number, number];
  };
  /** Where this part is documented, e.g. "Names of Components · p.23" or "p.184-188". */
  manualRef: string;
  /** Has a real blue grip/knob/handle the manual calls out by colour (p.186-191). */
  hasGrip?: boolean;
  /** Local position for the hasGrip marker sphere; defaults to just above the part. */
  gripOffset?: [number, number, number];
  /** Outer-shell part that should ghost/fade under X-ray, revealing the mechanism inside. */
  isShell?: boolean;
  /** Small colour-coded indicator block (e.g. the K/Y/M/C toner-colour tag) — real
   * photos of the client's own 931-BL show the toner cartridge body is a neutral
   * tan/grey, NOT dyed the toner colour; only a small end-cap label is coloured. */
  accentChip?: { color: string; position: [number, number, number]; size: [number, number, number] };
  /** A real photo of this exact part on the client's own 931-BL (public/reference-photos/*)
   * shown in the info card — geometry comes from the client's reference GLB asset, but
   * these are genuine, unretouched photos of their physical unit, not renders. */
  referencePhoto?: string;
  /** Real scanned/modelled GLB mesh(es) for this part, from the client's own reference
   * asset (public/models/*.glb) — one part can be more than one file (e.g. a drum +
   * its toner cartridge move and recolour together). Replaces the box/cylinder
   * placeholder when present. */
  models?: Array<{
    file: string;
    scale: number | [number, number, number];
    /** Overrides every material's colour on this file's meshes — used to recolour the
     * one shared drum.glb/toner.glb into K/Y/M/C instances. */
    tint?: string;
    /** Local offset from the part's own position (e.g. toner sits above its drum). */
    offset?: [number, number, number];
  }>;
}

/** A sidebar "Parts" list row — lets one 3D part (e.g. a drum) be listed under both of
 * the manual's two functional entries ("Image drum" and "Toner cartridge") like the
 * reference site does, without duplicating geometry. */
export interface PartListEntry {
  partId: string;
  label: string;
  description: string;
  componentNo?: number;
}

export interface StepDef {
  id: number;
  /** The manual's own numbered instruction (1., 2., 3. ...), verbatim or lightly trimmed. */
  instruction: string;
  /** Short title shown large in the step panel. */
  title: string;
  /** Parts this step calls out — all get highlighted, the first is what the camera frames. */
  activeParts: string[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  /** Full snapshot of which parts are currently open/removed at this point in the procedure. */
  openParts: string[];
  /** Plain-language annotation, from the manual's own notes where available. */
  tip?: string;
  /** CAUTION/WARNING banner text, verbatim from the manual where available. */
  caution?: string;
  /** Real diagram cropped from the manual PDF (public/manual/*.png), when one exists for this step. */
  manualImage?: string;
}

/** Visual-only test-print demo (Tray/MP Tray area) — not tied to any real tray
 * configuration, just lets the user pick a sheet size and watch a sample print feed
 * through the machine. */
export type PaperType = "letter" | "a4" | "photo" | "legal";

export interface ProcedureDef {
  id: string;
  title: string;
  breadcrumb: string;
  manualRef: string;
  steps: StepDef[];
}
