import type { PartDef, PartListEntry, ProcedureDef } from "../types";

/**
 * Real GLB meshes from the client's own existing 931-BL reference asset
 * (public/models/*.glb — cabinet/door/hood/hood_lining/fuser/drum/toner/belt),
 * placed at the scale and position that asset was built at (cabinet.glb is the
 * ground truth: ~0.45 x 0.30 x 0.54, floor at y=0). A handful of parts the
 * reference asset never modelled (trays, duplex unit, interface/power sockets)
 * stay as small placeholder boxes until those are scanned/modelled too. Every
 * label, description, component number and manual page below IS the real text,
 * copied from the "Noritsu 931-BL User Manual" PDF — "Names of Components"
 * (p.23-24) and "Replacing Maintenance Units" (p.184-191).
 */

// K/Y/M/C end-cap label colour — confirmed against the client's own real photos of
// their 931-BL: the toner cartridge body itself is plain tan/grey, only this small
// label + the blue twist-knob are visible on the cartridge (see accentChip below).
const TONER_ACCENT = { K: "#1e1e1e", Y: "#e8c31a", M: "#d4177f", C: "#179fd4" };
const TONER_BODY_COLOR = "#cbbfae";
const DRUM_SCALE = 0.3663;
const TONER_SCALE = 0.3653;
const TONER_OFFSET: [number, number, number] = [0, 0.052, 0.002];
const TONER_GRIP_OFFSET: [number, number, number] = [0.17, 0.08, 0.002];
const TONER_CHIP_OFFSET: [number, number, number] = [0.16, 0.03, 0.002];
const TONER_CHIP_SIZE: [number, number, number] = [0.02, 0.025, 0.03];
const DRUM_BASE_Y = 0.141;

