# RFace v0.1.3 — Anatomical Head Construction Brief

| Field | Value |
|---|---|
| Document | RFACE-H002-BRIEF |
| Revision | 0.1 |
| Date | 2026-11-27 |
| Status | Provisional implementation brief; geometry not yet built |
| Scope | Standalone RFace laboratory |
| Control | Head 001 — Experimental Control |
| Candidate | Head 002 — Anatomical Foundation |
| Actor | Actor 001 — authored, neutral, smile |
| Predecessor | [Trial 02 — Actor 001](../prototype/diagnostics/Trial_02_Actor_001.md) |

## 1. Purpose

Construct an original, economical, anatomically credible head that supports photographic projection and hybrid illustrative/photographic facial performance. Determine whether improved physical form materially improves the visual result obtained with the same three Actor 001 portraits.

This is an experimental foundation, not a final production asset, photogrammetric reconstruction, or reproduction of proprietary Forbidden Siren geometry. Head 001 must remain available and unchanged as the control.

## 2. Evidence and research questions

Trial 02 demonstrated UV-attached facial imagery and expression composition with generated fictional portraits using a manually reproduced v0.1.2 core in Node.js. The trial identified an ovoid silhouette, insufficient nasal and orbital structure, missing ears and neck, unobserved side/rear regions, and doubled features during hybrid blending.

The lowest manual-anchor residual did not give the preferred front view. Neutral RMS decreased from 101.1 working pixels in silhouette fitting to 14.1 in feature fitting with correction, while neutral atlas coverage fell from 36.87% to 22.90%. The targets were approximate; coverage measures nonzero alpha over the entire UV atlas, not completeness of the face. These observations motivate the anatomy pass but do not prove geometry is the sole or dominant cause of every artifact.

Primary question: does Head 002 improve projected facial credibility over Head 001 with otherwise controlled inputs?

Secondary questions: does it improve front, three-quarter and profile views; eye and mouth placement; hybrid identity continuity; and diagnosis of remaining alignment, coverage and compositing failures? Does additional geometry conflict with the enlarged eyes and proportions of the illustrative reference?

## 3. Design intent

Head 002 should be more anatomical than Head 001 while retaining the broad, readable planes of economical early-3D character art. It must tolerate both illustrative and photographic sources. More geometry is not itself evidence of better form.

The frontal portraits are reference material for proportions and texture, not evidence of exact side or rear anatomy. Unseen geometry must be identified as original authored construction. Do not imply recovered metric dimensions, actual actor scans, or historical polygon budgets.

## 4. Anatomical requirements

| Region | Construction target | Diagnostic purpose |
|---|---|---|
| Cranium | Credible dome, forehead, temple narrowing, occipital contour | Reduce egg-like silhouette |
| Brow and orbit | Shallow brow plane, orbital cavity, upper/lower lid support and canthus transitions | Seat projected eyes in physical form |
| Nose | Root, bridge, tip, alar masses, underside | Improve three-quarter and profile correspondence |
| Midface | Zygomatic prominence, cheek planes, soft transitions | Reduce flat-mask appearance |
| Oral region | Muzzle, philtrum suggestion, upper/lower lip volume, inset corners | Support closed-mouth expressions without rigging |
| Mandible | Jaw angle, chin pad, jaw-to-cheek transition | Improve front and side silhouette |
| Ears | Bilateral physical forms, helix, concha and lobe suggestions, thickness | Improve side and three-quarter views |
| Neck | Plausible thickness and attachment, jaw separation, underside support | Establish head-to-neck relationship |

Do not require modeled teeth, tongue, mouth interior, independent eye rotation, or movable jaw in this pass. Surface relief around closed lips and eyes is sufficient. Preserve a neutral rest configuration.

## 5. Mesh and topology

