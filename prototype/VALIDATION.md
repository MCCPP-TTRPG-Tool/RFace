# RFace v0.1 alpha — actual validation
Core functions executed in JavaScript isolate before commit; full browser UI NOT_RUN. Original procedural head: 1519 vertices (including UV seam duplicates), 2784 triangles. 128² UV fixture: 6178/16384 covered texels (nonzero alpha). Core checks:
- linear_midpoint: PASS
- base_exact: PASS
- coverage_nonempty: PASS
- back_excluded: PASS
- reproducible: PASS
- distinct_endpoints: PASS
- orbit_changes_render: PASS
- fallback_exact: PASS

These are internal deterministic drawing fixtures, not independent calibrated ground truth or photographs. No browser/GPU/device benchmark, user photo pair, or actual artistic evaluation. G0 browser launch NOT_RUN; G1 import NOT_RUN, custom GLB deferred; G2 partial core checks only; G3 BLOCKED (no actor photos); G4 partial core checks only; G5 browser export/reload NOT_RUN; G6 BLOCKED. No broad F-series pass claimed. Initial implementation uses dependency-free CPU rasterization, orthographic projection, nearest-neighbor sampling, depth tolerance and adjustable ellipse mask; no exact camera calibration, manual landmark editing, custom head import, advanced masks, multiview, jaw or runtime integration. Approximate visibility and procedural geometry are experimental. No source hash verification or full recipe bundling yet; reload photos explicitly. UI is implemented, but not browser-tested. No third-party code or assets. Source and fixtures generated originally for RFace.

Committed HTML retrieved and script compilation: PASS (compiled JavaScript without executing DOM code). This is not a browser smoke test.


## v0.1.1 alpha validation — 2026-11-27
12/12 additional core assertions passed in JS isolate: authored fallback, authored projection changes base, zero photo influence preserves authored composite exactly, absent photo fallback, uncovered authored regions preserve procedural base, independent alignment produces distinct maps, expression endpoints differ, pulse start/attack/hold/release/end.
7/7 mocked-DOM assertions passed on retrieved and corrected HTML script: startup, three-source bake, authored alignment controls, authored UV inspection, clear authored, unavailable mask, schema-2 recipe structure. Mock canvas calls do not validate real browser rendering, file access, decoding or downloads. Script compiled and executed with mock DOM. Actual portrait trial not performed. Tests use diagnostic drawings, not photographic evidence. No new full G-gate pass: G0/G1/G5 real browser NOT_RUN, G2/G4 partial core, G3/G6 BLOCKED pending actor images and actual trial. Full F-series experiments remain NOT_RUN unless evidence later mapped explicitly. Self-contained JSON projects embed normalized PNG working images and require rebake; persistence roundtrip not run in actual browser. Geometry held fixed; improved head and custom import deferred.


## v0.1.2 alpha validation — 2026-11-27
11/11 new core assertions passed in JS isolate: no-target identity, isolated small target achieved, changed UV bake, zero-warp baseline exact, large correction gradient bound, exclusions reduce coverage, exclusion center zero, independent width scale, convex hull fixture, exact authored base at w=0, rear coverage excluded. 8/8 mocked-DOM assertions passed: startup, target click, exclusion click, undo, copy alignment without targets, reset, comparison visibility, schema-3 recipe shape. Script compiled and mock-executed. Cumulative historical assertion count 46 (27 previous + 19 new); previous complete suites not rerun here. These are diagnostics, not browser or photographic tests. No original photographs supplied; G3/G6 blocked. Real browser, file input, project roundtrip, frame rate and visual quality NOT_RUN. Geometry unchanged. Gaussian sampling correction uses conservative global gradient limit, not exact multi-landmark morph, no animation warp. Convex hull approximates outline; no exact silhouette/automatic detection. Circular exclusion mask is not freehand painting. Actual input provenance not verified and no hash check. No integration changes.

## Trial 01 diagnostic rendering
[Report](diagnostics/Trial_01_Report.md) and [actual raster outputs](diagnostics/Trial_01_Diagnostic_Renders.svg) archived. Exact committed core executed on procedural drawings (three slots); 15 comparison frames + 7 timeline samples. Separate procedural-base frame matrix visually inspected. Browser launch blocked by failure to transfer private source into browser runtime. Matching actor photos not available. No additional full gate or F-series pass. No code changes.

## v0.1.3 alpha — Head 002
See [Trial 03](diagnostics/Trial_03_Head_Comparison.md). 12 core and 8 mock-interface assertions passed, plus closed-component edge audit. Actual offline Actor 001 comparative renders produced, new OBJ hash matched. Preliminary frontal artistic comparison failed; improved profile structure but unsuitable jaw/neck and projection. Browser not run. Head 001 remains default. Full historical suite not rerun. Custom import deferred. No runtime changes.

## v0.1.3b — Head 003
[Trial 04](diagnostics/Trial_04_Head_003.md): 15 core and nine mock UI assertions passed; local OBJ blob verified against repository. Actual offline Actor 001 captures with two alignment lanes; preliminary improvement over H002 but silhouette and lateral coverage issues remain. Browser NOT_RUN; older complete suites not rerun. No photo or production commits.
