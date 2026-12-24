# Hair 01: type-first hair
Date: 2026-12-24. Page: [Hair Lab 0.2](../hair_lab.html).

## The question
Can hair be described the way it works in life (what grows, how long it is, how it is cut, then how it is worn) instead of picked from a list of finished hairstyles? And can it move like hair rather than sit like a helmet?

## How it works
- **Hair type.** Curl pattern (1A to 4C), strand thickness and density set shrinkage, curl size, stiffness, weight, volume and frizz. Curl radius is not chosen: it follows from how far the strand springs back from its real length. Water relaxes the curl and adds weight.
- **Length and cut.** Length is the real strand length, 1 to 95 cm. Layers, sides and fringe change the length of each strand. Coily hair of 48 cm hangs at roughly 16 cm, as it does in life.
- **Styling.** A style only moves strands. A tail routes each strand over the scalp to a tie, and a strand that is too short stays loose. The page shows how much hair reaches each tie and closes options that cannot work yet. Cut tied hair and pieces fall out. A bun or braid needs enough left beyond the tie. Twists slip out of straight hair unless there is hold.
- **The cloth part.** 470 guide strands of 30 points are simulated at 120 steps a second. Neighbours on the same side of the parting are linked point to point like threads in a fabric. The Cling slider goes from separate strands to a sheet. Gravity, wind, stiffness, friction, and collision with the head and shoulders act on the guides.
- **Drawing.** 4,000 to 42,000 visible strands follow the guides on the graphics card in locks that share a curl, with a shadow map for depth. The page draws fewer strands if frames stay slow.

## Checks
`node prototype/checks/hair_lab.check.js` runs five independent parts side by side in Chromium. They cover: 13 looks settle, stay outside the head and body and keep their length; tails lag the head; cling holds neighbours closer; wind carries the ends; slicked hair lies on the head; long hair clears the shoulders; the reach rules; and the controls, recipe loading, reload and page widths.

Two faults found while building it, and why the code looks as it does:
- Feeding 0.92 of the length correction back into velocity left free-hanging tails crumpled and never at rest. 0.5 settles.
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

## Left open
- Frame rate on a real graphics card has not been measured. Everything here ran on a software renderer.
- Strands do not collide with each other. Volume comes from layered clearance and stiffness, so a crossed-over mass can pass through itself.
- Hair pulled into a tail still shows small points along the temple in side view. There are no shaped baby hairs.
- A brow fringe catches more light than the hair beside it, and long front locks can show a pale band of shine.
- Mid-length twists still spread wide at the sides before they drop.
- Restyling (dragging a length or hold slider) costs roughly 35 to 80% more than in 0.1 here: 95 to 215 ms on the software-rendered test machine.
- Ears are part of the head's collision shape, so hair cannot be tucked behind one.
- No cornrows, locs, rollers, heat styling or accessories, and no beard or brows.
- The head is the plain Head 003R mannequin. Hair is not connected to the studios, to a photographed face or to the runtime actor format, and there is no hair export beyond the text recipe.
