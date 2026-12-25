# RFace development history

The full trial-by-trial log, moved here from the top-level README in the December 2026 legibility pass. Entries are unchanged apart from link paths. Newest entries are at the bottom. For what RFace is and how to run it, see the [README](../README.md).

Original opening line: Standalone photographic facial-authoring program and research project. No runtime AI dependency, production changes or selected dependencies. Goal: implement an original accessible workflow inspired by Siren's photographic facial performance, not recreate proprietary PS2 code.

## Historical evidence — initial study
- [Siren Maniacs: facial capture](https://forbidden-siren.ru/index/siren_maniacs_face_capture/0-179): original game photographed expressions separately from body/costume, stabilized actors' heads, retained full-face rather than mirrored half-face textures.
- [Siren Maniacs: character creation](https://forbidden-siren.ru/index/siren_character_creation/0-178): eight-camera simultaneous surrounding photography, textures applied to models matching performers' physiques.
- [Isao Takahashi interview](https://forbidden-siren.ru/index/siren_maniacs_isao_takahashi_interview/0-152): confirms full-face expression textures and individualized performance.
- [Siren 2 Maniacs: Creating the Characters](https://forbidden-siren.ru/index/siren_2_maniacs_creating_the_characters/0-283): sequel explicitly documents texture blending combined with jaw-bone motion, 22 basic expression cuts plus two standby, two insertion and additional cutscene cuts. Do not attribute exact count or jaw system to original without further evidence.
- [Siren 2 Maniacs: unique methods](https://forbidden-siren.ru/index/siren_2_maniacs_the_unique_methods_that_breathe_life_into_the_characters/0-281): continuity of photographic methodology across titles.
- [Original making-of transcript](https://gamefaqs.gamespot.com/ps2/918848-siren/faqs/29652): secondary fan transcription of contemporary documentary.
- [Original making-of capture footage](https://www.youtube.com/watch?v=ac3kE8j1r7k): located, not watched in this pass.

The original PS2 game's exact expression texture packing, texture dimensions, blend equations, update rate, region masks, speech control and mesh deformation remain unknown. The sources are translated production accounts, not engine code. Eight-camera body capture does not prove eight cameras per expression. User's paraphrase of a modern Unreal recreation describes two photographs UV-mapped to a low-poly head, sprite sheet and crossfade; video not independently identified or inspected. This is a plausible modern analogue, not proof of PS2 implementation.

## First proposed experiment
Start from one existing original UV-unwrapped head, not automatic face reconstruction. Use two consenting or synthetic actor photos (neutral and smile), same camera, fixed head pose and lighting. Manually mark landmarks; warp/project both into identical UV coordinates; maintain asymmetry and mark unseen/uncertain surface coverage. Preview texture A/B and linear crossfade on same rotating head, with fixed geometry. Test double lips/eyes, seams, baked illumination and side views. Then compare a synchronized jaw joint and optional localized registration/warp. Export original mesh, expression maps, correspondence metadata and preview settings. No sprite-sheet requirement: separate textures, atlas and texture array are storage alternatives. No proprietary images/assets. All tests NOT_RUN.

## Research roadmap
01 historical reconstruction; 02 landmarks and geometry; 03 detection; 04 parametric heads; 05 single-view reconstruction; 06 multi-view; 07 camera calibration; 08 UV projection; 09 asymmetry; 10 texture fusion; 11 expression registration; 12 texture animation; 13 hybrid jaw/eyes; 14 synthetic actor consistency; 15 population scale; 16 memory/performance; 17 dependency/license audit; 18 architecture; 19 ArtKit/RGen/RTraverse integration; 20 prototype commission. Prioritize first two-texture proof before building complex automation. All proposals subject to creator review.

## Active five-study commission
The earlier twenty-topic roadmap is a backlog, not the active sequence. Creator approved five studies before software work.

| Study | Status |
|---|---|
| [01 Historical reconstruction](../research/Study_01_Historical_Reconstruction.md) | Archived; six proposed tests NOT_RUN |
| [02 Photographic registration and projection](../research/Study_02_Photographic_Registration_and_Projection.md) | Archived; F07–F14 proposed, NOT_RUN |
| [03 Photographic expression animation](../research/Study_03_Photographic_Expression_Animation.md) | Archived; F15–F22 proposed, NOT_RUN |
| [04 Hybrid facial representation](../research/Study_04_Hybrid_Facial_Representation.md) | Archived; F23–F31 proposed, NOT_RUN |
| [05 Experimental software](../research/Study_05_Experimental_Software.md) | Archived; implementation gates G0–G6, NOT_RUN |

Creator direction: folder-based images projected onto an existing head; investigate authored base faces with photographic overlays/replacement and expression transitions, including ambiguous visible thinking behavior. Synthetic irregularities may be artistically useful, but establish a controlled baseline first. No implementation until research review.

## Research completion and next action
All five foundational studies archived. 31 proposed experiments, zero executed; no software implemented. Read [prototype commission](../research/PROTOTYPE_COMMISSION.md) and Study 05 before approving any build. Recommended candidate: local browser-based Three.js laboratory, pinned version to be tested; bundled original head, two photographs, manual camera alignment, actual UV baking with coverage, independent expression and photographic influence controls. No production changes or runtime integration. Await creator authorization.

## Implementation update — v0.1 alpha
Creator authorized implementation. A limited standalone [prototype](../prototype/index.html) is committed; see [launch instructions](../prototype/INDEX_LAB_GUIDE.md) and [actual validation](../prototype/VALIDATION.md). Eight core checks passed in JS isolate; browser and photographic trial not executed. Custom GLB and several original commission requirements deferred. No runtime integration. Earlier no-implementation statements describe historical research phase only. Full commission remains open.

## v0.1.1 alpha
Three independent source slots: optional authored portrait, neutral and expression. Separate projection settings and UV maps, authored/photographic comparison, transient photo performance envelope, settings recipe and self-contained working-image project export/reload implemented. 12 additional core and 7 mocked-interface checks passed. Same procedural mesh, custom geometry import and actual browser/photo validation still outstanding. See prototype README and VALIDATION. No production integration.

## v0.1.2 alpha
Local registration pass: six manually clicked photo targets, bounded Gaussian inverse sampling correction, independent width/height, convex-hull source outline, source exclusion circles, copy/reset alignment, synchronized endpoints and schema-3 persistence. 11 new core and 8 mocked interface assertions passed. Actual portrait trial remains blocked pending inputs; real browser and persistence untested. Same mesh; no GLB or production integration. Next: controlled three-portrait trial before further geometry/architecture work.

## Actor trial and next anatomy pass
[Trial 02 — Actor 001](../prototype/diagnostics/Trial_02_Actor_001.md) executed with three supplied generated portraits through reproduced Node core; browser and artistic acceptance outstanding. Supersedes earlier note that all actual portrait inputs are unavailable. [Head 002 construction brief](../research/HEAD_002_CONSTRUCTION_BRIEF.md) defines v0.1.3 geometry, anchors, UVs, deliverables and controlled comparison against preserved Head 001. Brief archived; mesh construction and H002-G0–G6 NOT_RUN. Custom import is a separate optional extension. No user images committed or production integration.

## v0.1.3 alpha — anatomy candidate
Original [Head 002](../heads/Head_002_Anatomical/notes.md) built and selectable alongside preserved Head 001; 6,048 triangles, 17 semantic anchors, separate ear/neck charts, schema4. [Trial 03](../prototype/diagnostics/Trial_03_Head_Comparison.md) executed offline with Actor 001, same-input and alternate coarse fit. Improved profile anatomy but preliminary frontal criterion failed. Head 001 remains default. Revise candidate before feature-aware transitions. Browser not run; no photos committed, no integration.

## v0.1.3b — Head 003
[Refined candidate](../heads/Head_003_Refined/notes.md) selectable alongside two preserved controls. [Trial 04](../prototype/diagnostics/Trial_04_Head_003.md) actual Actor 001 offline results show improved front fit over 002, unresolved jaw/neck and lateral texture fallback. 15 core, 9 mock assertions passed; browser outstanding. Next recommended: external original UV mesh import and source coverage controls, not another unbounded procedural geometry pass. No user images committed.

## Surface-first research
[Supplemental Siren frame analysis](../research/SUPPLEMENT_Siren_Frame_Analysis.md) and [Trial 05](../prototype/diagnostics/Trial_05_Surface_First.md). Four Head 003 relief variants, identical topology/UV/frontal positions, fixed texture and rebake lanes, 252 offline render frames. Reducing eye/lip relief retains photographic features; removing nose volume harms profile; frontal ghosting unchanged. Tripo 004A export pending. No application change, no user assets committed.

## v0.1.3c — Creator-directed correction
[Head 003R](../heads/Head_003R_Rounded/notes.md) is selectable as anatomical-v3: higher ears, softened nose, rounded jaw/chin; based on Trial 05 C, unchanged topology/UVs. 24 offline renders with Actor 001; browser untested. Previous heads preserved. No images committed.

## Performance laboratory 0.1
Creator approved Head 003R as experimental baseline. [Standalone performance lab](../prototype/performance_lab.html) supports additional photo states, timed full-face crossfades, cuts, independent influence and sequence export. [Trial 07](../prototype/diagnostics/Trial_07_Performance_Sequencing.md): exact HTML tested via set_content in real Chromium, 14/14 assertions; file navigation blocked, main editor not retested. New expressions pending; [capture brief](../research/ACTOR_001_EXPRESSION_CAPTURE.md). No existing geometry, production or image commits.

## Trial 08 — texture-only articulation
[Trial 08](../prototype/diagnostics/Trial_08_Texture_Only_Articulation.md) executed in actual Chromium with three new matching Actor 001 images. Blink and open/rounded vowel states readable front, ghosting and side coverage limitations remain. Temporary 8° weighted jaw proxy compared, not integrated. 313 diagnostic renders, no HTTP or page errors; no source images committed. Main app and approved Head 003R unchanged. Next: intermediate captures and coverage controls.

## Trial 09A — skin continuity and artistic direction
Creator clarified that deliberate uncanny transformation between iconic illustration and a familiar photographic face is the goal, not photorealism; expressive clarity and visual coherence matter. [Skin continuity lab](../prototype/performance_lab_skin.html) adds editable authored/photo fallback palettes and preserves original mode. [Trial 09A](../prototype/diagnostics/Trial_09A_Skin_Continuity.md): seven real-browser checks passed; front neck/ear contrast reduced, side background contamination remains. Head 003R unchanged. Intermediate captures still needed for Trial 09B. No user images committed.

## Trial 09B — intermediate captures
[Trial 09B](../prototype/diagnostics/Trial_09B_Intermediate_Captures.md) executed in real Chromium with supplied half-blink and parted-mouth portraits. Seven photographic states, 370 diagnostic panels; five comparison/playback checks passed. Captured midpoints convey lid closure and lip separation more clearly than endpoint dissolve, while hybrid transformation retained. Keep both methods as artistic options. Next: source contour/background exclusion and fallback material continuity, not more geometry. No code or portrait commits.

## Trial 10 — surface continuity
[Surface laboratory](../prototype/performance_lab_surface.html) adds editable actor-specific source polygons, feathered exclusion, rebake and optional fixed-world four-band shading. [Trial 10](../prototype/diagnostics/Trial_10_Surface_Continuity.md): nine checks pass in Chromium; visible gray jaw contamination substantially reduced, seven photo states preserved, 156 diagnostic renders. Reduced coverage is intentional; no inferred side imagery. Geometry unchanged, previous labs retained. Creator review pending; no source images committed.

## Trial 11 — presentation and viewing scale
[Trial 11](../prototype/diagnostics/Trial_11_Presentation_and_Viewing_Scale.md): fresh 64/128/256/512² bakes, four native pixel sizes, lighting/influence and cadence comparison, 395 offline Chromium renders. 256² recommended provisional baseline; expression detail weaker at 48px bust and difficult at 24px. Not a gameplay or observer benchmark. Next: clothed contextualized character presentation, actual head screen size. No code, geometry or user image commits.

## Trial 12 — character in context
[Trial 12](../prototype/diagnostics/Trial_12_Character_in_Context.md): same Head 003R and expression library on original provisional clothed body with hair and courtyard, native close/conversation/full figure framing, 150 actual Chromium renders. Head unchanged and isolated atlas remap pixel-exact in tested case. Creator review pending; context assets not canon. Next recommended: portable performance asset contract and minimal independent player. Report/index only committed; source images excluded.

## Trial 13 — portable facial performance
[Portable authoring](../prototype/portable_authoring.html) exports prepared actor JSON; [runtime contract](../runtime/ASSET_CONTRACT.md), [runtime module](../runtime/runtime.js) and [independent player](../runtime/player.html) consume baked textures/coverage and sequence data without source photos or projection. [Trial 13](../prototype/diagnostics/Trial_13_Portable_Performance.md): 19 browser checks passed, 14 texture samples and 5 rendered canvases byte-exact to authoring, Node smoke test passed. Actor asset delivered privately, no textures committed. CPU diagnostic only; GPU, Spike and production integration outstanding. Previous labs preserved.

## Trial 14 — shader consumer
[WebGL2 module](../runtime/gpu.js), [experimental GPU player](../runtime/gpu_player.html), [Trial 14 report](../prototype/diagnostics/Trial_14_Shader_and_Runtime.md). Actual GLSL ES shaders verified in native Mesa llvmpipe software OpenGL; 15 atlas samples within one channel code value, 1/4/16/64 shared-asset copies rendered. Chromium context unavailable; browser wrapper and hardware performance unverified. No production or actor texture commits. Next: real WebGL2 hardware check and bounded Spike adapter investigation.

## Trial 15 — opt-in Spike integration candidate
[Source audit and local test instructions](../integration/TRIAL_15_SPIKE.md), [adapter](../integration/spike_adapter.js), [optional page builder](../integration/build_spike_trial.js), [mock tests](../integration/test_spike_adapter.js). Actual RTraverse r128 source audited; 16 lifecycle mock and 9 static transform checks passed. Real Three.js/WebGL2 draw, CLI filesystem execution and Spike simulation comparison NOT_RUN. No modifications to RTraverse or user assets. Run optional page on hardware and verify appearance/lifecycle before production integration.

## Trial 15B — hardware acceptance checkpoint
[Native adapter shader validation and local instructions](../integration/TRIAL_15B_HARDWARE_CHECK.md), [hardware check page](../integration/hardware_check.html). Actual adapter GLSL ES 100-style shaders compiled/executed in native Mesa OpenGL ES 3.2 software renderer: 15 CPU-reference atlas comparisons within one RGB code value, zero GL errors. Chromium WebGL2 still unavailable. Standalone real Three.js test page prepared, syntax checked only; live Spike and hardware validation outstanding. No RTraverse or actor asset changes. Next step is creator-side hardware report and visual check, not further feature expansion.

## RFace Studio 0.1 — visual sequencing
[Studio](../prototype/studio.html) replaces manual JSON editing with rendered expression thumbnails and ordered keyframe cards, duration and independent photo-mix controls, playback and portable save/reopen. [Validation and limits](../prototype/diagnostics/Studio_01_Visual_Sequencer.md): 17 real-browser checks passed plus source-project/photo import and sequence export smoke test. Exact actor mesh/maps roundtrip. Prepared Actor 001 can add captures with known neutral recipe; complete source rebake requires original images. No runtime/Spike changes or user textures committed.

## Trial 16 — skin coloration
[Measured color study](../prototype/diagnostics/Trial_16_Skin_Coloration.md): actual baked Actor 001 map patches, D65 Lab shared grade, 4 variants and 148 diagnostic renders. Half grade reduces held-out color difference from 16.54 to 7.82; full grade oversaturates and fits periphery less well. Provisional iconic reference only, no reflectance recovery. Original mesh, masks, authored map and timeline preserved; graded portable assets delivered locally, not committed. Next: interactive reversible grading and creator target selection before Tripo full-body work.

## Trial 17 — Studio complexion workspace
[Studio 0.2](../prototype/studio_color.html) adds reversible D65 Lab grading in either reference direction, shared fallback swatch, paired fixed skin-region measurement, before/after preview, editable recipe save and flattened portable export. [Validation](../prototype/diagnostics/Trial_17_Studio_Color_Grading.md): 17 primary and 5 additional real-browser checks passed; original maps, alpha and mesh preserved; neutral Trial 16 half grade reproduced within one code value. New photos inherit grade. Canonical complexion not selected; no external mesh, body material or per-capture normalization yet. No actor asset commits or runtime changes.

## Trial 18 — provisional complexion and body reference
[Trial 18](../prototype/diagnostics/Trial_18_Complexion_and_Body_Reference.md) compares actual Studio exports: toward-photo 50%, midpoint 50% and midpoint 100%. Ten browser checks passed; 20 actual render samples; midpoint50 retained as reversible working choice #AD6D46, creator acceptance pending. Capture-specific color drift remains. [Full-body reference commission](../prototype/diagnostics/Actor001_Full_Body_Reference.md) specifies Tripo input and export/inspection gates. No new mesh, no Tripo generation, no actor assets committed or software changes.

## Trial 19 — Tripo Model 1 inspection
[Trial 19](../prototype/diagnostics/Trial_19_Tripo_Model1_Inspection.md): creator supplied original FBX/OBJ/GLB, 5703 quads + 642 tris, GLB 6026 vertices/12048 triangles, one watertight connected mesh. Featureless face retained, clothing sculpted into body. No UVs or textures in any export; initial object-space projection can proceed without spending credits, body UV/material workflow outstanding. No model/portrait commits, no Studio or runtime changes.

## Trial 20 — external geometry projection
[External projection laboratory](../prototype/external_projection.html) and [Trial 20 report](../prototype/diagnostics/Trial_20_External_Projection.md): actual untextured Tripo Model 1 GLB with direct object-space projection, eight portraits, editable independent iconic/shared photo alignment, skin palette and grade, hybrid playback. 19 browser checks passed; 87 diagnostic render panels; rear projection zero in tested view; exact positions/indices. Private demo includes model and images; only source-only lab committed. Rough garment material proxy, profile and side color limitations remain. No general GLB importer, Studio/runtime changes or body UVs yet.

## Trial 21 — Material Studio
[Material Studio](../prototype/material_studio.html) adds actual per-triangle regions, independent skin/primary/secondary/tertiary colors, palette presets, visible brush and triangle painting, approximate mirror, undo/redo, diagnostic modes and mesh-bound material save/reopen. [Trial 21](../prototype/diagnostics/Trial_21_Material_Authoring.md): 21 browser checks passed; original buffers preserved, face region byte-exact to Trial 20 in tested view, actual pointer and file roundtrip tests. Jagged trim and approximate region seed remain; surface masks needed for detailed garments. Fixed demo sequence, not full Studio consolidation. Source-only committed; private model and portraits excluded. No Pose Studio or production changes.

## Trial 22 — Surface Studio
[Surface Studio](../prototype/surface_studio.html) and [Trial 22](../prototype/diagnostics/Trial_22_Surface_Materials.md): procedural sub-triangle garment masks, independent palette, adjustable trim/hem/waist band, optional fabric detail/cloth tonal ramp and restrained face-edge chroma match. 20 primary + 4 additional real-browser checks passed; bypass pixel-exact to Trial 21 in tested view; source-only original asset import and broad material painting verified. Waist stripe smoother, outer skin/garment boundary still jagged, face edge correction subtle (max 4 code values in tested frame). Recipe save separate from registration. No geometry, runtime, Pose Studio, or RTraverse changes; no private asset commits. Next: authored surface masks for broad garment boundaries and interactive registration/consolidation.

## Trial 23 — Author Studio
[Author Studio 0.3](../prototype/author_studio.html) adds sparse object-space surface paint/erase, separate undo, recolorable channels, five paired facial landmarks per reference and source patch skin sampling, combined authoring recipe save/reopen. [Trial 23](../prototype/diagnostics/Trial_23_Surface_Authoring_and_Registration.md): 24 demo and 4 original-file browser checks passed; actual stroke 228 nodes, original triangle IDs/geometry preserved, no page errors. Fixed resolution, approximate warp and remaining color/garment boundaries; no full project or visual sequencer yet. Source-only committed. Next: consolidate full-body Studio and project persistence. No private assets or production modifications.

## Trial 24 — Full-body Studio 0.4
[Full-body Studio](../prototype/studio_fullbody.html) consolidates material/surface painting, registration, expression library and visual sequencer into five tabbed workspaces. Complete editable rface.project.v1 saves model/image bytes, recipe, active sequence and preview; [Trial 24](../prototype/diagnostics/Trial_24_Studio_Consolidation.md): 26 primary + 5 original-file browser checks passed, fresh source-only project reopen pixel-exact in tested view. Legacy sequence import passes. Source-only committed; private bundled demo/project delivered locally. No runtime or Pose Studio/RTraverse changes; one active performance, existing surface/registration limitations. Creator UX review next.

## Trial 25 — Paired Expression Studio 0.5
[Paired Studio](../prototype/studio_paired.html) and [Trial 25](../prototype/diagnostics/Trial_25_Paired_Expressions.md): seven paired illustrated/photo expressions, four-endpoint linear-light interpolation, Art/Photo library buttons and style-demo presets, v2 editable project. 21 primary + 4 supplemental browser checks passed; pure-photo endpoints and original art neutral pixel-exact to Trial 24 in tested view, actual original 14-image import and fresh-project reopen. Independent cadences and full-head UV canvas remain outstanding. No private assets or production changes.

## Trial 26 — Interlaced timing auditions
[Timing Studio](../prototype/studio_timing.html) and [Trial 26](../prototype/diagnostics/Trial_26_Interlaced_Animation.md): eight non-destructive timing auditions on same 14 captures, independent authored/photo sample clocks, separate style mix, brief inserts, held-expression emergence and cuts. 16 real-browser checks passed; 288 diagnostic panels; three ordinary render samples pixel-exact to Trial 25. Study recipe export only, no project/runtime format changes. Next: full-head UV and continuous skin canvas. No private asset commits or production changes.

## Trial 27 — Full-head UV canvas
[UV preview](../prototype/head_uv_preview.html) and [Trial 27](../prototype/diagnostics/Trial_27_Full_Head_UV.md): actual Model 1 head/upper-neck unwrap (1517 triangles, 15 charts, zero positive-area overlap above tolerance), shared skin canvas and 14 opaque 1536² expression maps. 48 offline comparison renders and 48 browser playback panels; 11 browser checks passed. No original portraits needed by player. Visible scalp/temple color mismatch remains, UV packing not optimized, no body UVs or production runtime export. Private mesh/maps/bake scripts delivered locally; source-only player/report committed. Next: improve continuous skin canvas using artist or additional-view information before Studio integration.

## Trial 28 — Spatial skin canvas
[Trial 28](../prototype/diagnostics/Trial_28_Spatial_Skin_Canvas.md): 39 neutral patches + 12 held out, shared spatial skin field and selective additional photo grade; mean peripheral source/canvas deltaE76 falls 12.85→4.89 authored, 21.64→9.79 photo. Extra art grade rejected (6.17). Same geometry/UV/player, 15 opaque maps, 36 static and 48 animated comparison panels, 13 browser checks pass. Unobserved skin remains approximated, not actual texture detail. Private prepared asset/scripts delivered locally; report/index only committed. Next: shared side/rear neutral skin references or authored UV patches, then Studio bake integration.

## Trial 29A — Multi-view skin feasibility
[Trial 29A](../prototype/diagnostics/Trial_29A_Multiview_Skin.md): synthetic turnaround sheet, five lateral/rear views per style, approximate projection and shared/separate/shared+detail canvases. 43 static and 48 animated panels, 14 browser checks passed; 14 expressions and all geometry/UVs preserved, rear stable within each style. New confidence >.05 on 411942/604582 interior texels. Ear misregistration, seams and neck patches remain; not a final texture. Next: independent full-size profiles/rear and landmark registration. No private assets or production changes.

## Trial 29B — Registered multi-view skin
[Trial 29B](../prototype/diagnostics/Trial_29B_Registered_Multiview.md): six individual 1254² synthetic neutral views, affine vs regularized local landmark warp, held-out ear-center evaluation (mixed), 40 static/48 animated panels, 14 browser checks passed. Local variant preserves fully covered frontal texels, unchanged geometry/UV/sequence; ear placement visually improved vs sheet but color seams persist. No private assets or production changes. Next: artist-selectable registration and targeted skin continuity, then Studio UV bake integration.

## Trial 30A — Rectangular face cards
[Trial 30A](../prototype/diagnostics/Trial_30A_Rectangular_Face_Cards.md): fourteen 512x416 opaque skin-padded face cards, two persistent neutral skulls, neutral-relative expression transfer to existing UV maps. 48 static and 48 browser panels, 14 browser checks pass; neutral interiors and rear views exact, nonneutral resampling differences. Compact RGB texture payload 76.7% smaller (PNG 61.9%) before mapping overhead; current player still uses rebaked atlases, no runtime savings measured. Private assets/code delivered locally, report/index only committed. Next: direct card player and artist-facing map editing, compare true skin-only base.

## Trial 30B — Absolute face replacement
[Live card player](../prototype/absolute_card_player.html) and [Trial 30B](../prototype/diagnostics/Trial_30B_Absolute_Face_Cards.md): single persistent featureless skin canvas + fourteen opaque cards, direct CPU composition without expanded expression atlases, independent neutral-card replacement and editable compact actor. 14 checks passed, 56 static/48 animated panels; tested neutral substitution pixel-exact to smile, base unchanged. Decoded texture arrays 84.9% smaller vs 30A playback; no process-memory or fps claim. Sharper visible forehead boundary and loss of style-specific rear detail remain. Next: skin margin and independent facial regions. Source-only committed, no private assets or production changes.

## Trial 30C — Independent facial regions
[Regional card player](../prototype/regional_card_player.html) and [Trial 30C](../prototype/diagnostics/Trial_30C_Independent_Facial_Regions.md): independent eye/mouth expression and representation, fixed feathered masks, six presets incl two timing auditions, optional posterior style skins and margin blend. 21 checks passed; region isolation exact in tested view, four linked samples exact to 30B, saved settings reopen. 18 static/72 animated panels. Remaining temple/scalp seam, fixed masks and fixed audition tracks; no runtime integration. Source-only committed, private assets delivered locally. Next: artist-editable masks and regional timing, then Studio consolidation.

## Trial 30D — Regional Author Studio
[Regional Author Studio](../prototype/regional_author.html) and [Trial 30D](../prototype/diagnostics/Trial_30D_Regional_Authoring.md): five independently editable 3s tracks, draggable ellipse masks, independent brow lobes, per-track crossfade/cut, recipe persistence and reversible 512/256/128-wide resolution auditions. 22 browser checks passed; four legacy frames exact, tested left-eye isolation, saved asset preservation and reopen exact. 6 static/24 animated panels. Reduced working arrays retain original cards; no memory savings claim. No full-body consolidation yet, no private asset or production changes. Next: integrate selected authoring workflows into Studio.

## Trial 31 — Consolidated Studio 0.6
[Consolidated Studio](../prototype/studio_consolidated.html) and [Trial 31](../prototype/diagnostics/Trial_31_Studio_Consolidation_II.md): shared full-body raster and live compact head cards, skin/map inspection and replacement, five editable regional tracks and masks, linked global sequence and prior timing auditions, v3 complete editable project. 16 primary + 12 supplemental browser checks passed; direct-mode parity, garment recolor isolation, linked/regional exact tested reopen, legacy migration, head export opens in 30D. 48 sampled comparison panels. No integrated multiview UV bake, general mesh support or game-ready full-body export; remaining material seams and fixed regional duration. Source-only committed, private demo/project delivered locally. No Pose Studio or production changes.

## Trial 32 — Workflow Studio 0.7
[Workflow Studio](../prototype/studio_workflow.html) and [Trial 32](../prototype/diagnostics/Trial_32_Workflow_Refinement.md): explicit mode toolbar, contextual guidance, five-track regional overview and key navigation, collapsible masks, quick project operations, keyboard transport/save and selected overwrite confirmations. 29 browser checks passed; v3 project and tested render compatible with Trial 31. UI-only, no new renderer, schema or private asset commits. Heuristic pass, creator usability review pending. Next: second anatomical foundation and facial identity.

## Legibility pass — December 2026
No new features and no change in behaviour. The README was rewritten for a newcomer and this log moved here; the research studies and briefs moved to [research/](../research/README.md); `prototype/README.md` became a guide to every page and its old text became [INDEX_LAB_GUIDE.md](../prototype/INDEX_LAB_GUIDE.md). The current code (`prototype/studio_workflow.html`, `prototype/portable_authoring.html`, `runtime/`, `integration/`) was reformatted one statement per line, proven equivalent by syntax-tree comparison, then given section comments and cleared of functions nothing called. One broken link in the Studio 01 report was fixed. Older trial pages are untouched.

Trial reports name the git blobs they tested. Those exact files are still in the repository's history and can be printed with `git cat-file -p <blob>`:

| File | Tested in | Blob |
|---|---|---|
| prototype/studio_workflow.html | Trial 32 | 53244ff980c65be85969a1a60adaebe042ec2c57 |
| prototype/portable_authoring.html | Trial 13 | 8ddc5d892fcaa66c6c7c044a84d1cc977094cdca |
| runtime/runtime.js | Trials 13 and 15B | 134f54062d06ae612de4dce50a29539f0abd3291 |
| runtime/player.html | Trial 13 | b5cdfc1c216067450c1a6519dba30b6d42c5379e |
| runtime/gpu.js | Trial 14 | 30020fc0d3239ef1909a1832b36d7cbcfecb9738 |
| runtime/gpu_player.html | Trial 14 | b0c2b8ceed8ad7947679bc962756a36e4bbffaad |
| integration/spike_adapter.js | Trial 15B | 86d5b25f3bdd4996ff253579c628d4ccf5adb2d5 |

## Hair 01 — Hair Lab 0.1
[Hair Lab](../prototype/hair_lab.html) and [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md): hair described by type (curl pattern, strand, density), real length and cut, then styled by combing, tying, braiding or pinning simulated strands instead of choosing a finished hairstyle. Runs on Head 003R with no inputs and no libraries. Re-runnable browser checks are committed for the first time. A separate line of work: Trial 33 (second anatomical foundation) is still the next numbered trial. Not connected to the studios or the runtime.

## Hair 01 — Hair Lab 0.2
Inspected with ArtKit, then revised: strands are groomed along the scalp before they are simulated, so slicked hair lies flat, short hair stands and coily hair grows round; shoulders reshaped, with a choice of hair behind, in front or both. Findings and causes are in [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md). Creator review pending.

## Hair 01 — Hair Lab 0.3
Smooth, feathered hairline; shine that keeps the hair's colour; twists that hang close to the head. See [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md). Creator review pending.

## Hair 01 — Hair Lab 0.4
Creator review found that hair wobbled and short hair vibrated when the head moved. Strands now damp their own bending, by length. See [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md). Creator review pending.

## Hair 01 — Hair Lab 0.5
Creator review found very long curly hair twitching while still. Strands now pull back only when taut, so they settle. See [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md). Creator review pending.

## Hair 01 — Hair Lab 0.6
Creator review found uneven coverage at low density. Same number of strands, now spread evenly, with clean partings, closed seams and short hairline curls. See [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md). Creator review pending.

## Hair 01 — Hair Lab 0.7
Creator review found a bald band beside parts in very short hair. Roots now crowd towards a part without leaving a hole. Parts have a position, a line and a cleanness. See [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md). Creator review pending.

## Hair 01 — Hair Lab 0.8
Creator asked for a sweep of every option for bald spots, and for a way to afford a couple dozen characters. The widest bare spot fell from 16 to about 4 mm, sliders cost about a third, hair at rest costs nothing, and there are four levels of detail with a 24-head test. See [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md). Creator review pending.

## Hair 01 — Hair Lab 0.9
Hair on a real RFace head: the archived Rodaycian portraits on Head 003R, drawn to photographic, blinking, talking and smiling. Hair can be tucked behind the ears. The mannequin stays. See [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md). Creator review pending.

## Hair 01 — Hair Lab: dirt and weathering
Beside wetness, hair can be dirty or weathered, which changes its look, weight and frizz. See [Figure 01](../prototype/diagnostics/Figure_01_Hair_and_Clothes.md). Creator review pending.

## Hair 01 — Hair Lab 0.10
Hair moves by forces and speeds, like the clothes, instead of correcting positions, a recipe covered by active US patents. Styles at rest look the same. Not legal advice. See [Hair 01](../prototype/diagnostics/Hair_01_Type_First_Hair.md). Creator review pending.

## Clothing 01 — Clothing Lab
[Clothing Lab](../prototype/clothing_lab.html) and [Clothing 01](../prototype/diagnostics/Clothing_01_Fabric_and_Cut.md): garments described by fabric, cut and how they are worn, simulated in layers on a posable figure, with wet, dirt, wear and split seams following the cave's rules. No inputs, libraries or third-party assets. Not connected to the studios or the runtime. Creator review pending.

## Figure 01 — Figure Lab
[Figure Lab](../prototype/figure_lab.html) and [Figure 01](../prototype/diagnostics/Figure_01_Hair_and_Clothes.md): hair and clothes together on one moving figure, with levels of detail and 24 figures at once. Creator review pending.

## Full wind: Hair, Clothing and Figure Labs
Hair and clothes share one wind. Wide hems have more points and the body is checked between them. Covered layers are sheltered. New wind checks. What is still wrong is listed in [Figure 01](../prototype/diagnostics/Figure_01_Hair_and_Clothes.md).
