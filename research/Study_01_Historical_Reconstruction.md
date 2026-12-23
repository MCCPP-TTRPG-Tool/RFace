# RFace Study 01 — Historical reconstruction: photographic facial performance
Status: provisional research, 2026-11-27. First of five foundational studies. No software implementation or original asset inspection. Creator's intended use includes folder-based photo import, projection onto an existing head, photographic transitions/overlays over authored NPC faces, and subtle facial performance during thought. Preserve these as experimental goals, not claims about Siren.

## Sources re-opened and read
S1 [Siren Maniacs: Character Creation](https://forbidden-siren.ru/index/siren_character_creation/0-178), English translation by Chelsea, figures 01–08 and production text. Surrounding character photography uses eight simultaneous cameras; textures are derived from photos and applied to actor-proportioned polygonal models. Body movement captured separately. This is not proof of automated photogrammetry or eight cameras for each expression.
S2 [Siren Maniacs: Capturing the expressions](https://forbidden-siren.ru/index/siren_maniacs_face_capture/0-179), same translation, figures 09–16 and text. Facial expressions captured independently of costume/body motion, head kept stationary, full face rather than mirrored halves. Photos become textures applied to model faces. Does not specify original runtime interpolation, texture packing or jaw system.
S3 [Isao Takahashi interview](https://forbidden-siren.ru/index/siren_maniacs_isao_takahashi_interview/0-152), art director interview. Production context and full-face approach. Alternate English host fftranslations.atspace.co.uk timed out. These translations are not independent corroboration of one another; original Japanese not inspected.
S4 [Siren 2 Maniacs: Unique Methods](https://forbidden-siren.ru/index/siren_2_maniacs_the_unique_methods_that_breathe_life_into_the_characters/0-281), same translation. Confirms continuity of actor-based approach, separate facial capture, desire to retain unexpected human performance.
S5 [Siren 2 Maniacs: Creating the Characters](https://forbidden-siren.ru/index/siren_2_maniacs_creating_the_characters/0-283), same translation, facial animation text and caption. Explicitly describes digital video camera, stabilized head, 22 basic cuts, 2 standby, 2 insertion, additional cutscene cuts; multiple textures blended in combination with movement of jaw-area bones. The 26+ count and hybrid technique are documented for sequel only. Cut categories are not necessarily a set of static stills, visemes or intensity levels; exact meanings unresolved.
S6 [Making of transcript](https://gamefaqs.gamespot.com/ps2/918848-siren/faqs/29652) and [capture footage](https://www.youtube.com/watch?v=ac3kE8j1r7k): located as follow-up references, not independently watched or fully read in this pass. Figures in S1–S5 linked but not visually inspected in this pass. User's rough transcription of unidentified Unreal recreation is user-provided comparative evidence, not independently verified.

## Historical reconstruction
Original Siren (2003): actor casting and costume preparation -> simultaneous multi-angle body photography and body motion capture -> actor-proportioned mesh and photo-derived surface textures. Independently, stabilized actor head -> photographs of varied expressions -> full-face texture authoring -> application to model. Separate capture allows detailed facial performance without needing actor body pose to match. Full-face recording retains left/right differences. Do not equate full-face texture with a full 360-degree head atlas.
Siren 2: retains actor-based method; explicit multiple expression texture blending and jaw-area bone animation. Real-time editing of facial performance mentioned. No exact blend equation, number of simultaneous texture inputs, interpolation timing or UV mapping algorithm documented. No assumption that original and sequel use identical code. Distinctive appearance is a plausible interaction of captured performance, surface shading baked into photos, geometry and game lighting, not proven single cause.

## Evidence ledger
| Proposition | Status |
|---|---|
| Original model based on actor proportions | documented S1 |
| Separate facial capture, stabilized head | documented S2 |
| Full-face texture, not mirrored halves | documented S2 |
| Original uses exact two-texture linear crossfade | unknown |
| Sequel blends multiple expression textures | documented S5 |
| Sequel jaw-area skeletal motion accompanies textures | documented S5 |
| Sequel 26 plus additional cuts | documented S5 |
| Original same expression count or jaw rig | unknown |
| Sprite sheet used by original | unknown |
| Full facial video played directly on mesh at runtime | unknown |
| Automatic head reconstruction / landmark warping | unknown |
| Exact resolution, UV coverage, compression, palette, GS passes and memory | unknown |
| Thinking-triggered photographic overlay in original | not supported; RFace creator proposal |

## Modern analogue
User describes low-poly head, two photographic expressions, UV-derived textures, sprite sheet and crossfade in Unreal. This is a plausible functional analogue of the documented sequel principle, not evidence about native PS2 implementation. Sprite sheet is storage choice; separate images can serve same abstract operation. PS2 fixed-function texture compositing could plausibly support blending, but no specific historical hardware path established. Avoid reverse engineering hardware from visual effect alone.

## RFace conceptual adaptation
Start with an existing original UV-unwrapped head and an authored base face; folder of neutral and expression images from one consenting or synthetic actor. Preserve originals and asymmetry. Import does not imply valid projection: register pose, camera, landmarks, UV coverage, illumination and identity consistency. Frontal photo cannot describe unseen sides; use explicit coverage mask and neutral fallback. Separate photo capture from UV expression textures. Compare static base, photo neutral, photo-to-photo transition, base-to-photo overlay/replacement and return to base. A crossfade may ghost moving features; distinguish technical defects, expressive irregularities and deliberate artifacts. Use simple interpolation baseline before warping or jaw motion. Do not assume photographic overlay is historically documented; it is a new artistic experiment. Thinking is not a directly observable emotion: runtime cues must remain ambiguous, driven by authorized behavior presentation rather than exposing hidden cognition. No runtime AI needed.

## Proposed tests
F01 fixed head neutral photo projection vs authored base, rotate camera; detect missing coverage and seams.
F02 two registered expression maps on same head; sample blend endpoints and intermediate states; evaluate ghosting.
F03 compare full asymmetric face vs intentionally mirrored control.
F04 compare texture-only vs synchronized jaw (sequel-inspired), inspect silhouette and mouth interior.
F05 base-to-photo and photo-to-base transition; preserve identity and test stylistic discontinuity.
F06 synthetic image inconsistencies vs consistent controlled photography, same pipeline; document failures rather than silently fix identity.
All NOT_RUN. Historical research does not validate these methods.

## Next four studies
02 photographic registration and projection: folder contract, camera/landmark alignment, UV baking and confidence masks.
03 photographic expression animation: crossfade, morphing, masks, timing, storage.
04 hybrid representation: authored base, photographic performance overlay, jaw/eye articulation, cognitive presentation and visibility.
05 experimental software: bounded working prototype commission, then implementation only after review. First proof one original head and two photos, no auto reconstruction or population system.
