# 931-BL Interactive Printer Viewer

An interactive 3D maintenance guide for the **Noritsu 931-BL** printer, built with
React, TypeScript, and Three.js (`@react-three/fiber` + `@react-three/drei`).
Instead of flipping through a PDF manual, the viewer walks through each
maintenance procedure step by step, highlighting and opening the real part in
3D as it goes.

## What it does

- **Step-by-step guided procedures** — each maintenance task (e.g. replacing a
  toner cartridge, clearing the belt unit) is broken into numbered steps, taken
  directly from the printer's own user manual. Each step highlights the part it
  refers to and moves the camera to frame it.
- **Real 3D geometry** — the cabinet, front cover, output tray/hood, drum,
  toner cartridges, fuser, and belt unit are rendered from real GLB models of
  this exact printer, not generic placeholders.
- **Free exploration** — any part can also be clicked directly to open/close it
  outside of the guided script, independent of which step is active.
- **X-ray / exploded view** — a slider fades the outer shell to reveal the
  mechanism inside; an "exploded" toggle pulls every part apart at once for an
  overview.
- **Real reference photos in 3D** — selecting a part opens an in-scene detail
  card (anchored to the part itself, not a fixed screen overlay) with its
  manual description and, where available, an actual photo of that part taken
  from the client's own physical unit.
- **Data-driven procedure/part definitions** — `src/data/procedure.ts` defines
  every part (`PartDef`) and procedure (`ProcedureDef`) declaratively, so new
  maintenance tasks or parts can be added without touching the rendering code.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) for dev server/build
- [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) — React renderer
  for Three.js
- [@react-three/drei](https://github.com/pmndrs/drei) — helpers (`useGLTF`,
  `OrbitControls`, `Html`, `Grid`, etc.)
- [@react-spring/three](https://www.react-spring.dev/) — animation

## Project structure

```
src/
  App.tsx                 top-level state: active procedure/step, selection,
                           hover, x-ray level, exploded toggle, manual-open set
  components/
    Scene.tsx              Canvas setup, camera rig, lighting, renders all Parts
    Part.tsx                one printer part: real GLB model or placeholder
                             primitive, hover/select highlighting, in-3D info card
    Sidebar.tsx             step list / parts list navigation
    StepDetail.tsx          current step's instruction text and controls
    StatusBar.tsx           x-ray slider, exploded toggle, close-all button
    TopBar.tsx              procedure switcher
    ErrorBoundary.tsx        catches rendering errors in the 3D scene
  data/
    procedure.ts            PARTS, PART_LIST and PROCEDURES — all part/step
                             definitions, scales, positions, camera presets
  types.ts                  PartDef / StepDef / ProcedureDef shapes
public/
  models/*.glb              real GLB meshes for cabinet/door/hood/drum/toner/
                             fuser/belt
  reference-photos/*.jpg     real photos of the client's physical unit, shown
                             in each part's in-3D info card
```

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build      # type-check (tsc -b) and build for production
npm run lint        # oxlint
```

## Notes on the 3D assets

The GLB models and reference photos under `public/` are real assets specific
to this printer (the client's own existing 3D asset bundle, and real photos of
their physical unit) — they are included so the viewer renders faithfully, not
as generic sample content.
