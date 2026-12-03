# Trial 15 — Opt-in Spike integration investigation
Date: 2026-11-27. Scope: RFace view-only adapter, one prepared actor on an explicitly selected player figure, externally initiated performance. No changes to RTraverse, world rules, resident simulation, geometry or creator-approved artistic criteria. No portraits or derived actor assets committed.

## Source audit
Directly fetched RTraverse main:
- [lab/spike3d.js](https://github.com/MCCPP-TTRPG-Tool/RTraverse/blob/main/lab/spike3d.js), blob 7cdadc574a10d4ddceaf17f37821ee0e1730bc1e.
- [lab/spike3d.html](https://github.com/MCCPP-TTRPG-Tool/RTraverse/blob/main/lab/spike3d.html), blob 221738db29d3335f778a9fd785db47a70beb1f16.
- HTML loads Three.js r128 from CDN after lab data/world and sight/follow scripts. No Three library in local test container. Direct upstream raw source retrieval failed; adapter compatibility not independently verified against actual r128 execution.
- makeFigure creates outer group and inner posture group, box head at h*.9, h=ST*.88=1.76 nominal scene units (ST=2), not metres. +Y up, +Z forward for south. Existing placeFigures owns facing, movement interpolation, lying/asleep/dead posture, lance placement and deletion. updateCamera owns camera and visibility; NPC group visibility controlled by awareness/truth. frame calls LAB.tick, placeFigures, camera/aim and renderer.render. start removes all old figures and creates world anew. S.state exposes diagnostic references, not a stable API.
- Existing environment lighting is Lambert material, hemisphere + directional, fog, shadows, torch. RFace prototype intentionally unlit to preserve authored/photo color math. Night/fog/torch compatibility is a subsequent gate, not silently assumed.

## Implementation
Files in the RFace `integration/` directory:
- spike_adapter.js: Three r128 RawShaderMaterial reference, independent actor instances, shared indexed geometry and RGBA8 textures, UV rows top-left with flipY=false, no premultiplication, no mipmaps, nearest filtering; explicit linear-light compositor and sRGB8 quantization from Trial 14. Uses GLSL ES 100-style texture2D rather than previous texelFetch; actual compilation in Three.js and parity still NOT_RUN. Bypasses Three lighting/fog/output encoding/tone mapping; no receive/cast shadow on replacement. Requires explicit original head mesh reference and parent. Head attaches inside inner group, preserves original visibility for detachment. Candidate height .32 scene units including neck, centered on prior box head. Provisional fitting; not anatomical scale or canon. Independent uniform state, no CPU atlas regeneration per update. Host clock; one-shot sequence resets to iconic when complete or stopped. No autonomous triggers, no LOD, no new animation loop. Reconcile removes stale references; detach disposes material, bridge dispose releases shared textures/geometry. Duplicate attachment rejected.
- test_spike_adapter.js: Node mock scene/resource test; optional actual portable actor JSON argument. Fixture tests in JS isolate using exact fetched runtime code and updated adapter: 16/16 passed (attachment, sharing, independence, upload flags, index counts, placement, duplicate rejection, invalid sequence, sampling, texture binding, end, stop, stale-figure reconciliation, disposal, closed bridge, version guard). Mock does not execute real Three/WebGL, optional Node actual asset path not executed in this pass.
- build_spike_trial.js: generator pinned to audited file blobs. Generates four new local files only: spike3d-rface.html, spike3d-rface.js, rface/runtime.js and rface/spike_adapter.js. Refuses overwrite and changed original sources. Adds file picker, Perform, Detach, status to opt-in page; single explicit player target, first sequence, no model inference. Rejects non-WebGL2 or >32 MiB JSON; loads via file picker, uses original box reference; on error clears bridge and restores original visibility where attached. Reload/restart clears attachment, cancels pending file reads via token, requires new import. Clock uses existing clamped frame dt and freezes on pause/world-over; no automatic simulation event. Shader compile/render failures are not reliably caught by JS exceptions: manually Detach and report console logs. Original Spike page remains usable. No changes to LAB.tick, world creation, intent handling, camera, awareness or renderer call.
- Source-transform verification against actual fetched Spike HTML/JS: 9/9 checks passed (pinned hashes, tick preserved, world creation preserved, renderer call preserved, loader order, head reference, frame hook, reset hook, same number of requestAnimationFrame calls). Generated JS parsed. CLI filesystem flow and actual generated-page launch NOT_RUN. This is an opt-in implementation candidate, not live integration evidence.

## Local test instructions
Clone/update RFace and RTraverse locally. Run from any directory with Node.js:
node "PATH_TO_RFace/integration/build_spike_trial.js" "PATH_TO_RTraverse/lab"
Open generated lab/spike3d-rface.html (internet required by existing CDN loader). If local file restrictions apply, serve RTraverse lab using a local HTTP server and open the generated page. Start a scenario; wait for player figure; select RFace_Actor001_Portable.json from Trial 13/14; click Perform. Orbit and zoom, move, lie down, pause/resume, detach, restart. Do not commit actor assets without creator approval. To remove trial delete only the four generated files. If builder refuses because Spike changed, review diff before rebasing; do not bypass pin.
Optional mock test: node "PATH_TO_RFace/integration/test_spike_adapter.js" "PATH_TO_Actor001_Portable.json".

## Acceptance gates
| Gate | Status |
|---|---|
| S15-G0 Source audit and view-only boundary | PASS source inspection |
| S15-G1 Adapter lifecycle and independent timing | PASS mock only |
| S15-G2 Opt-in source transform | PASS static checks only |
| S15-G3 Actual Three.js r128 compile and browser draw | BLOCKED / NOT_RUN |
| S15-G4 UV orientation, compositor parity, geometry fitting in scene | NOT_RUN |
| S15-G5 Pause/restart/detach and simulation equivalence in actual Spike | NOT_RUN |
| S15-G6 Day/night/fog/torch, full character coherence | NOT_RUN |
| S15-G7 Hardware performance | NOT_RUN |
| S15-G8 Creator visual acceptance | PENDING |

Trial 14 native llvmpipe shader results apply to its shader, not proof of this adapter's browser correctness. Need real WebGL2 machine, console logs/screenshots, actual performance timings and visual review. Compare same scene/seed/actions with original and optional view; verify world state and intent sequence unchanged. No production integration until gates passed. No new photographs needed.