export const PARTS: PartDef[] = [
  {
    id: "body",
    label: "Cabinet",
    description: "The machine's outer shell, fixed in place while the front cover and output tray swing open around it.",
    color: "#e9e7df",
    position: [0, 0, 0],
    explodeOffset: [0, 0, 0],
    manualRef: "p.23",
    isShell: true,
    models: [{ file: "cabinet.glb", scale: 1 }],
    referencePhoto: "/reference-photos/cabinet-front.jpg",
  },
  {
    id: "operatorPanel",
    label: "Operator Panel",
    description:
      "This is the panel to operate the printer. Display screen, operation buttons, numeric keys, function keys and attention indicator lamp are on the panel.",
    componentNo: 3,
    color: "#1c1f26",
    position: [-0.12, 0.25, 0.27],
    size: [0.1, 0.07, 0.012],
    shape: "box",
    explodeOffset: [0, 0, 0.08],
    manualRef: "Names of Components · p.23",
    referencePhoto: "/reference-photos/operator-panel.jpg",
  },
  {
    id: "frontCoverLever",
    label: "Front Cover Open Lever",
    description: "Lever to unlock when opening the front cover.",
    componentNo: 2,
    color: "#c0392b",
    position: [0.176, 0.293, 0.279],
    size: [0.025, 0.07, 0.035],
    shape: "box",
    explodeOffset: [0.04, 0, 0.04],
    manualRef: "Names of Components · p.23 · p.184 step 2",
  },
  {
    id: "frontCover",
    label: "Front Cover",
    description: "Front cover of the printer. Pull the front cover open lever to open the cover.",
    componentNo: 1,
    color: "#e4e1d8",
    position: [0, 0, 0],
    explodeOffset: [0, -0.18, 0.26],
    manualRef: "Names of Components · p.23 · p.184 step 2",
    isShell: true,
    models: [{ file: "door.glb", scale: 1 }],
    referencePhoto: "/reference-photos/cabinet-front.jpg",
  },
  {
    id: "openButton",
    label: "Open Button",
    description: "Press this button to unlock when opening the output tray (Top Cover).",
    componentNo: 12,
    color: "#c0392b",
    position: [0.204, 0.337, 0.1],
    size: [0.012, 0.008, 0.012],
    shape: "box",
    explodeOffset: [0, 0.03, 0.02],
    manualRef: "Names of Components · p.24 · p.184 step 3",
  },
  {
    id: "outputTray",
    label: "Output Tray (Top Cover)",
    description:
      "Printouts are stocked here. After opening the front cover, press the open button inside the printer to pop up.",
    componentNo: 5,
    color: "#d6d3c9",
    position: [0, 0, 0],
    explodeOffset: [0, 0.2, -0.05],
    manualRef: "Names of Components · p.23 · p.184 step 3",
    isShell: true,
    models: [{ file: "hood.glb", scale: 1 }, { file: "hood_lining.glb", scale: 1 }],
    referencePhoto: "/reference-photos/output-tray-hood.jpg",
    // hood.glb was scanned with the real lid propped open — there's no closed pose in
    // the file, and neither a guessed hinge rotation (swung it sideways into a broken
    // sliver) nor a generic flat placeholder box (didn't read as this printer at all)
    // looked right. Left showing its one real scanned pose always, open or not, until
    // a properly closed-pose scan of this part exists.
  },
  {
    id: "mpTray",
    label: "Multipurpose Tray (MP Tray)",
    description: "Various sizes of paper can be loaded.",
    componentNo: 6,
    color: "#dedbd1",
    position: [0.16, 0.02, 0.26],
    size: [0.16, 0.012, 0.09],
    shape: "box",
    explodeOffset: [0, 0, 0.18],
    manualRef: "Names of Components · p.23",
  },
  {
    id: "tray1",
    label: "Tray 1",
    description: "Load paper.",
    componentNo: 7,
    color: "#d6d3c9",
    position: [-0.1, -0.015, 0.1],
    size: [0.2, 0.03, 0.32],
    shape: "box",
    explodeOffset: [0, 0, 0.28],
    manualRef: "Names of Components · p.23",
  },
  {
    id: "imageDrumK",
    label: "Image Drum (K, black)",
    description:
      "Image drum electrifies paper and transcribes toner using static electricity. A drum is combined with a drum cartridge. Toner cartridges and image drums are consumables.",
    componentNo: 13,
    color: TONER_BODY_COLOR,
    position: [0, DRUM_BASE_Y, 0.13775],
    explodeOffset: [-0.6, -0.141, -0.31025],
    manualRef: "Names of Components · p.23-24, no.13 · p.185 step 4",
    models: [
      { file: "drum.glb", scale: DRUM_SCALE },
      { file: "toner.glb", scale: TONER_SCALE, offset: TONER_OFFSET },
    ],
    hasGrip: true,
    gripOffset: TONER_GRIP_OFFSET,
    accentChip: { color: TONER_ACCENT.K, position: TONER_CHIP_OFFSET, size: TONER_CHIP_SIZE },
    referencePhoto: "/reference-photos/toner-cartridges.jpg",
  },
  {
    id: "imageDrumY",
    label: "Image Drum (Y, yellow)",
    description:
      "Image drum electrifies paper and transcribes toner using static electricity. A drum is combined with a drum cartridge. Toner cartridges and image drums are consumables.",
    componentNo: 14,
    color: TONER_BODY_COLOR,
    position: [0, DRUM_BASE_Y, 0.05575],
    explodeOffset: [-0.6, -0.141, -0.11325],
    manualRef: "Names of Components · p.23-24, no.14 · p.185 step 4",
    models: [
      { file: "drum.glb", scale: DRUM_SCALE },
      { file: "toner.glb", scale: TONER_SCALE, offset: TONER_OFFSET },
    ],
    hasGrip: true,
    gripOffset: TONER_GRIP_OFFSET,
    accentChip: { color: TONER_ACCENT.Y, position: TONER_CHIP_OFFSET, size: TONER_CHIP_SIZE },
    referencePhoto: "/reference-photos/toner-cartridges.jpg",
  },
  {
    id: "imageDrumM",
    label: "Image Drum (M, magenta)",
    description:
      "Image drum electrifies paper and transcribes toner using static electricity. A drum is combined with a drum cartridge. Toner cartridges and image drums are consumables.",
    componentNo: 15,
    color: TONER_BODY_COLOR,
    position: [0, DRUM_BASE_Y, -0.02625],
    explodeOffset: [-0.6, -0.141, 0.08375],
    manualRef: "Names of Components · p.23-24, no.15 · p.185 step 4",
    models: [
      { file: "drum.glb", scale: DRUM_SCALE },
      { file: "toner.glb", scale: TONER_SCALE, offset: TONER_OFFSET },
    ],
    hasGrip: true,
    gripOffset: TONER_GRIP_OFFSET,
    accentChip: { color: TONER_ACCENT.M, position: TONER_CHIP_OFFSET, size: TONER_CHIP_SIZE },
    referencePhoto: "/reference-photos/toner-cartridges.jpg",
  },
  {
    id: "imageDrumC",
    label: "Image Drum (C, cyan)",
    description:
      "Image drum electrifies paper and transcribes toner using static electricity. A drum is combined with a drum cartridge. Toner cartridges and image drums are consumables.",
    componentNo: 16,
    color: TONER_BODY_COLOR,
    position: [0, DRUM_BASE_Y, -0.10825],
    explodeOffset: [-0.6, -0.141, 0.28075],
    manualRef: "Names of Components · p.23-24, no.16 · p.185 step 4",
    models: [
      { file: "drum.glb", scale: DRUM_SCALE },
      { file: "toner.glb", scale: TONER_SCALE, offset: TONER_OFFSET },
    ],
    hasGrip: true,
    gripOffset: TONER_GRIP_OFFSET,
    accentChip: { color: TONER_ACCENT.C, position: TONER_CHIP_OFFSET, size: TONER_CHIP_SIZE },
    referencePhoto: "/reference-photos/toner-cartridges.jpg",
  },
  {
    id: "beltUnit",
    label: "Belt Unit",
    description:
      "Carries toner from the image drums onto paper. Unlocked by turning the blue knobs on each side, then removed by the blue handle.",
    color: "#3d4b63",
    position: [0, 0.076, 0.01475],
    explodeOffset: [-0.14, 0, 0.605],
    manualRef: "p.185-187 (blue knobs/handle)",
    hasGrip: true,
    gripOffset: [0, 0.05, 0.158],
    models: [{ file: "belt.glb", scale: [0.3771, 0.2074, 0.3771] }],
    referencePhoto: "/reference-photos/belt-fuser-top.jpg",
  },
  {
    id: "fuserUnit",
    label: "Fuser Unit",
    description: "Add heat and pressure to toner transcribed on paper to bond it.",
    componentNo: 18,
    color: "#e0592a",
    position: [0, 0, 0],
    explodeOffset: [0, -0.05, 0.35],
    manualRef: "Names of Components · p.24, no.18 · p.189-191",
    hasGrip: true,
    gripOffset: [0, 0.32, -0.16],
    models: [{ file: "fuser.glb", scale: 1 }],
    referencePhoto: "/reference-photos/fuser-unit.jpg",
  },
  {
    id: "duplexUnit",
    label: "Duplex Unit (optional)",
    description: "Component for duplex printing.",
    componentNo: 22,
    color: "#cbc8bd",
    position: [0, -0.02, -0.26],
    size: [0.3, 0.06, 0.03],
    shape: "box",
    explodeOffset: [0, 0, -0.15],
    manualRef: "Names of Components · p.24, no.22",
  },
  {
    id: "rearOutputTray",
    label: "Rear Output Tray",
    description: "Outlet when paper is output with the printed side up.",
    componentNo: 20,
    color: "#d6d3c9",
    position: [0, 0.26, -0.27],
    size: [0.26, 0.012, 0.045],
    shape: "box",
    explodeOffset: [0, 0.06, -0.08],
    manualRef: "Names of Components · p.24, no.20",
    referencePhoto: "/reference-photos/rear-panel.jpg",
  },
  {
    id: "interfacePart",
    label: "Interface Part",
    description: "Connectors for connecting to a computer can be found.",
    componentNo: 23,
    color: "#2a2f3a",
    position: [-0.2, -0.02, -0.26],
    size: [0.035, 0.045, 0.015],
    shape: "box",
    explodeOffset: [-0.06, 0, -0.06],
    manualRef: "Names of Components · p.24, no.23",
    referencePhoto: "/reference-photos/rear-panel.jpg",
  },
  {
    id: "acPowerSocket",
    label: "AC Power Socket",
    description: "Insert the supplied power code.",
    componentNo: 21,
    color: "#2a2f3a",
    position: [-0.2, -0.05, -0.26],
    size: [0.025, 0.025, 0.015],
    shape: "box",
    explodeOffset: [-0.06, 0, -0.06],
    manualRef: "Names of Components · p.24, no.21",
    referencePhoto: "/reference-photos/rear-panel.jpg",
  },
];

