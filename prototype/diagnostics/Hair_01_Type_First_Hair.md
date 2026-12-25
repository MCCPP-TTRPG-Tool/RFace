# Hair 01: type-first hair
Date: 2026-12-24. Page: [Hair Lab 0.10](../hair_lab.html).

## The question
Can hair be described the way it works in life (what grows, how long it is, how it is cut, then how it is worn) instead of picked from a list of finished hairstyles? And can it move like hair rather than sit like a helmet?

## How it works
- **Hair type.** Curl pattern (1A to 4C), strand thickness and density set shrinkage, curl size, stiffness, weight, volume and frizz. Curl radius is not chosen: it follows from how far the strand springs back from its real length. Water relaxes the curl and adds weight.
- **Length and cut.** Length is the real strand length, 1 to 95 cm. Layers, sides and fringe change the length of each strand. Coily hair of 48 cm hangs at roughly 16 cm, as it does in life.
- **Styling.** A style only moves strands. A tail routes each strand over the scalp to a tie, and a strand that is too short stays loose. The page shows how much hair reaches each tie and closes options that cannot work yet. Cut tied hair and pieces fall out. A bun or braid needs enough left beyond the tie. Twists slip out of straight hair unless there is hold.
- **The cloth part.** 470 guide strands of 30 points are simulated at 120 steps a second. Neighbours on the same side of the parting are linked point to point like threads in a fabric. The Cling slider goes from separate strands to a sheet. Gravity, wind, stiffness, friction, and collision with the head and shoulders act on the guides.
- **Drawing.** 4,000 to 42,000 visible strands follow the guides on the graphics card in locks that share a curl, with a shadow map for depth. The page draws fewer strands if frames stay slow.

## Checks
`node prototype/checks/hair_lab.check.js` runs five independent parts side by side in Chromium. They cover: 13 looks settle, stay outside the head and body and keep their length; tails lag the head; hair does not tremble when the head turns; no strand twitches while the head is still; hair covers the scalp evenly at the lowest density; cling holds neighbours closer; wind carries the ends; slicked hair lies on the head; long hair clears the shoulders; twists hang close; the reach rules; and the controls, recipe loading, reload and page widths.

Two faults found while building it, and why the code looks as it does:
- Feeding 0.92 of the length correction back into velocity left free-hanging tails crumpled and never at rest. 0.5 settles. (Replaced in 0.10.)
- Fading strands thinner than a pixel made thick hair see-through on small screens, because equal fades hit the same samples. A matching share of strands is now drawn one pixel wide.

## 0.2: what the ArtKit inspection found
Strands were exported from the page as geometry and run through ArtKit's `inspect-artwork.py` Blender adapter (six sides plus hairline and shoulder close-ups), and 24 matched pictures were kept with `compare_assets.py`. The adapter was called directly from Python because the ArtKit command-line app was not built here. Its verdict is only BASELINE: it recorded views and did not judge the hair.

| Seen in 0.1 | Cause | Change in 0.2 |
| --- | --- | --- |
| Combing back with hold made a mane, 7.5 cm off the scalp on average | Hold kept a strand straight while the head curved away | Each strand is groomed along the scalp first, and stiffness holds that shape: 1.9 cm |
| Long hair piled on the shoulders (18% of strands) | Ball-ended shoulders, and nothing to send hair either way | Sloped shoulders, hair slides off the ridge (5%), and a new setting: both sides, behind or in front |
| Coily hair split into two lobes at the parting | The comb direction ruled every hair type | Coily hair grows outward and ignores the parting |
| Very short hair was patchy and flat | Strands sank into the coarse scalp | Short hair stands up, clears the skin, and gets more strands |
| Hard edge at the hairline, bare spot at the crown | Full-width strands started at a line; the comb split at the crown | Roots thin out and taper at the edge; the crown is combed back and down |
| Orange browns, white plastic shine, rod-like tail | Oversaturated tone, one broad highlight, constant tail width | Calmer colour and shine; the tail fills out, then tapers |

The three new measurements above are checks, and all three fail on the 0.1 page.

