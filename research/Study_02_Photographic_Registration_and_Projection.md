# RFace Study 02 — Photographic registration and projection
Status: provisional technical research, 2026-11-27. No implementation, test execution or dependency selection. Read Study 01 first. This is a modern proposed workflow, not a reconstruction of Siren's undocumented UV tools.

## 1. Objective
Place photographs in an actor folder; open an existing original UV-unwrapped head; align each photograph to that head; inspect it from freely rotating viewpoints; bake reusable expression maps in a fixed UV layout. Preserve authored base material and uncovered regions. Initial proof: one head, neutral and one expression, frontal images, manual alignment. No automatic reconstruction, population system or runtime AI.

## 2. Technical sources consulted
- [OpenCV pose computation](https://legacy-docs.opencv.org/4.x/d5/d1f/calib3d_solvePnP.html) and [calibration and reconstruction](https://legacy-docs.opencv.org/4.x/d9/d0c/group__calib3d.html): known 3D points and observed 2D correspondences plus camera intrinsics/distortion permit pose estimation and reprojection. These do not establish shape from a single photo.
- [Google MediaPipe Face Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker): estimated 478 landmarks, optional canonical-face transformation and expression coefficients. Normalized depth is not measured metric depth; canonical transformation does not automatically fit arbitrary mesh. Detector is optional authoring aid, not identity or cognition classifier.
- [Blender Texture Paint](https://docs.blender.org/manual/en/latest/sculpt_paint/texture_paint/introduction.html): existing 3D/UV editing precedent; overlapping UVs complicate texture painting/baking.
- [Efficient visibility processing for projective texture mapping](https://www.sciencedirect.com/science/article/abs/pii/S0097849399000345) and [Robust Texture Mapping Using RGB-D Cameras](https://www.mdpi.com/1424-8220/21/9/3248): source-camera visibility and occlusion matter in projection. Research principles, not dependency recommendations.
Sources reviewed via indexed documentation/excerpts; no package installed or algorithm benchmarked. Exact versions, licenses (including model weights), hardware and API compatibility to be checked in Study 05.

## 3. Distinguish four coordinate systems
Photo pixels (origin top left after explicit EXIF orientation handling); head object-space coordinates (asset units and axes); source camera space (explicit conventions and calibration); UV space (mesh surface coordinates, orientation as imported/exported). Store transforms, dimensions, mesh revision and landmark correspondence. Preview camera is independent of source camera. Rotating preview must not rotate source projection with viewer.
A pinhole model is x ~ K[R|t]X, where X is an object-space point, R,t map to source-camera space and K is intrinsic matrix. Distortion is separate. With unknown focal length/crop or synthetic imagery, fit approximate camera and report uncertainty; do not claim calibrated metric reconstruction. Orthographic/weak-perspective approximation may be a useful baseline but must be labeled. Use pose correction before local warping.

## 4. Head asset contract
Existing original head with stable topology, UV coordinates and material IDs; non-overlapping photographic face chart, no mirrored left/right face UVs; authored face texture or material, optional head mask; inspect normals, scale, seams, separate eyes/mouth/hair. Record actual UV convention, mesh hash, vertex/triangle identifiers and rest pose. If UV overlap exists outside facial region, exclude it explicitly; if overlap in target face, block bake or revise a copy. Face chart need not cover whole head. Do not change mesh automatically to fit photograph.

## 5. Capture and ingestion
Folder selection rather than fixed absolute directory. Suggested actor.json manifest records schema_version, actor_id, source type/rights, mesh path/hash, base material, image entries (expression, view, filename, dimensions, orientation, optional camera and lighting notes), landmarks, masks, projection revision. Paths relative and contained in actor root; no automatic uploads or network requests. Preserve source originals, immutable hashes; derived assets separate. Reject malformed files, unsupported formats and ambiguous duplicate roles; report unknown rather than infer expression from filename silently. Allow a simple folder convention with editable roles before mandatory manifest. Initial browser file picker or local folder-backed application is a candidate; directory persistence and refresh behavior depend on runtime. Explicit reload first, hot reload later.
Capture guidance: neutral diffuse light, consistent distance, focal setting, framing, head angle, no heavy retouch, both facial sides unmirrored. Consenting or synthetic actors only. For generated references, do not claim actual calibrated camera, same 3D identity or unseen anatomy. Photograph provenance may be unknown; record that. Do not flip profile to manufacture opposite side.

## 6. Manual registration and optional automatic assistance
Mark corresponding anatomical landmarks on photo and mesh: inner/outer eye corners, nose bridge/tip/alae, mouth corners, lip center, chin, jaw outline, optional brows and visible ears. Use actor left/right explicitly. Distinguish stable pose anchors from expression-dependent landmarks; occluded points marked missing, not guessed. Mesh anchor may be vertex or triangle+barycentric coordinates; store semantic ID and reference mesh hash. 2D location in original oriented pixel frame; normalized coordinates optional.
Stage A manual source camera positioning and coarse scale/translation/rotation; stage B calibrated PnP where suitable nondegenerate 3D-2D correspondence and camera intrinsics available; use robust outlier handling and held-out checks; stage C residual local image registration, optional piecewise affine warp or smooth constrained warp. Never imply 478 detected points equal 478 matched mesh vertices. Manual corrections override detector with provenance. Check residual per landmark and overlay at front/side; a low reprojection error is not proof of correct anatomy or all surface correspondence. For expression registration avoid forcing neutral mouth corners/eyelids into expression coordinates indiscriminately; keep expression deformation as evidence for Study 03. Store original and adjusted correspondences, reject foldovers and extreme stretching.

## 7. Projection and UV baking
Live projective preview can sample a source image through source-camera transform. For persistent asset, rasterize target UV triangles; for each covered texel compute barycentric object-space surface position and normal, project into source camera, reject points outside image, behind camera, backfacing or occluded (source-camera depth comparison with stated bias), masked by hair/glasses/other obstruction, or insufficiently sampled. Sample oriented source image with defined filtering. Write color and separate coverage/confidence maps. Distinguish self-occlusion of mesh from occlusion by objects in photograph: both need checks. Use seam padding only after validity mask; padding is not new observed data. Handle UV overlap, degenerate triangles, camera clipping and coordinate inversion explicitly.
Pseudocode:
for each texel inside eligible UV triangle:
    X,N = interpolate_surface(triangle, barycentric)
    p,z = project(source_camera,X)
    if in_bounds(p) and z>0 and visible(X,N,p,z) and source_mask(p):
        color = sample(photo,p)
        coverage = 1
        confidence = quality_terms(...)
    else:
        coverage = 0
Composite photo contribution over authored base using mask; do not put background or duplicated front features on rear head. Coverage is binary validity (with edge alpha if needed); confidence is a heuristic quality indicator, not statistical probability. Preserve validity separately from filled output. Store source-camera transform, image hash and settings. First proof may use CPU UV bake or GPU render-to-texture; choice deferred. Blender manual projection is useful external control.

## 8. Multiple views (later)
Start with frontal face only and authored fallback. Add left/right three-quarter and profiles only after single-view proof. Project each independently into same UV chart; score angle to surface, visibility, source resolution, distance from mask boundaries, registration residual and photometric consistency. Compare highest-quality source per texel vs normalized weighted fusion; seams may be more important than average smoothness. Where no valid view, use base fallback. Do not average mismatched noses, eyes, lips or lighting; flag inconsistencies, allow manual source selection, masks and seam feathering. Avoid forced bilateral symmetry. A generated set is not guaranteed multi-view-consistent; do not triangulate as if verified camera observations. Preserve eye/mouth interior and separate surfaces from unwanted projection.

## 9. Photometric treatment
Photographic texture contains illumination, not pure albedo. Compare unlit preview (source appearance) with diffuse-lit preview (double-lighting risk). Retain original color; optional manual white balance, broad luminance adjustment and restrained shading removal on derivative only. Do not remove identity marks or automatically beautify. Store input color profile/assumption, conversion and output encoding; blend colors in appropriate linear space in Study 03. Edge masks and confidence are data, not sRGB color. If lighting differs strongly across expressions, flag rather than assume texture change is facial performance. For authored overlay preserve base skin palette; allow low frequency color/detail experiments later. No universal correction.

## 10. Proposed folder contract
Actors/Actor_001/{actor.json,Geometry/head.glb,Base/authored_face.png,Photographs/neutral/front.png,Photographs/smile/front.png,Projected/neutral_uv.png,Projected/smile_uv.png,Masks/neutral_coverage.png,Masks/smile_coverage.png,Registration/neutral_front.json,Registration/smile_front.json}
Optional view folders and manual masks; derived outputs include confidence, camera, landmarks, diagnostics, mesh revision, recipe. Originals never overwritten. No claim this is a finalized API.

## 11. Diagnostics and acceptance
Inspect source with landmark overlay, UV islands, projected texture, coverage heatmap, photo-only and authored-base composite, clay/wireframe, front/3q/profile/back, unlit and lit. Use synthetic checker/color ID image rendered from known mesh/camera for correctness before actor photo. Record reprojection error per point in pixels and normalized by documented face scale, coverage by face chart region, unexpected rear coverage, seam differences, invalid/overlap counts, landmark distortion and known-camera held-out check. No fixed universal pixel threshold; calibrate on fixtures and report actual errors. Human review of identity, geometry, asymmetry, expression and artifact category; no numeric aesthetic score. Repeat bake with same inputs/settings and compare output or specified tolerances. Unobserved regions must not appear as measured texture. Reject background projection, double eyes due to alignment, wrong left/right, persistent identity mismatch and invalid UV data before animation; artist may later deliberately retain controlled artifacts.

## 12. Proposed tests
F07 Known-camera synthetic checker/ID projection: validate orientation, UV rasterization, sampling and visibility.
F08 Manual anchor/camera alignment vs optional PnP: report residual and held-out correspondence, distinguish calibration uncertainty.
F09 Frontal coverage and occlusion: no photo on rear/hidden/blocked surfaces; authored fallback.
F10 Asymmetric UV chart and overlap/seam checks: preserve actor left/right and no mirrored face.
F11 Local warp vs camera-only registration: detect foldover, stretch, expression flattening.
F12 Multi-view selection/fusion vs single view: inspect seam/identity disagreement, missing view fallback.
F13 Color/lighting mismatch: compare unlit/lit and controlled corrections without erasing identity.
F14 Folder ingest/reload, manifest and reproducible bake: valid paths, errors, originals untouched and versioned outputs.
All NOT_RUN. F01/F03/F06 from Study 01 overlap and can reuse evidence. No benchmark, real or synthetic photo, mesh, UV bake or code produced here.

## 13. Next
Study 03: animate two baked maps in identical UV space. Test replacement, crossfade, landmark-aware morph, intermediate captures, masks and timing. Preserve uncovered base, independent preview camera, photo confidence and rest geometry; do not conflate material interpolation with geometry deformation. Study 04 handles hybrid authored/photographic modes, jaw and observable cognitive presentation; Study 05 consolidates actual bounded software commission.