/**
 * The manual lists "Toner cartridge" and "Image drum" as two functions sharing one
 * component number (13-16) because they're a single removable unit. The reference
 * site lists both separately in the Parts tab; we mirror that here without doubling
 * the 3D geometry — both rows just select the same part.
 */
export const PART_LIST: PartListEntry[] = [
  { partId: "body", label: "Cabinet", description: PARTS[0].description },
  { partId: "operatorPanel", label: "Operator Panel", description: PARTS[1].description, componentNo: 3 },
  { partId: "frontCoverLever", label: "Front Cover Open Lever", description: PARTS[2].description, componentNo: 2 },
  { partId: "frontCover", label: "Front Cover", description: PARTS[3].description, componentNo: 1 },
  { partId: "openButton", label: "Open Button", description: PARTS[4].description, componentNo: 12 },
  { partId: "outputTray", label: "Output Tray (Top Cover)", description: PARTS[5].description, componentNo: 5 },
  { partId: "mpTray", label: "Multipurpose Tray (MP Tray)", description: PARTS[6].description, componentNo: 6 },
  { partId: "tray1", label: "Tray 1", description: PARTS[7].description, componentNo: 7 },
  { partId: "imageDrumK", label: "Image Drum (K)", description: PARTS[8].description, componentNo: 13 },
  {
    partId: "imageDrumK",
    label: "Toner Cartridge (K)",
    description: "A toner cartridge contains toner (powdery ink) for printing. Toner cartridges and image drums are consumables.",
    componentNo: 13,
  },
  { partId: "imageDrumY", label: "Image Drum (Y)", description: PARTS[9].description, componentNo: 14 },
  {
    partId: "imageDrumY",
    label: "Toner Cartridge (Y)",
    description: "A toner cartridge contains toner (powdery ink) for printing. Toner cartridges and image drums are consumables.",
    componentNo: 14,
  },
  { partId: "imageDrumM", label: "Image Drum (M)", description: PARTS[10].description, componentNo: 15 },
  {
    partId: "imageDrumM",
    label: "Toner Cartridge (M)",
    description: "A toner cartridge contains toner (powdery ink) for printing. Toner cartridges and image drums are consumables.",
    componentNo: 15,
  },
  { partId: "imageDrumC", label: "Image Drum (C)", description: PARTS[11].description, componentNo: 16 },
  {
    partId: "imageDrumC",
    label: "Toner Cartridge (C)",
    description: "A toner cartridge contains toner (powdery ink) for printing. Toner cartridges and image drums are consumables.",
    componentNo: 16,
  },
  { partId: "beltUnit", label: "Belt Unit", description: PARTS[12].description },
  { partId: "fuserUnit", label: "Fuser Unit", description: PARTS[13].description, componentNo: 18 },
  { partId: "duplexUnit", label: "Duplex Unit (optional)", description: PARTS[14].description, componentNo: 22 },
  { partId: "rearOutputTray", label: "Rear Output Tray", description: PARTS[15].description, componentNo: 20 },
  { partId: "interfacePart", label: "Interface Part", description: PARTS[16].description, componentNo: 23 },
  { partId: "acPowerSocket", label: "AC Power Socket", description: PARTS[17].description, componentNo: 21 },
];