- Target 3,500–6,000 triangles; preferred ceiling 8,000. These are experimental budgets, not measured PS2 specifications.
- Broad facial edge flow around orbital and oral regions; avoid unnecessary dense loops and critical central-face poles.
- Triangulate reproducibly on export. Check indices, finite coordinates, degenerate triangles, inconsistent winding, normal orientation, seams and disconnected components.
- Ear and neck construction may use distinct components if their intersections and visibility behavior are explicitly documented. Avoid unintended coincident faces and duplicate projection surfaces.
- Preserve screen-left/right anatomical asymmetry where appropriate. Record mesh coordinate conventions, units, neutral pose, vertex and triangle counts, UV revision and mesh hash.
- Keep Head 001's original generator, topology, anchors, UV layout and base material unchanged. If new rendering support is required, maintain backward compatibility and report it as a separate variable.

## 6. UV and material contract

Use stable UV coordinates with independent left/right facial regions. Avoid mirrored or overlapping UVs on projected surfaces. Allocate meaningful atlas space to the central face, scalp, ears and neck. Keep seams away from critical eye/mouth regions where possible.

A single dominant face island or clearly separated islands are both acceptable; record the chosen layout. Inspect UV occupancy, overlap, orientation, seams and degenerate triangles. Include a labeled UV inspection image, not a photograph masquerading as a UV map. Retain the authored fallback wherever source coverage is absent. Distinguish actual projected coverage from padding or inferred appearance. Never represent frontal photography as observed rear-head texture.

Existing v0.1.2 baking uses a fixed front-region test and a head-specific UV/anchor contract. Generalize eligibility and anchor selection where needed for Head 002, document the difference, and rerun Head 001 regression tests. The head's ears and neck must not acquire arbitrary front-face pixels merely because they are geometrically visible.

## 7. Registration anchors

Define the following 17 semantic anchors on meaningful geometry. Use anatomical actor-left/right labels with explicit screen-side mapping; do not mix conventions with the existing screen-left/right interface.

| Group | Anchor IDs |
|---|---|
| Eyes (4) | eye_L_inner, eye_L_outer, eye_R_inner, eye_R_outer |
| Nose (4) | nose_root, nose_tip, ala_L, ala_R |
| Mouth (4) | mouth_L_corner, mouth_R_corner, cupid_center, lower_lip_center |
| Jaw (3) | chin_tip, jaw_L_angle, jaw_R_angle |
| Ears (2) | ear_L_center, ear_R_center |

Optional later anchors: brow centers, philtrum, cheek prominences.

Store vertex indices or triangle IDs and barycentric coordinates, semantic IDs, mesh revision and coordinate convention. Derive preview positions from the mesh, not arbitrary image-space markers. Retain the six-anchor control path. Do not require all anchors to be visible or clicked in every source. Missing and occluded observations remain absent.

Keep neutral and smile camera alignment shared for the first comparison; do not warp away actual expression displacement. Report landmark residual and correction-limit diagnostics independently of visual quality.

## 8. Deliverables and file organization

```text
RFace/
├── HEAD_002_CONSTRUCTION_BRIEF.md
├── prototype/
│   ├── index.html
│   └── diagnostics/
│       └── Trial_03_Head_Comparison.md
├── heads/
│   ├── Head_001_Control/
│   │   ├── head.obj
│   │   ├── head_uv.png
│   │   └── notes.md
│   └── Head_002_Anatomical/
│       ├── head.obj
│       ├── head_uv.png
│       ├── anchors.json
│       └── notes.md
└── Actors/
    └── Actor_001/              # local user-owned sources
        ├── authored.png
        ├── neutral.png
        ├── smile.png
        └── notes.md
```

Supply original editable source or deterministic generator for Head 002, plus export provenance, hashes, counts, UV diagnostics and limitations. Head 001 export must reproduce its existing geometry. Application selection should preserve both heads, invalidate stale baked maps on mesh changes and record the chosen head ID in saved projects. Schema-3 Head 001 projects must remain readable or have a documented migration.

Custom OBJ/GLB import is a parallel, optional extension, not an acceptance prerequisite for this controlled geometry comparison. If implemented, validate mesh/UV/anchor compatibility and record it separately. Do not silently replace unsupported geometry with the default head.

