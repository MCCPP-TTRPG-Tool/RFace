# Trial 04 — Head 003 refined anatomy / Actor 001
Date: 2026-11-27. v0.1.3b. Original Head 001 and Head 002 generator serializations confirmed identical to prior committed app. New Head 003 added, default still Head 001. No user photographs committed. No production integration.

## Method
Existing normalized 1024² working images (neutral, smile, authored) and reproduced offline Node.js v0.1.3 renderer from Trial 03 retained. Head 003 generator reproduced in container; local OBJ git blob 4b3d2fa680d2c74713b20f5d974e4921a5f4123e equals repository export. Same 256² UV and 300² renders. 30 new appearance frames (5 modes × 3 angles × 2 lanes), five lit clay views (0/45/90/135/180). Prior Head 001/002 frames reused from Trial 03. All appearance views unlit. View scale .68, y=-.065 Head 002/003, y=0 Head 001; yaw 0/45/90 in comparison. Lane A original silhouette-fit cams from Actor 001 project; lane B manual frontal-reference estimate for Head 003: x=0,y=-.045,scale=.90,sx=1,sy=1,yaw/pitch/roll=0,mx=0,my=-.065,rx=.31 (authored .315),ry=.446, no local targets or holes. Neutral and smile share settings; no optimization/metric reconstruction. Head 003's flat fallback differs from prior authored bases, UV and eligibility also differ; cannot attribute all visual differences to geometry alone. No new pulse or live playback test. Four comparison sheets delivered in chat, source portraits not uploaded.

## Geometry and projection
| Head | Vertices | Triangles | Main construction |
|---|---:|---:|---|
| 001 | 1519 | 2784 | Ovoid control |
| 002 | 3197 | 6048 | Separate neck, ears, expanded facial relief |
| 003 | 3097 | 5848 | Continuous head-neck surface, separate ears, revised feature heights |
Head 003 target range met. 15/15 core checks executed against committed candidate: finite, indices, budget, anchors, UV range, sampled UV interior overlap, nondegenerate, closed-component edge incidence, winding and positive volumes, nonempty coverage, excluded ear islands, exact authored fallback at w=0, differing expression endpoints, unchanged H001 and H002. 50,814 occupied UV texel centers, zero multiple interiors at 256²; not proof of continuous UV nonoverlap. Closed-component signed volumes head/neck 2.00345 and ears .012294 each arbitrary units³. Intersections not exhaustively tested. Nine mocked interface assertions pass: startup, switch/invalidate, rebake, 17 anchor controls, schema4, schema3 migration, restore head 002, restore head 003, return control. Real browser, decoding, downloads, project roundtrip and performance NOT_RUN. Original schema4 accepts new head ID anatomical-v2; existing recipes maintain IDs.

## Atlas nonzero-alpha coverage
| Head / lane | Neutral | Smile | Authored |
|---|---:|---:|---:|
| 001 / A or B | 24160 | 24160 | 23187 |
| 002 / A | 15744 | 15744 | 15595 |
| 002 / B | 12773 | 12773 | 12653 |
| 003 / A | 15425 | 15425 | 15194 |
| 003 / B | 15383 | 15383 | 15519 |
Denominator 65,536, atlas differs per head; cannot compare as physical face coverage.

## Findings
Actual render inspection: Head 003 replaces the conspicuously pointed chin and abrupt separate neck of 002 with continuous underjaw geometry. Frontal registered photo now contains forehead and mouth/chin; recognizable neutral and smile. Head 003 is preferable to 002 in lane B front view, but Head 001 still provides a cleaner isolated frontal face. Head 003 jaw/neck silhouette has an exaggerated narrow lower face and curved crease; photo fades abruptly in lateral lower jaw, flat ears, neck and rear remain conspicuous. Profile volume more recognizable, photographic surface still not believable from all directions. Mid-photo blend softens mouth; hybrid blend still shows double eyes because source proportions differ. Geometry alone does not solve hybrid animation. No proof of Siren visual match. Preliminary improvement over 002, final artistic acceptance pending. Preserve all three. 

## Decision
Do not iterate endless procedural head variants. Next recommended engineering investigation: validated original external UV OBJ import (single triangulated mesh, per-corner UV indices, explicit projection eligibility and anchors) to compare with original procedural candidates, plus source contour/mask editing and region-based fallback; side references if creator wants multiview. Then region-specific photographic transition and feature morph on a stable mesh. Custom import not implemented here. Prepared downloadable schema4 actor project for Head 003 with lane B settings; browser reload not run. No user images or derived portrait renders committed.
