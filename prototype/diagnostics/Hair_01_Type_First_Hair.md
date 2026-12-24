# Hair 01: type-first hair
Date: 2026-12-24. Page: [Hair Lab 0.1](../hair_lab.html).

## The question
Can hair be described the way it works in life (what grows, how long it is, how it is cut, then how it is worn) instead of picked from a list of finished hairstyles? And can it move like hair rather than sit like a helmet?

## How it works
- **Hair type.** Curl pattern (1A to 4C), strand thickness and density set shrinkage, curl size, stiffness, weight, volume and frizz. Curl radius is not chosen: it follows from how far the strand springs back from its real length. Water relaxes the curl and adds weight.
- **Length and cut.** Length is the real strand length, 1 to 95 cm. Layers, sides and fringe change the length of each strand. Coily hair of 48 cm hangs at roughly 16 cm, as it does in life.
- **Styling.** A style only moves strands. A tail routes each strand over the scalp to a tie, and a strand that is too short stays loose. The page shows how much hair reaches each tie and closes options that cannot work yet. Cut tied hair and pieces fall out. A bun or braid needs enough left beyond the tie. Twists slip out of straight hair unless there is hold.
- **The cloth part.** 470 guide strands of 30 points are simulated at 120 steps a second. Neighbours on the same side of the parting are linked point to point like threads in a fabric. The Cling slider goes from separate strands to a sheet. Gravity, wind, stiffness, friction, and collision with the head and shoulders act on the guides.
- **Drawing.** 4,000 to 24,000 visible strands follow the guides on the graphics card in locks that share a curl, with a shadow map for depth. The page draws fewer strands if frames stay slow.

## Checks
`node prototype/checks/hair_lab.check.js` runs five independent parts side by side in Chromium. They cover: 11 looks settle, stay outside the head and body and keep their length; tails lag the head; cling holds neighbours closer; wind carries the ends; the reach rules; and the controls, recipe loading, reload and page widths.

Two faults found while building it, and why the code looks as it does:
- Feeding 0.92 of the length correction back into velocity left free-hanging tails crumpled and never at rest. 0.5 settles.
- Fading strands thinner than a pixel made thick hair see-through on small screens, because equal fades hit the same samples. A matching share of strands is now drawn one pixel wide.

## Left open
- Frame rate on a real graphics card has not been measured. Everything here ran on a software renderer.
- Strands do not collide with each other. Volume comes from layered clearance and stiffness, so a crossed-over mass can pass through itself.
- Slicked-back hairlines are a little ragged, and there are no baby hairs.
- Ears are part of the head's collision shape, so hair cannot be tucked behind one.
- No cornrows, locs, rollers, heat styling or accessories, and no beard or brows.
- The head is the plain Head 003R mannequin. Hair is not connected to the studios, to a photographed face or to the runtime actor format, and there is no hair export beyond the text recipe.
