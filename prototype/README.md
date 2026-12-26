# RFace prototype pages

Every page here is one self-contained HTML file: open it in a desktop browser and load inputs with its file pickers. Nothing is uploaded anywhere.

Each trial added a new page next to the old ones instead of changing them, so this folder is a record of the whole development. The trial reports in [`diagnostics/`](diagnostics/) say what each page was built to test and what its checks showed. The full story is in [`../docs/HISTORY.md`](../docs/HISTORY.md).

## Start here

| Page | What it is |
|---|---|
| [studio_workflow.html](studio_workflow.html) | **Current studio**, Workflow Studio 0.7 (Trial 32). Paint materials on a full body, align portraits, build the expression library, and sequence global and regional (eyes, brows, mouth) performances. Saves an editable v3 project. Needs a GLB body and portraits. |
| [index.html](index.html) | **First lab**, v0.1 to v0.1.3c. Projects up to three portraits onto a selectable procedural head and crossfades between them. Runs with no inputs at all. How to use it: [INDEX_LAB_GUIDE.md](INDEX_LAB_GUIDE.md). |
| [portable_authoring.html](portable_authoring.html) | Trial 13. Turns a lab project into a portable `rface.actor.v1` file for [`../runtime/player.html`](../runtime/player.html). |
| [hair_lab.html](hair_lab.html) | **Hair Lab** 0.10. Choose the hair a head grows, then style it. Strands are simulated, so they fall, swing and blow. Runs with no inputs. Report: [Hair_01_Type_First_Hair.md](diagnostics/Hair_01_Type_First_Hair.md). Checks: `node prototype/checks/hair_lab.check.js` (needs Playwright). |
| [clothing_lab.html](clothing_lab.html) | **Clothing Lab**. Choose a fabric, cut it, then wear it, in up to four layers. Cloth is simulated and can get wet, dirty and worn. Report: [Clothing_01_Fabric_and_Cut.md](diagnostics/Clothing_01_Fabric_and_Cut.md). Checks: `node prototype/checks/clothing_lab.check.js` and `cloth_core.check.js`. |
| [figure_lab.html](figure_lab.html) | **Figure Lab**. Hair and clothes together on one moving figure, with levels of detail and a crowd. Report: [Figure_01_Hair_and_Clothes.md](diagnostics/Figure_01_Hair_and_Clothes.md). Checks: `node prototype/checks/figure_lab.check.js`. Both pages are built: edit `src/` or `hair_lab.html`, then run `python3 prototype/tools/build_labs.py`. |

## Inputs the pages expect

- **GLB body:** an untextured, normalized GLB, at most 16 MiB. The studios were built around the private Tripo "Model 1" and have not been tried on another body.
- **Portraits:** PNG or JPEG named after the expression. `authored` and `neutral` are required. Each extra expression can have a photographic file (`smile.png`) and an authored one (`authored_smile.png`). Names are lower case letters, digits, `_` and `-`.
- **Projects and actors:** JSON files that earlier pages save. Each page says which kind it opens.

## Every page, oldest first

These pages are kept exactly as their trial tested them, because several trial reports record checksums of the files. The two exceptions are `studio_workflow.html` and `portable_authoring.html`, which were reformatted for reading in December 2026 without changing what they do. Their tested versions are in the git history.

| Page | Trial | What it adds | Opens |
|---|---|---|---|
| [index.html](index.html) | v0.1 to v0.1.3c | Three portrait slots, per-portrait alignment and landmarks, procedural Heads 001, 002, 003 and 003R, UV baking with coverage. | Portraits, or nothing |
| [performance_lab.html](performance_lab.html) | 07 | Extra photo states, timed crossfades and cuts, sequence export. | Project from index.html, extra portraits |
| [performance_lab_skin.html](performance_lab_skin.html) | 09A | Editable authored and photo fallback skin palettes. | Same as above |
| [performance_lab_surface.html](performance_lab_surface.html) | 10 | Per-portrait source outlines, feathered exclusion, optional banded shading. | Same as above |
| [portable_authoring.html](portable_authoring.html) | 13 | Exports the portable actor file for the runtime. | Same as above |
| [studio.html](studio.html) | Studio 01 | Visual sequencer: expression thumbnails and keyframe cards instead of hand-edited JSON. | Portable actor or source project |
| [studio_color.html](studio_color.html) | 17 | Reversible complexion grading (Studio 0.2). | Portable actor or source project |
| [external_projection.html](external_projection.html) | 20 | Projects portraits straight onto an external GLB body. | GLB, portraits |
| [material_studio.html](material_studio.html) | 21 | Per-triangle material regions with brush painting, mirror, undo. | GLB, portraits |
| [surface_studio.html](surface_studio.html) | 22 | Procedural garment trims and bands within material regions. | GLB, portraits |
| [author_studio.html](author_studio.html) | 23 | Free surface painting and paired landmarks (Studio 0.3). | GLB, portraits |
| [studio_fullbody.html](studio_fullbody.html) | 24 | All of the above in one tabbed studio with a complete project file (Studio 0.4). | GLB, portraits, project |
| [studio_paired.html](studio_paired.html) | 25 | Paired authored and photographic expressions (Studio 0.5). | GLB, portraits, project |
| [studio_timing.html](studio_timing.html) | 26 | Interlaced timing auditions with separate authored and photo clocks. | GLB, portraits, project |
| [head_uv_preview.html](head_uv_preview.html) | 27 | Plays a full-head UV actor with no photos or projection. | Private Trial 27 UV actor |
| [absolute_card_player.html](absolute_card_player.html) | 30B | One skin canvas plus whole-face cards swapped live. | Private compact card actor |
| [regional_card_player.html](regional_card_player.html) | 30C | Separate eyes and mouth regions over the face cards. | Private compact card actor |
| [regional_author.html](regional_author.html) | 30D | Editable region masks and five regional tracks. | Private compact card actor, recipe |
| [studio_consolidated.html](studio_consolidated.html) | 31 | Full-body studio with live head cards and regional tracks (Studio 0.6). | GLB, portraits, project |
| [studio_workflow.html](studio_workflow.html) | 32 | Mode toolbar, guidance, regional overview, keyboard shortcuts (Studio 0.7). | GLB, portraits, project |
| [hair_lab.html](hair_lab.html) | Hair 01 | Simulated 3D hair built from hair type, length and cut, then styled (parting, tails, braids, buns). | Nothing |
| [clothing_lab.html](clothing_lab.html) | Clothing 01 | Simulated clothes from fabric, cut and how they are worn. | Nothing |
| [figure_lab.html](figure_lab.html) | Figure 01 | Hair and clothes together on one moving figure. | Nothing |

## Keyboard shortcuts in the current studio

- **Space:** play or pause (when no text field or control has focus).
- **Escape:** pause.
- **Ctrl+S or Cmd+S:** save the project once something is loaded.