## 0.3: temple, shine and twists
- **Points along the temple.** Two causes. The hairline curve flattened at each control point and made steps; it is now one smooth curve. The hairs of a lock also all started on one line, like a flat brush; along the hairline they now start at staggered places. Strands dipping under the skin was tested and ruled out: the points stayed when the head was hidden.
- **Pale fringe and bands of shine.** Every strand reflected at nearly the same angle, and the wide sheen was greyer than the hair. Angles now vary more, the white glint is weaker and the sheen carries the hair's own colour.
- **Wide twists.** Twists were groomed outward along their whole length like loose coils. They now hang by their own weight. A new check covers this and fails on 0.2.

## 0.4: trembling hair
Creator review of 0.3: hair wobbled badly when the mannequin moved, and short hair vibrated. Measured as the distance tips shake around their own smoothed path, in head space: 10 mm at 8 cm and 33 mm at 20 cm during a gentle head turn, and it carried on after the head stopped. The solver was exciting itself.

- **What fixed it.** Each point now takes on part of the movement of the point before it, so a strand resists being bent quickly, and hair near the scalp settles onto the head's own motion. Both fade with length, so long hair and tails still swing. In the same turn, tremble at 8 and 20 cm is now 0.1 mm or less. Under a fast back-and-forth mouse drag it fell from 15.7 to 2.3 mm at 8 cm, 43.9 to 4.6 mm at 20 cm and 72.6 to 20.2 mm at 48 cm; those figures include some ordinary swing.
- **What did not.** Scalp friction worked against the room instead of the head. That is corrected, but alone it changed almost nothing. Removing the length feedback made the trembling up to about five times worse, depending on length.
- **The cost.** Long hair and tails swing less than in 0.3: a ponytail trails the head by up to 23 degrees in a shake, down from 88.

## 0.5: twitching at rest
Creator review: very long 3C hair with full density and layers twitched with the head still. Reproduced: the liveliest tip moved 7.7 mm per frame at those settings, and about 100 mm with layers at 0. Straight hair combed up did the same.

- **Cause.** The length correction fed back up each strand also ran where hair was slack or standing up. The links between neighbouring strands amplified that, so it never settled. It now runs only where a strand is pulled taut. All four looks in the new check now stay under 0.1 mm.
- **Why it was missed.** The rest check covers 13 looks and averages over all hair, which hides a few twitching strands. The new check follows the liveliest tip.
- **Still moving.** Very long, fine hair combed straight up keeps a tremor of 1 to 3 mm per frame in its liveliest strand.

## 0.6: how hair is spread over the scalp
Creator review at 30% density: bare patches on the crown, a bald strip around the fringe, a wide zigzag parting and lone loops at the hairline. The number of strands is unchanged; only where they grow and which way they go.

- **Bare patches.** Roots were scattered at random, which always leaves clumps and holes. Each root now goes where the largest gap is, and the hairs of a lock fan out evenly.
- **Zigzag partings.** A lock took its side of the parting from the nearest guide strand, about 1 cm away. It now uses its own position.
- **Bald strip at seams.** Hair on the two sides of a parting or fringe is combed apart. Hair beside a seam now starts at the seam, and overlaps around a fringe.
- **Curls and partings.** Loose curls no longer split along a hard line; the direction turns gradually. Curls start short at the hairline.
- **Scalp tint.** The painted scalp under thin hair is darker, which accounts for a small part of the gain.

Bare scalp seen from above, 0.5 to 0.6: short 3C 5.8% to 0.3%, fringe 3.6% to 0.9%, centre parting 5.4% to 0.8%, short 4C 9.2% to 0.6%. The page takes about 0.7 s longer to load on the software renderer (5.6 to 6.2 s).

## 0.7: parts
Creator review of 0.6: a 1 cm crop showed a bald ring around the fringe and bands beside the part. That was new in 0.6: roots near a seam were all moved up to it, which emptied the strip they left. Long hair hid it.

