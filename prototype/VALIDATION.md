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