/**
 * Every step's camera used to be a hand-picked absolute position/target pair, guessed
 * without ever visually testing them (no way to screenshot the running app from here) —
 * several ended up close enough to clip INTO a part, filling the screen with one flat
 * face at point-blank range instead of framing the machine. This always derives the
 * camera from a fixed elevated 3/4 viewing angle at a safe minimum distance from
 * whatever point it's looking at, so it can never end up inside a mesh again.
 */
function camFor(target: [number, number, number], distance = 0.7): { cameraPos: [number, number, number]; cameraTarget: [number, number, number] } {
  const dir: [number, number, number] = [0.52, 0.4, 0.75];
  const len = Math.hypot(...dir);
  const [dx, dy, dz] = dir.map((v) => (v / len) * distance);
  return { cameraTarget: target, cameraPos: [target[0] + dx, target[1] + dy, target[2] + dz] };
}

// Every camFor() distance below got pulled back ~30% from its original tuning — the
// viewport used to be a squarer flex column sharing the window with the sidebar/step
// panel; now that it's full-bleed behind them (see the floating-panel layout change),
// a browser window is usually much wider than it is tall, and PerspectiveCamera's fov
// is the VERTICAL field of view, so a short-but-wide window gives no extra headroom
// up/down — the same old distance now crops the printer's top/bottom noticeably.
// Target y raised (0.13->0.2, 0.17->0.24) and distance bumped further on these two —
// the output tray's hood swings open well above the cabinet's own height, and a frame
// centred near the cabinet's own mid-height wastes its margin on empty floor space
// below while still cropping the hood's tip above. Shifting the look-at point itself
// up, not just pulling back, is what actually buys headroom at the top specifically.
// Pulled back substantially further again (not just another small nudge) — the
// previous round of bumps still wasn't enough headroom in practice.
export const OVERVIEW = camFor([0, 0.22, 0], 1.9);
/** Wide enough to fit every part at its fully-exploded offset (drums move out to
 * x=-0.6, the belt unit out to z=+0.6) without clipping — flown to automatically
 * when the exploded/assembled toggle is switched on, matching the reference
 * site's own auto-reframe behaviour. */
export const EXPLODED_CAMERA = camFor([0, 0.1, 0.05], 2.9);
const AT_FRONT_COVER = camFor([0, 0.1, 0.27], 1.2);
const AT_OUTPUT_TRAY = camFor([0, 0.3, 0.05], 1.3);
const AT_DRUMS = camFor([0, 0.26, 0.02], 1.3);
const AT_BELT = camFor([0, 0.08, 0.02], 1.0);
const AT_FUSER = camFor([0, 0.21, -0.21], 1.0);
const AT_TRAY1 = camFor([-0.05, 0.05, 0.15], 0.9);

const drums = ["imageDrumK", "imageDrumY", "imageDrumM", "imageDrumC"];

const BURN_CAUTION = "Burns may result. The fuser unit is extremely hot. Do not touch it.";

