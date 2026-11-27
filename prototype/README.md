# RFace v0.1 alpha — local laboratory
Open index.html from this directory in a modern desktop browser (download Raw or clone repository and double-click). No installation, network, service or external library is required by source. Browser launch has not yet been tested by the author; see VALIDATION.md. This is a limited experimental build, not the complete v0.1 commission.

## Quick start
1. Open the HTML. Two original procedural drawings load automatically as diagnostic sources, not photographs.
2. Put neutral.png and smile.png (or expression.png) in a folder, select the folder or choose each photo individually. Use consistent frontal, diffuse-lit, same-identity portraits with hair off the face if possible. PNG/JPEG supported; original bytes unchanged; large inputs downsampled to 1024 longest side, 4096 max decoded dimension.
3. Select Neutral or Expression in Source alignment; adjust translation, scale, yaw, pitch, roll and ellipse mask. Gold markers approximate reference feature positions, not detected landmarks. Bake both UV maps.
4. Drag viewport to rotate, use front/profile/rear and zoom. Switch Base/Photo/Combined/Wireframe/Coverage. Photo means full valid contribution with authored fallback.
5. Set Expression and Photo influence independently. Choose cut or crossfade, or play/reverse the expression transition.
6. Inspect UV maps and masks; select a UV output and export PNG. Save recipe JSON and head OBJ or viewport PNG. To reload, import source photos again and reload recipe then rebake. Recipe does not include source hashes or image bytes. Settings changes mark output stale; stale maps remain visible for comparison, export blocked until rebake.
No photo upload or remote network calls in code.

## Design deviations / limitations
Standalone CPU triangle rasterizer instead of proposed Three.js; orthographic source camera, fixed original procedural head, nearest-neighbor sampling, approximate mesh depth check and elliptical source mask. Included head has no separate eyes, hair, ears, neck, jaw rig or mouth interior. UVs are original. Custom GLB import, manually editable landmark correspondences, true perspective calibration, fine mask painting, full timing envelopes, recipe hashing/bundling, automatic alignment, multi-angle fusion and morphing remain deferred. No proven photographic fidelity or browser performance. Fixture drawings are intentionally simple and not Siren assets. All geometry and code are original for this prototype. Browser APIs require a modern desktop browser; mobile behavior unverified.

## Next action
Creator should test the standalone HTML and send observations/screenshots. First photographic trial with two consistent synthetic or consented portraits, then assess whether the shape, alignment, masks and artistic effect justify upgrading mesh import and registration. No RGen or RTraverse runtime changes.
