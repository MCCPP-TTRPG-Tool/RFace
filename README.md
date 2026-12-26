# RFace

RFace is a browser-based lab for giving low-poly 3D characters photographic faces. You line up portraits (an illustrated "authored" face and photographic expressions of the same fictional person) with a head or body mesh, bake them onto it, and then animate between expressions: crossfades, hard cuts, and separate timing for eyes, brows and mouth.

The look it is after is the uncanny swing between an iconic illustrated face and a familiar photographic one, inspired by how Siren (PS2) photographed its actors' expressions. It is an original workflow, not a recreation of that game's code or assets. No AI runs inside RFace, and nothing is sent anywhere: every page works on local files in your browser.

RFace is a prototype. It is one of the Rodaycia-era prototypes that will feed the CommonGround studio study, so it shows what a facial-authoring capability could look like rather than a finished tool.

## Run it

There is nothing to install or build. Each tool is a single HTML file.

1. Clone or download the repository.
2. Open a page from `prototype/` in a desktop browser (the trials were tested in Chromium, so Chrome or Edge is the safe choice). Double-clicking the file is enough.
3. Load your inputs with the file pickers on the page.

Which page to open:

| You want to | Open | You need |
|---|---|---|
| Try RFace with nothing but this repo | `prototype/index.html` (the first lab) | Nothing. It starts with built-in diagnostic drawings and its own procedural heads. Your own `authored.png`, `neutral.png` and `smile.png` work too. |
| Use the current studio | `prototype/studio_workflow.html` (Workflow Studio 0.7) | An untextured, normalized GLB body (it was tuned on the private "Model 1" from Tripo) and portraits named `authored.png` and `neutral.png`, plus pairs such as `smile.png` and `authored_smile.png` for each extra expression. |
| Try simulated 3D hair | `prototype/hair_lab.html` (Hair Lab 0.10) | Nothing. Pick a hair type, length and cut, then style it. |
| Try simulated clothes | `prototype/clothing_lab.html` (Clothing Lab) | Nothing. Pick a fabric, cut it, then wear it. |
| See hair and clothes together | `prototype/figure_lab.html` (Figure Lab) | Nothing. Both sets of controls on one moving figure. |
| Play a finished actor without any source photos | `runtime/player.html` | A portable actor file (`rface.actor.v1` JSON) exported from `prototype/portable_authoring.html`. |

Generated reference portraits of two fictional adults are kept in [`reference-archive/rodaycian-portraits/`](reference-archive/rodaycian-portraits/README.md). Their file names use dashes (`authored-smile.png`), so copy and rename them to the names above before loading them into a studio. The GLB body and the prepared actor assets were never committed and stay private.

## What is in the repository

```text
RFace/
├── prototype/                 The tools. One self-contained HTML page per trial.
│   ├── studio_workflow.html     Current studio (Trial 32).
│   ├── index.html               First lab (v0.1), runs with no inputs.
│   ├── portable_authoring.html  Exports actors for the runtime.
│   ├── hair_lab.html            Hair type, cut and styling with simulated strands.
│   ├── clothing_lab.html        Fabric, cut and layers with simulated cloth. Built from src/.
│   ├── figure_lab.html          Hair and clothes on one moving figure. Built from both labs.
│   ├── src/                     Sources of the two built pages; run tools/build_labs.py after a change.
│   ├── checks/                  Checks that can be re-run (Hair, Clothing and Figure Labs).
│   ├── ...                      Earlier trial pages, kept as they were tested.
│   ├── diagnostics/             One report per trial: what was built, what was tested, what was left open.
│   ├── README.md                Guide to every page.
│   └── VALIDATION.md            Checks for the v0.1 lab.
├── runtime/                   The "player" side: plays a baked actor with no authoring code.
│   ├── runtime.js               Loads and validates an actor file, samples a sequence, composes a texture on the CPU.
│   ├── gpu.js                   The same composition as a WebGL2 shader.
│   ├── player.html              CPU preview player.
│   ├── gpu_player.html          WebGL2 preview player.
│   └── ASSET_CONTRACT.md        The actor file format and the blend maths.
├── integration/               Opt-in experiment that puts an RFace actor on the player figure in RTraverse's Spike lab.
├── heads/                     The v0.1 lab's procedural heads as OBJ files, with UV diagrams and notes.
├── reference-archive/         The generated reference portraits.
├── research/                  The five foundational studies and the briefs that led to the first build.
└── docs/HISTORY.md            The full trial-by-trial development log.
```

[`prototype/README.md`](prototype/README.md) lists every page, what it does, which trial it came from and what it needs.

## How it works, in one pass

1. **Projection.** Each portrait gets its own alignment: position, scale, rotation, a few clicked landmarks (eyes, nose, mouth corners, chin) and optional areas to leave out. The page draws the mesh and samples the portrait onto its surface, keeping a coverage value so areas the photo never saw fall back to a skin colour instead of smeared pixels.
2. **Expression library.** Every capture becomes a baked map. Authored and photographic versions of the same expression are paired.
3. **Performance.** A timeline of keys picks an expression and a photo influence (0 is fully authored, 1 is fully photographic). In the later studios the eyes, brows and mouth can run on their own tracks with their own masks.
4. **Blending.** All mixing happens in linear light and is converted back to sRGB at the end. The exact formula is in [`runtime/ASSET_CONTRACT.md`](runtime/ASSET_CONTRACT.md).
5. **Saving.** Studios save an editable project (JSON with the model and image bytes inside it). `portable_authoring.html` exports a compact actor that the runtime can play without the source photos.

## Checks

The integration adapter has a Node test that needs no packages:

```sh
node integration/test_spike_adapter.js
```

It prints sixteen named checks, all `true`, and exits with code 0. The browser checks for each trial were run with Playwright during that trial. Their results are recorded in `prototype/diagnostics/`, but the test scripts themselves were never committed.

## Where it stands

- Trials 01 to 32 are done. The current studio is Workflow Studio 0.7 (Trial 32), which waits on the creator's own usability review.
- No second, different body model has been tried yet, so nothing shows that registration, UVs, materials and regional masks carry over from Model 1. Integrated multi-view baking, skin continuity at the scalp and temples, and runs of the WebGL2 and Spike paths on real hardware are also still open.
- Each trial report in `prototype/diagnostics/` ends with what that trial left open.

## About the older pages

Every trial built a new page next to the old one instead of changing it, and several trial reports record checksums of the exact files they tested. So the earlier pages are kept byte-for-byte as they were tested, even where a later page replaces them. In the December 2026 legibility pass only the code that is still current was reformatted for reading: `prototype/studio_workflow.html`, `prototype/portable_authoring.html`, `runtime/` and `integration/`. Their behaviour is unchanged, and the exact files that Trials 13 to 15B and 32 tested (listed in docs/HISTORY.md) are in the git history.
