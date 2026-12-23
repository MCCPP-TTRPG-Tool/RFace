# Trial 03 — Actor 001 / Head 001 vs Head 002
Date: 2026-11-27. v0.1.3 experimental candidate implemented, NOT a production mesh. See [construction brief](../../research/HEAD_002_CONSTRUCTION_BRIEF.md). Input portraits retained locally, not committed. Actual renders delivered in chat.

## Method and reproducibility
Node trial used manually reproduced committed core with original 1024² working RGBA portraits from Trial 02. Head 002 OBJ byte-for-byte git blob hash matched repository export 93ae673b66fc17f2866f6b346644eaec90f411e5. Head 001 generator unchanged, 1,519 vertices/2,784 triangles. Head 002 3,197 vertices/6,048 triangles. Same CPU rasterizer, 256² UV, unlit appearance captures; lit clay views. Same scale .68 for view, head 002 vertical offset -.065 to show neck (not exact same framing); five yaw angles 0/45/90/135/180. Lane A reuses Trial 02 silhouette-fit camera settings for all images and both heads. Lane B holds Head 001 at prior settings, manually selects alternate coarse fit for Head 002 (neutral/smile x=0,y=-.125,scale=.89,sx=1,sy=1,rx=.283,ry=.425,mx=0,my=-.06; authored x=0,y=-.135,scale=.89,sx=1.05,sy=1,rx=.297,ry=.41,mx=0,my=-.07; yaw/pitch/roll zero, no targets/holes). This alternate fit is not optimal; it was not selected by a measured fitting procedure. New mesh eligibility and UV differ, so Lane A is not a strictly geometry-only intervention. Use the comparison as combined asset-system diagnosis. Actual frames: five compositions (authored, neutral, t=.5,w=1, smile, smile at w=.5) × five angles × two heads × two lanes, 100 sampled frames, plus 28 pulse samples and 10 clay angle views. Not every intermediate .25/.75 or lit portrait variant in the brief executed; no live performance test.

## Geometry and software checks
12 initial core assertions passed (control geometry exact, finite, indices, budget ceiling, 17 unique anchors, UV range, no interior sample overlap, nondegenerate geometry and UV, coverage, unobserved islands, exact w=0, distinct endpoints). Minimum triangle area ~1.76e-5 scene units². 55,305 occupied atlas pixel centers, zero overlapping interior samples at 256². Follow-up welded-coordinate edge audit after winding correction: zero edges with incidence other than two, zero unbalanced directions within components; positive signed volumes head 1.8012, each ear .01198, neck .24548 arbitrary units³. Intersections between components not excluded. Eight mock DOM checks passed (startup, switch/reset, bake new, 17 anchors, schema4, migration3, restore4, return control) before final viewport framing change; final script compiled. Real browser not run. Anchor positions are nearest eligible vertices to authored hints, not validated anatomical measurements. Ear anchors can be clicked for diagnostic correspondence, but ears remain excluded from photo bake; large corrections can influence nearby facial samples. No exact side geometry known.

## Atlas coverage (nonzero alpha texels / 65,536)
| Head / lane | Neutral | Smile | Authored |
|---|---:|---:|---:|
| 001 / A or B | 24160 | 24160 | 23187 |
| 002 / A | 15744 | 15744 | 15595 |
| 002 / B | 12773 | 12773 | 12653 |
Not directly comparable across UV allocations. Region-normalized coverage not yet measured.

## Visual findings
Clay views show substantially improved cranial/profile differentiation, orbital/nasal/lip relief, ears and neck. The candidate's frontal jaw narrows into a conspicuous triangular point; neck interface is abrupt and side/rear contours angular. Same-settings photographic front views truncate lower face, place photo features poorly relative to chin, and leave conspicuous authored fallback along scalp/temple/jaw/neck. The alternate coarse fit is worse, compressing photo coverage and exaggerating chin cutoff. At 45/90 degrees new nose/lip silhouettes are more identifiable but photographic boundary and placement remain prominent. Doubled enlarged illustrative eyes during partial blend persist on both heads. Do not interpret additional anatomy as improved facial identity or proof of Siren resemblance. Head 001 remains preferable for front projection in this trial. Need redesign jaw/neck and source fit rather than immediately move to morphing. Distinct near-term options: improve head ring silhouette and integrated jaw/neck transition; obtain original external UV head with suitable topology; then shared alignment and profile evaluation. Multi-view only after original mesh and front fit pass.

## Gates
| Gate | Status | Evidence |
|---|---|---|
| H002-G0 | PASS (geometry retention only) | Old mesh serialized identical; head selection returns control; broader historical renderer suite not rerun |
| H002-G1 | PASS (experimental export) | Original generator, OBJ, counts, closed-component edge tests |
| H002-G2 | PASS (bounded diagnostics) | UV and 17 unique vertex IDs validated at sampling level; anatomical anchor quality unvalidated |
| H002-G3 | PASS (offline core) | All three photos baked both heads, uncovered fallback inspected |
| H002-G4 | PARTIAL | Actual comparative frames and settings recorded, PNG sheets delivered in chat; some proposed views/blends not assembled into final sheet, no continuous UV or exact geometry-only audit |
| H002-G5 | FAIL (assistant preliminary visual criterion); creator review pending | Frontal result not a convincing improvement |
| H002-G6 | BLOCKED | Browser smoke test and file/project roundtrip not executed; mock recipe checks only |

No custom OBJ/GLB import, rig, morphing or production integration. Head 002 selection and OBJ export implemented, source images stay in current session/local project. Use schema4 for candidate, schema1–3 control accepted in mock recipe tests (schema3 tested explicitly). UV diagrams archived as SVG rather than PNG; PNG versions supplied in chat. No actual actor photographs or user images uploaded to GitHub.