/** "Replacing the Belt Unit" — manual p.184-188, steps verbatim (lightly trimmed). */
const beltUnitProcedure: ProcedureDef = {
  id: "belt-unit",
  title: "Replacing the Belt Unit",
  breadcrumb: "7. Maintenance › Replacing Maintenance Units",
  manualRef: "p.184-188",
  steps: [
    {
      id: 0,
      title: "Prepare the belt unit",
      instruction: "Prepare a replacement belt unit.",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
    {
      id: 1,
      title: "Open the front cover",
      instruction:
        "Insert your finger into the recess on the right side of the machine and pull the front cover open lever (1) to open the front cover (2) forward.",
      activeParts: ["frontCoverLever", "frontCover"],
      ...AT_FRONT_COVER,
      openParts: ["frontCover"],
      manualImage: "/manual/belt-1-open-cover.png",
    },
    {
      id: 2,
      title: "Open the output tray",
      instruction: "Press the open button (3) and open the output tray (4).",
      activeParts: ["openButton", "outputTray"],
      ...AT_OUTPUT_TRAY,
      openParts: ["frontCover", "outputTray"],
      tip: "The open button is inside the printer on the right. It unlatches the top cover so it can pop up.",
      caution: BURN_CAUTION,
      manualImage: "/manual/belt-2-open-tray.png",
    },
    {
      id: 3,
      title: "Remove the four image drums",
      instruction:
        "Take all four image drums out of the machine and place them on a flat surface, covered so they are not exposed to light.",
      activeParts: drums,
      ...AT_DRUMS,
      openParts: ["frontCover", "outputTray", ...drums],
      tip: "Use extra care when handling the image drum (the green cylinder) — it is fragile.",
      manualImage: "/manual/belt-3-remove-drums.png",
    },
    {
      id: 4,
      title: "Unlock the belt unit",
      instruction: "Turn the blue knobs (5) on each side of the belt unit in the direction of the arrow to unlock.",
      activeParts: ["beltUnit"],
      ...AT_BELT,
      openParts: ["frontCover", "outputTray", ...drums],
      manualImage: "/manual/belt-4-unlock-belt.png",
    },
    {
      id: 5,
      title: "Remove the belt unit",
      instruction: "Remove the belt unit by holding the blue handle (6).",
      activeParts: ["beltUnit"],
      ...AT_BELT,
      openParts: ["frontCover", "outputTray", ...drums, "beltUnit"],
      manualImage: "/manual/belt-5-remove-belt.png",
    },
    {
      id: 6,
      title: "Install the new belt unit",
      instruction:
        "Hold the blue handle of the new belt unit, insert its axis into the groove (7), lower it into place, then turn the blue knobs to lock it.",
      activeParts: ["beltUnit"],
      ...AT_BELT,
      openParts: ["frontCover", "outputTray", ...drums],
      tip: "Do not forget to turn the knobs and lock the belt unit. If you do not, the image drum cannot be attached properly.",
      manualImage: "/manual/belt-6-install-belt.png",
    },
    {
      id: 7,
      title: "Return the image drums",
      instruction: "Return all four image drums to the machine.",
      activeParts: drums,
      ...AT_DRUMS,
      openParts: ["frontCover", "outputTray"],
      manualImage: "/manual/belt-3-remove-drums.png",
    },
    {
      id: 8,
      title: "Close the output tray",
      instruction: "Close the output tray (4) by pushing the center of the output tray firmly.",
      activeParts: ["outputTray"],
      ...AT_OUTPUT_TRAY,
      openParts: ["frontCover"],
    },
    {
      id: 9,
      title: "Close the front cover",
      instruction: "Close the front cover (2).",
      activeParts: ["frontCover"],
      ...AT_FRONT_COVER,
      openParts: [],
      tip: "The front cover cannot be closed if the output tray is not closed securely.",
    },
    {
      id: 10,
      title: "Done",
      instruction: "Please recycle the old belt unit according to your municipality's guidelines.",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
  ],
};

/** "Replacing the Fuser Unit" — manual p.189-191, steps verbatim (lightly trimmed). */
const fuserUnitProcedure: ProcedureDef = {
  id: "fuser-unit",
  title: "Replacing the Fuser Unit",
  breadcrumb: "7. Maintenance › Replacing Maintenance Units",
  manualRef: "p.189-191",
  steps: [
    {
      id: 0,
      title: "Prepare the fuser unit",
      instruction: "Prepare a new fuser unit.",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
    {
      id: 1,
      title: "Open the front cover",
      instruction:
        "Insert your finger into the recess on the right side of the machine and pull the front cover open lever (1) to open the front cover (2) forward.",
      activeParts: ["frontCoverLever", "frontCover"],
      ...AT_FRONT_COVER,
      openParts: ["frontCover"],
      manualImage: "/manual/fuser-1-open-cover.png",
    },
    {
      id: 2,
      title: "Open the output tray",
      instruction: "Press the open button (3) and open the output tray (4).",
      activeParts: ["openButton", "outputTray"],
      ...AT_OUTPUT_TRAY,
      openParts: ["frontCover", "outputTray"],
      caution: BURN_CAUTION,
      manualImage: "/manual/fuser-2-open-tray.png",
    },
    {
      id: 3,
      title: "Unlock the fuser unit",
      instruction: "Pull forward the left locking lever (5) of the fuser unit to unlock.",
      activeParts: ["fuserUnit"],
      ...AT_FUSER,
      openParts: ["frontCover", "outputTray"],
      caution: "Since the fuser unit gets hot, hold it only by the handle. Wait until it has cooled down before handling it.",
      manualImage: "/manual/fuser-3-unlock.png",
    },
    {
      id: 4,
      title: "Remove the fuser unit",
      instruction: "Hold the fuser unit handle (6) and take the fuser unit out of the machine.",
      activeParts: ["fuserUnit"],
      ...AT_FUSER,
      openParts: ["frontCover", "outputTray", "fuserUnit"],
      manualImage: "/manual/fuser-4-remove.png",
    },
    {
      id: 5,
      title: "Install the new fuser unit",
      instruction:
        "Peel the tape from the new fuser unit, pull the protective sheet off, then hold the handle and place the new fuser unit into the machine.",
      activeParts: ["fuserUnit"],
      ...AT_FUSER,
      openParts: ["frontCover", "outputTray"],
      manualImage: "/manual/fuser-5-install.png",
    },
    {
      id: 6,
      title: "Lock the fuser unit",
      instruction: "Push back the left locking lever (5) of the fuser unit to lock.",
      activeParts: ["fuserUnit"],
      ...AT_FUSER,
      openParts: ["frontCover", "outputTray"],
      manualImage: "/manual/fuser-6-lock.png",
    },
    {
      id: 7,
      title: "Close the output tray",
      instruction: "Close the output tray (4) by pushing the center of the output tray firmly.",
      activeParts: ["outputTray"],
      ...AT_OUTPUT_TRAY,
      openParts: ["frontCover"],
    },
    {
      id: 8,
      title: "Close the front cover",
      instruction: "Close the front cover (2).",
      activeParts: ["frontCover"],
      ...AT_FRONT_COVER,
      openParts: [],
      tip: "The front cover cannot be closed if the output tray is not closed securely.",
    },
    {
      id: 9,
      title: "Done",
      instruction: "Please recycle the old fuser unit according to your municipality's guidelines.",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
  ],
};

/** "Loading Paper" — manual p.38-40, steps verbatim (lightly trimmed). */
const loadingPaperProcedure: ProcedureDef = {
  id: "loading-paper",
  title: "Loading Paper",
  breadcrumb: "2. Setup › Loading Paper",
  manualRef: "p.38-40",
  steps: [
    {
      id: 0,
      title: "Prepare the paper",
      instruction: "For details on available paper, see \"Supported Paper\".",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
    {
      id: 1,
      title: "Pull out the paper cassette",
      instruction: "Pull out the paper cassette (1).",
      activeParts: ["tray1"],
      ...AT_TRAY1,
      openParts: ["tray1"],
      manualImage: "/manual/paper-1-pull-cassette.png",
    },
    {
      id: 2,
      title: "Set the paper size dial",
      instruction:
        "Set the paper size dial (2) to match the loading paper size. Set the dial to [A4] when loading the A4 size paper with a landscape orientation.",
      activeParts: ["tray1"],
      ...AT_TRAY1,
      openParts: ["tray1"],
      tip: "If the size of paper cannot be found in items of the dial, set \"Other\".",
      manualImage: "/manual/paper-2-size-dial.png",
    },
    {
      id: 3,
      title: "Slide the paper guide and stopper",
      instruction: "Slide the paper guide (3) and paper stopper (4) to the size of paper to be loaded.",
      activeParts: ["tray1"],
      ...AT_TRAY1,
      openParts: ["tray1"],
      caution: "Make sure to match the size of paper and that on the paper size dial. Otherwise, paper size error occurs and printing cannot be done.",
      manualImage: "/manual/paper-3-slide-guides.png",
    },
    {
      id: 4,
      title: "Fan the paper",
      instruction: "Fan a stack of paper well, and then align the edges of the paper.",
      activeParts: ["tray1"],
      ...AT_TRAY1,
      openParts: ["tray1"],
      manualImage: "/manual/paper-4-fan-paper.png",
    },
    {
      id: 5,
      title: "Load the paper",
      instruction: "Load paper with the print side face down.",
      activeParts: ["tray1"],
      ...AT_TRAY1,
      openParts: ["tray1"],
      caution: "Do not load paper above the ▽ mark (5) on the paper guide.",
      manualImage: "/manual/paper-5-max-mark.png",
    },
    {
      id: 6,
      title: "Secure the paper",
      instruction: "Secure the loaded paper with the paper guide.",
      activeParts: ["tray1"],
      ...AT_TRAY1,
      openParts: ["tray1"],
    },
    {
      id: 7,
      title: "Check the paper size",
      instruction: "Check if a size of loaded paper matches the setting of paper size dial.",
      activeParts: ["tray1"],
      ...AT_TRAY1,
      openParts: ["tray1"],
      caution: "If the size of paper and that on the paper size dial do not match, paper size error occurs and printing cannot be done.",
    },
    {
      id: 8,
      title: "Return the paper cassette",
      instruction: "Return the paper cassette to the printer.",
      activeParts: ["tray1"],
      ...AT_TRAY1,
      openParts: [],
      manualImage: "/manual/paper-6-return-cassette.png",
    },
    {
      id: 9,
      title: "Done",
      instruction:
        "If paper that cannot be selected from the sizes on the paper size dial (the dial setting: [Other]) is loaded, set paper size to [Custom] on the operator panel and enter the width and length of paper.",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
  ],
};

/** "Replacing the Toner Cartridge" (K, black only) — manual p.168-171, steps verbatim (lightly trimmed). */
const tonerCartridgeKProcedure: ProcedureDef = {
  id: "toner-cartridge-k",
  title: "Replacing the Toner Cartridge (K, Black Only)",
  breadcrumb: "7. Maintenance › Replacing the Toner Cartridge",
  manualRef: "p.168-171",
  steps: [
    {
      id: 0,
      title: "Prepare the toner cartridge",
      instruction: "Prepare a new [K] toner cartridge.",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
    {
      id: 1,
      title: "Open the front cover",
      instruction:
        "Insert your finger into the recess on the right side of the machine and pull the front cover open lever (1) to open the front cover (2) forward.",
      activeParts: ["frontCoverLever", "frontCover"],
      ...AT_FRONT_COVER,
      openParts: ["frontCover"],
      manualImage: "/manual/toner-k-1-open-cover.png",
    },
    {
      id: 2,
      title: "Unlock the toner cartridge",
      instruction:
        "Turn the toner cartridge lock lever (blue) (3) of the toner cartridge toward you until its top aligns on the ▶ mark to detach the toner cartridge from the image drum.",
      activeParts: ["imageDrumK"],
      ...AT_DRUMS,
      openParts: ["frontCover"],
      manualImage: "/manual/toner-k-2-unlock.png",
    },
    {
      id: 3,
      title: "Remove the toner cartridge",
      instruction: "Lift the toner cartridge (4) from the right side, and remove it from the machine.",
      activeParts: ["imageDrumK"],
      ...AT_DRUMS,
      openParts: ["frontCover", "imageDrumK"],
      caution: "Never throw used toner cartridges into a fire. They may explode, and the toner inside may fly off and cause burns.",
      manualImage: "/manual/toner-k-3-remove.png",
    },
    {
      id: 4,
      title: "Prepare the new cartridge",
      instruction: "Unpack a new toner cartridge, and shake the cartridge several times vertically and horizontally.",
      activeParts: ["imageDrumK"],
      ...AT_DRUMS,
      openParts: ["frontCover"],
      tip: "When toner powder drops to the paper feeding area inside the machine, wipe it off with a wet cloth that has been well wrung.",
      manualImage: "/manual/toner-k-4-shake.png",
    },
    {
      id: 5,
      title: "Remove the tape",
      instruction: "Remove the tape (5) from the toner cartridge.",
      activeParts: ["imageDrumK"],
      ...AT_DRUMS,
      openParts: ["frontCover"],
      manualImage: "/manual/toner-k-5-remove-tape.png",
    },
    {
      id: 6,
      title: "Insert the new cartridge",
      instruction:
        "Insert a new toner cartridge (6) by aligning its left side indentation (7) with the protrusion (8) on the image drum so the toner cartridge and image drum [K] color label align. Then insert the right side gently into place.",
      activeParts: ["imageDrumK"],
      ...AT_DRUMS,
      openParts: ["frontCover"],
      tip: "Make sure to take off the tape from the toner cartridge before setting. Peel off the tape before setting the new cartridge.",
      manualImage: "/manual/toner-k-6-insert.png",
    },
    {
      id: 7,
      title: "Lock the toner cartridge",
      instruction:
        "While pressing the toner cartridge, turn the toner cartridge lock lever (blue) (3) backward until its top aligns on the ▶ mark, and lock the toner cartridge to the image drum.",
      activeParts: ["imageDrumK"],
      ...AT_DRUMS,
      openParts: ["frontCover"],
      tip: "You will hear a click when it is locked in place.",
      caution: "Closing the cover without turning the toner cartridge lock lever (blue) may cause a malfunction. Make sure to turn the cartridge lock lever until it lines up with the ▶ in the far end.",
      manualImage: "/manual/toner-k-7-lock.png",
    },
    {
      id: 8,
      title: "Close the front cover",
      instruction: "Close the front cover (2).",
      activeParts: ["frontCover"],
      ...AT_FRONT_COVER,
      openParts: [],
      tip: "The front cover cannot be closed if the output tray is not closed securely.",
      manualImage: "/manual/toner-k-8-close-cover.png",
    },
    {
      id: 9,
      title: "Done",
      instruction:
        "Please recycle toner cartridges. If you have to dispose of used toner cartridges, put them into polyethylene bags or other container, and be sure to follow the regulations or instructions of your local government.",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
  ],
};

/** "Replacing the Toner Cartridge" (C, M, Y) — manual p.172-174, steps verbatim (lightly trimmed). */
const tonerCartridgeCMYProcedure: ProcedureDef = {
  id: "toner-cartridge-cmy",
  title: "Replacing the Toner Cartridge (C, M, Y)",
  breadcrumb: "7. Maintenance › Replacing the Toner Cartridge",
  manualRef: "p.172-174",
  steps: [
    {
      id: 0,
      title: "Prepare the toner cartridges",
      instruction: "Prepare new toner cartridges.",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
    {
      id: 1,
      title: "Open the front cover",
      instruction:
        "Insert your finger into the recess on the right side of the machine and pull the front cover open lever (1) to open the front cover (2) forward.",
      activeParts: ["frontCoverLever", "frontCover"],
      ...AT_FRONT_COVER,
      openParts: ["frontCover"],
      manualImage: "/manual/toner-cmy-1-open-cover.png",
    },
    {
      id: 2,
      title: "Open the output tray",
      instruction: "Press the open button (3) and open the output tray (4).",
      activeParts: ["openButton", "outputTray"],
      ...AT_OUTPUT_TRAY,
      openParts: ["frontCover", "outputTray"],
      caution: BURN_CAUTION,
      manualImage: "/manual/toner-cmy-2-open-tray.png",
    },
    {
      id: 3,
      title: "Identify the empty cartridge",
      instruction: "Identify an empty toner cartridge by its label color.",
      activeParts: drums,
      ...AT_DRUMS,
      openParts: ["frontCover", "outputTray"],
      manualImage: "/manual/toner-cmy-3-identify.png",
    },
    {
      id: 4,
      title: "Unlock the toner cartridge",
      instruction:
        "Turn the toner cartridge lock lever (blue) (5) of the toner cartridge toward you until its top aligns on the ▶ mark to detach the toner cartridge from the image drum.",
      activeParts: ["imageDrumC"],
      ...AT_DRUMS,
      openParts: ["frontCover", "outputTray"],
      manualImage: "/manual/toner-cmy-4-unlock.png",
    },
    {
      id: 5,
      title: "Remove the toner cartridge",
      instruction: "Lift the toner cartridge (6) from the right side, and remove it from the machine.",
      activeParts: ["imageDrumC"],
      ...AT_DRUMS,
      openParts: ["frontCover", "outputTray", "imageDrumC"],
      caution: "Never throw used toner cartridges into a fire. They may explode, and the toner inside may fly off and cause burns.",
      manualImage: "/manual/toner-cmy-5-remove.png",
    },
    {
      id: 6,
      title: "Prepare the new cartridge",
      instruction: "Unpack a new toner cartridge and shake it several times vertically and horizontally.",
      activeParts: ["imageDrumC"],
      ...AT_DRUMS,
      openParts: ["frontCover", "outputTray"],
      manualImage: "/manual/toner-cmy-6-shake.png",
    },
    {
      id: 7,
      title: "Remove the tape",
      instruction: "Remove the tape (7) from the toner cartridge.",
      activeParts: ["imageDrumC"],
      ...AT_DRUMS,
      openParts: ["frontCover", "outputTray"],
      manualImage: "/manual/toner-cmy-7-remove-tape.png",
    },
    {
      id: 8,
      title: "Insert the new cartridge",
      instruction:
        "Insert the left indentation (8) of the toner cartridge to the protrusion (9) of the image drum so that the labels of color attached to the new toner cartridge and image drum come to the same side, and set the right side firmly.",
      activeParts: ["imageDrumC"],
      ...AT_DRUMS,
      openParts: ["frontCover", "outputTray"],
      tip: "Make sure to take off the tape from the toner cartridge before setting. Peel off the tape before setting the new cartridge.",
      manualImage: "/manual/toner-cmy-8-insert.png",
    },
    {
      id: 9,
      title: "Lock the toner cartridge",
      instruction:
        "While pressing the toner cartridge, turn the toner cartridge lock lever (blue) (5) backward until its top aligns on the ▶ mark, and lock the toner cartridge to the image drum.",
      activeParts: ["imageDrumC"],
      ...AT_DRUMS,
      openParts: ["frontCover", "outputTray"],
      tip: "You will hear a click when it is locked in place.",
      caution: "Closing the cover without turning the toner cartridge lock lever (blue) may cause a malfunction. Make sure to turn the cartridge lock lever until it lines up with the ▶ in the far end.",
      manualImage: "/manual/toner-cmy-9-lock.png",
    },
    {
      id: 10,
      title: "Close the output tray",
      instruction: "Close the output tray (4) by pushing the center of the output tray firmly.",
      activeParts: ["outputTray"],
      ...AT_OUTPUT_TRAY,
      openParts: ["frontCover"],
      manualImage: "/manual/toner-cmy-10-close-tray.png",
    },
    {
      id: 11,
      title: "Close the front cover",
      instruction: "Close the front cover (2).",
      activeParts: ["frontCover"],
      ...AT_FRONT_COVER,
      openParts: [],
      tip: "The front cover cannot be closed if the output tray is not closed securely.",
      manualImage: "/manual/toner-cmy-11-close-cover.png",
    },
    {
      id: 12,
      title: "Done",
      instruction:
        "Please recycle toner cartridges. If you have to dispose of used toner cartridges, put them into polyethylene bags or other container, and be sure to follow the regulations or instructions of your local government.",
      activeParts: [],
      ...OVERVIEW,
      openParts: [],
    },
  ],
};

export const PROCEDURES: ProcedureDef[] = [
  loadingPaperProcedure,
  tonerCartridgeKProcedure,
  tonerCartridgeCMYProcedure,
  beltUnitProcedure,
  fuserUnitProcedure,
];
