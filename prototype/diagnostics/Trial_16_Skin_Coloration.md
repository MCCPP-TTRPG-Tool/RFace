# Trial 16 — Skin coloration and shared palette
Date: 2026-11-29. Creator is satisfied with facial performance and Studio usability; complexion continuity is the priority before Tripo full-body geometry. No new geometry, no Studio/runtime change. This is an artistic color-matching experiment, not a physical skin reflectance estimate.

## Sources and working decisions
Existing Actor 001 portable asset SHA256 ebc96665edc6a8a48a4321a2570a8fb8a6bcd88ad9eabfdfde056e8b606b2581; inspected authored.png and neutral.png as visual references, measured the actual baked 256² atlas rather than source image coordinates. Iconic appearance selected as provisional target (creator has not explicitly chosen canonical complexion); alternative photographic or compromise reference remains valid. Existing fallback palettes authored #b36b39, photo #a66f53. Use raw sRGB color bytes and explicit D65 CIELAB conversion via scikit-image 0.26.0, not CSS Lab D50. Color appearance includes existing source illumination; no calibrated color chart or albedo recovery. See Khronos glTF 2.0 base color encoding (https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), W3C CSS Color 4 color conversion and whitepoint distinction (https://www.w3.org/TR/css-color/). Do not conflate sRGB code values, linear light and Lab coordinates. Existing RFace runtime retains its established linear-light compositor. Future Tripo material import must distinguish base color, lighting baked into textures and coverage alpha.

## Actual method
Extracted exact runtime.js and preview_renderer.js from Trial 13 local package; Node 22.16.0. Rendered a diagnostic UV-coordinate atlas to identify corresponding texels on frontal 400² unlit Head 003R, camera x=0,y=-.065,scale=.68,yaw=pitch=roll=0,sx=sy=1. Eight manually selected 11x11 screen patches, unique UV texels with both authored and neutral alpha >=245; four central fitting patches, four held out near periphery. No geometric registration change. These are manually chosen image regions, not calibrated anatomical measurement or independent observer data.
| Patch (screen x,y) | Unique texels | Authored median RGB | Neutral median RGB | Use |
|---|---:|---|---|---|
| forehead 200,105 |30|201,122,62|188,139,110.5|fit|
| left cheek 152,207|41|196,113,61|191,131,108|fit|
| right cheek 248,207|41|194,111,60|184,121,93|fit|
| chin 200,271|56|199,121,61|171,118.5,90|fit|
| left temple 131,124|40|167.5,100,51.5|147,100,67|holdout|
| right temple 269,124|40|162.5,96.5,51|115,75.5,46.5|holdout|
| left jaw 148,241|55|171,99,50|166,113,81|holdout|
| right jaw 252,241|55|176,103,52|152,102,68|holdout|

Median across four paired regional Lab median differences = (-2.567913855, +8.154733825, +20.394697967). Strong chroma mismatch, not simply exposure. Constructed four portable assets: original control; shared palette only (both #b36b39); same palette + 50% common Lab grade; same palette + 100% common grade. Grade applies to all seven baked photo maps (not original source images), shared offset times strength times smooth color gate smooth((b-8)/14)*smooth((hypot(a,b)-10)/15)*smooth((L-15)/20), smooth(x)=clamp(x,0,1)^2*(3-2*clamp(x,0,1)). This protects some dark/low-chroma pixels, but is not a semantic mask; lips/eyes can shift, mask depends on per-pixel color and can differ between states. Convert back to sRGB8, clip/round; leave zero alpha bytes and all alpha channels unchanged. No gamut-mapping optimization. Preserve original authored map, mesh and sequence exactly; source asset untouched. No per-capture normalization yet.

## Results
| Variant | Mean deltaE76 central fit | Mean deltaE76 held-out |
|---|---:|---:|
| Original |21.80|16.54|
| Shared palette only|21.80|16.54|
| Shared palette + 50% grade|11.03|7.82|
| Shared palette + 100% grade|3.79|10.28|
Distance is Euclidean Lab difference of regional median colors, not a validated whole-face perceptual metric. Palette-only changes fallback but not these nearly opaque map pixels. Full grade achieves best central match but worsens held-out compared with half grade; visibly oversaturated orange in several areas. 50% best tested compromise, not an optimized optimum. Neutral-to-expression average fitting patch distance varies 3.03–7.93 originally, 3.04–7.84 half grade, 3.12–8.18 full grade; common offset does not remove capture-specific drift. No frame-to-frame perceptual or semantic readability validation.

Actual Node renderer executed 40 static 400² views (4 variants x 5 appearances x 2 yaw angles), and 108 animated 240² panels (36 samples of original 3-second sequence at 25 degrees x 3 variants); no actual browser timing. Runtime.load accepted each asset; Python assertions verified all alpha and zero-coverage pixels, authored map, geometry and sequence unchanged. Comparison sheet shows subset of static renders and GIF uses 12 samples/s with 80/80/90ms durations. No new rendering behavior. No hardware, browser/Studio load or full-body material tests in this trial; derived variants use unchanged v1 format and pass runtime load. Package supplied locally with actor variants, original control, Python/JS harness, sample map, numerical results and comparisons. No actor textures committed.

## Recommendation
Use half-grade as provisional starting point, not final complexion. Creator compare original, shared-only, half and full inside Studio. Consider inverse/compromise grade that reduces the iconic orange cast instead of forcing the photo to match it. Next Studio color workspace should have explicit reference selection, shared fallback swatch, reversible shared grade (strength, hue/chroma/lightness), skin-region sampling and before/after animation; preserve original maps and independently adjustable capture-specific offsets with explicit user confirmation. Distinguish authoring source from exported graded copies. Shared palette does not solve spatial shading, scalp/ears or face/body seam. No need to spend Tripo credits until target complexion and reference direction accepted; full-body import then inspect UVs, face relief and base color, with no assumption of accurate de-lighting or compatible topology.