- **Fix.** Roots now crowd towards the seam, most at the line and gradually less away from it, so the spacing stretches without opening a hole. Bare scalp on the crop at the line, beside it and further out: 0%, 3% and 51% in 0.6; 22%, 17% and 14% now. Very short hair no longer forms a part or a fringe unless one is shaved in, stands clearer of the scalp and has darker stubble under it.
- **Parts are three choices, not a list of styles.** How far over (5:5 to 9:1), the line (straight, diagonal, curved, zigzag), and how clean it is, from blended to a razor line. Curls hide a part by default and hold one when it is combed in clean. Two tails get a part front to back.
- **Sources.** The creator's reference photos; [Curl Centric](https://www.curlcentric.com/how-to-part-your-hair/) on straight, diagonal and curved parts; [W Korea](https://www.wkorea.com/?p=455631) and other Korean guides found by search, on ratios such as 7:3 and on straight, zigzag and curved lines; [hair.com](https://www.hair.com/hard-part-haircut.html) on shaved parts. These were read as search summaries, not in full. The Curl Story page the creator linked returned no text and was not used.

The coverage check now uses a blended part, because a natural part is meant to show; the part has its own checks. Restyling took up to about a quarter longer in one timing run.

## 0.8: bald spots everywhere, and the cost of a crowd
Creator request: go through every option for bald spots, tighten the distribution, and find out what a couple dozen characters would need.

**The sweep.** 147 looks: every option in turn on several hair types and lengths, mostly at the lowest density, and 40 random mixes. Each was seen from six sides. The measure is the widest circle of bare scalp that fits anywhere, leaving out the drawn part and the hairline.

| | 0.7 | 0.8 |
| --- | --- | --- |
| Widest bare circle in any look | 16.2 mm | 4.2 mm |
| Looks with one over 4 mm | 46 | 1 |

- **Holes in long curls.** Drawing curls takes many points, so long curls had few, widely spaced locks. Locks are now smaller and more numerous, with short hairs of few points between them.
- **Rows on crops and tapered napes.** The hairs of a lock were spread along the direction they lie, which stacks them in rows. They now spread over the scalp. This also breaks up the faint rows on a 1 cm crop, whose crown is still thin at the lowest density.
- **Bare strip between tied and loose hair.** It is now treated like any other seam, and the two sides overlap.
- **Bare point on the crown of hair combed forward.** Roots there now close in on the whorl.

What remains is very short hair at the lowest density, which is thin all over rather than patchy.

**Cost.** Measured on a software renderer, so the graphics side is counted in points, not timed.

| Seen from | Points per head | Movement per frame |
| --- | --- | --- |
| Close | 1,360 to 1,840 thousand | 5 to 7 ms |
| Across a room | 340 to 480 thousand | 1.0 to 1.6 ms |
| Across a street | 90 to 180 thousand | 0.5 to 0.7 ms |
| Crowd | 20 to 120 thousand | 0.2 to 0.3 ms |

- **Sliders.** One change takes 27 to 63 ms, down from 71 to 204. Which guides are nearest to a root never changes, so that is worked out once, and the scalp is repainted only when it must be. A drag now restyles with the newest value only, leaving time for the animation between.
- **Levels of detail.** Roots and guides are ordered so that any first part of them is already even, so a level simply uses fewer. Hairs get wider to make up. Ends stay within about 2 cm of the close version.
- **Sleep.** Hair that has come to rest costs nothing until the head, wind or hand moves. All ten looks tried fell asleep within 7 s.
- **24 heads.** Each moves on its own. Together they take about 18 ms of movement per frame across a street and 9 ms at crowd detail, in one JavaScript thread, with all of them moving. A frame at 60 a second is 16.7 ms, so a game would mix levels, and move this work to the graphics card or to several threads.
- **A cause of twitching found on the way.** The push that slides hair off the shoulder switched on at one exact height, so strands resting there flickered. It now fades in, and hair on the shoulder ridge fell to 1.1%.

## 0.9: a real RFace head
The mannequin was already Head 003R without a face, so the scalp, hairline, ears and collision shape are exactly those of an RFace head. What was missing was the face.