Actor images are user-supplied generated references. Keep originals immutable and local; do not commit the portraits or embedded-image projects to GitHub without explicit authorization. The tree above specifies organization, not an assertion that these files already exist.

## 9. Controlled comparison procedure

Use the same authored, neutral and smile input files. Retain original image hashes, normalized working resolution, texture resolution (initially 256²), color-space convention, masks, renderer and lighting. Use the same viewing orientation and comparable projected head height. Record both absolute framing and feature crops when needed.

Run two comparison lanes:
- A — identical coarse camera/settings across heads where meaningful, to isolate changed geometry.
- B — independently registered heads using the same operator, method and input sources, to compare practical best attainable output. Record each setting and do not conflate this with geometry-only evidence.

For both heads, capture:

| Configuration | Expression t | Photo influence w |
|---|---:|---:|
| Authored | 0 | 0 |
| Neutral | 0 | 1 |
| Smile | 1 | 1 |
| Photo crossfade | .25, .50, .75 | 1 |
| Authored → neutral | 0 | .25, .50, .75 |
| Authored → smile | 1 | .25, .50, .75 |
| Transient performance | Existing pulse | Existing pulse |

Capture front, 45-degree and profile views; add rear and three-quarter rear for geometry and fallback inspection. Compare unlit with controlled lit output. Record pulse samples at 0, .2, .4, .7, 1, 1.25 and 1.5 seconds using the existing .4/.6/.5-second envelope. Sampled frames do not establish live playback performance.

Inspect UV maps, coverage, wireframe, registration targets and residuals. Report nonzero coverage by atlas and face region where region definitions exist; different UV layouts prevent naive comparison of raw atlas percentages. Evaluate visible background contamination, doubled eyes/lips, apparent identity, profile form, and fallback boundary quality. No predetermined numerical artistic score.

## 10. Acceptance gates

| Gate | Required evidence |
|---|---|
| H002-G0 | Head 001 retained; mesh and renderer regressions recorded |
| H002-G1 | Original Head 002 geometry, valid export, counts and source provenance |
| H002-G2 | UV and anchor contract validated; no unintended overlap or mirroring in projection region |
| H002-G3 | Same inputs baked on both heads; visibility and uncovered fallback inspected |
| H002-G4 | Actual comparative renders and settings archived; both lanes distinguished |
| H002-G5 | Creator review of identity, anatomical credibility and artistic effect; no forced acceptance |
| H002-G6 | Head selection and recipe compatibility tested in a real browser, or explicitly blocked |

Use PASS, FAIL, BLOCKED or NOT_RUN with evidence per gate. A visually better front view alone does not pass the anatomy investigation. A good technical result may still be an artistic rejection.

At issuance every Head 002 gate is NOT_RUN. Trial 02 supplies predecessor evidence only. Browser startup, actual file import, rendering performance and project roundtrip remain unverified.

## 11. Risks and deferred work

- Overmodeling can conflict with stylized features; undermodeling may deliver little improvement.
- A lower residual can hide texture compression or loss of coverage. Inspect actual renders.
- Larger illustrative eyes can double during crossfade even on improved geometry. This is not automatically a mesh defect.
- Better side geometry cannot provide missing side photography. Authored fallback or later multiview remains necessary.
- A new UV layout or eligibility test can introduce confounding changes. Use controlled lanes and record them.
- CPU rendering may become slower with denser geometry; measure rather than assume acceptable browser speed.

Defer feature-aware expression morphing, jaw/eye articulation, automated landmark detection, multiview reconstruction, population integration, and final production asset construction. No changes to RGen or RTraverse runtime.

## 12. Next development decision

Build Head 002 and conduct Trial 03 before proceeding to v0.1.4. If geometry materially improves the actor trial, investigate regional authored/photo influence, localized eye and mouth transitions, feature-aware image morphing, and deliberate cuts. Preserve the control even if Head 002 is rejected.

The creator retains final artistic authority. This brief authorizes no claim that any head, export, test or integration has already been completed.