- **The face.** Seven expressions of the archived female Rodaycian portraits, drawn and photographic, are lined up to the head's own anchor points and stored as one 105 KB picture (`prototype/tools/bake_face_cards.py`). Eyes and mouth change separately, as in the regional trials, and a slider runs from drawn to photographic.
- **Expressions and hair.** As everywhere in RFace an expression changes the picture, not the shape, so the hair does not move with it. A jaw or brow that changes shape would need the hairline and collision shape to follow; that is not built.
- **Skin colour.** The page's lighting turned her skin yellow. The face now cancels that: a lit cheek measures 198 120 92 against 188 124 94 in the portraits. The skin swatches apply to the mannequin only.
- **Tucked behind the ears.** Hair in front of the ear is drawn back over it and dropped behind. Of the guide strands, 13 fall in front of the ears when loose and none when tucked, also after a hard shake. It needs a part, 16 cm of hanging length, and hair that is not too springy.
- **Rights.** The portraits are generated pictures of a fictional person made for this project. The archive calls them provisional and not approved character designs; check the terms of the tool that made them before shipping them in a game.

## 0.10: hair moves by forces, as the clothes do
Until 0.9 each step guessed where every point would go, corrected the guess, and took the speed from the corrected place. NVIDIA holds active US patents on that recipe. The step was rewritten, not reworded:

| | Up to 0.9 | 0.10 |
| --- | --- | --- |
| What a rule changes | Where a point is | Only how fast it moves |
| When points move | Several times a step | Once, at the end |
| Where speed comes from | The corrected position | Forces: weight, air, springs, tension, contact |
| Length of a strand | Each point put back at its exact distance, root to tip | A stiff thread. The tension in the whole strand is solved together and pulls on both ends of each segment, so hair gives up to about half a percent when shaken |

- **Same styles.** Ten looks were pictured side by side. The six at rest match.
- **Tension carries the hair.** With the tension solve switched off, 48 cm hair trembles about ten times as much.
- **Found on the way.** A strong pull threw very short segments past upright and back, so a pulled segment now resists turning. Light ends cracked like a whip after a hard turn, so air now holds back fast hair more than slow hair. Hair folded flat on itself in fast turns, so tight bends in hanging hair now spring back. Very short pieces are now stiffer than long ones, as in life. Strands in a tail or braid rub against each other, or a few tips circled for ever.
- **Independent review.** A reviewer who had not seen the reasoning found no place left where a position is guessed and corrected. It proved one defect: long hair combed up stood in a pile instead of falling back. Fixed, with a check. It also called the first length rule too close to the old one, so that rule was replaced by the thread described above. The replacement came after the review and has had only the automatic checks and about 1,800 random setting changes, none of which broke.
- **Calmer.** In hard shakes the ends swing a little less than before. That comes from the added air drag and bend damping.
- **Cost.** 24 walking figures take about 10 ms, as before.
- **What this does and does not settle.** The new step doesn't follow the recipe in the claims as I read them. It is still a reading by a non-lawyer, and a thread keeps each point near its neighbour, down to the roots, which the third patent (long range attachments) words broadly. Have a lawyer look before the game is sold. See [Clothing 01 research](../../research/CLOTHING_01_Fabric_Cut_and_Layers.md).

## Left open
- Only one face is included. The male set has no expressions, and the sides and back of the head carry a plain skin tone because the portraits are frontal.
- The levels are chosen by hand. A game would pick them by distance and blend between them; the switch is visible up close.
- Box braids and twists keep one braid per guide, so they save less at the far levels.
- Parts do not show in hair tied into one tail or bun. A part cannot stop short of the crown, and geometric sections are not covered.
- Frame rate on a real graphics card has not been measured. Everything here ran on a software renderer; the crowd test shows the real figure on the machine it runs on.
- Strands do not collide with each other. Volume comes from layered clearance and stiffness, so a crossed-over mass can pass through itself.
- There are no shaped baby hairs.
- No cornrows, locs, rollers, heat styling or accessories, and no beard or brows.
- Hair is not connected to the studios or to the runtime actor format, and there is no hair export beyond the text recipe.
