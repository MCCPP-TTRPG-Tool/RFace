# Figure 01: hair and clothes on one moving figure
Date: 2026-12-25. Page: [Figure Lab](../figure_lab.html).

## What it is
Hair Lab's hair and Clothing Lab's clothes on the same body, with both sets of controls. The page is built from the two labs by `prototype/tools/build_labs.py`; there is no second copy to keep in step. `prototype/src/together.js` is the only part of its own.

## How the two meet
- The figure carries the head, so hair follows every step, turn and squat.
- Each low point of a strand finds the nearest cloth, or bare skin, every fourth frame and keeps to it in between.
- Hair feels the clothes. Clothes do not feel the hair, which weighs next to nothing beside them.
- Rain, drying, dust and mending work on both. Hair has its own Weathered slider, because the cave has no rule for hair.

## Faults found while joining them
| Seen | Cause | Result |
| --- | --- | --- |
| Hair folded back and forth above a coat collar | Each cloth point was treated as an endless flat surface, so hair past the edge lay on air | Strands folded past 90 degrees at rest: 63 to 5 |
| Hair bunched at the collar while walking | Friction held hair still against the room, not the moving body | 14.9% of strands to 0% |
| A step in the neck | The body's neck was wider than the head's | Narrowed to meet it |
| Holes in a turning skirt, ragged armholes, cut-off hands | Drawing faults | Fixed in both labs |

## Sweep
Eight outfits, four kinds of hair, four movements: 32 combinations, each hair type with each movement.
- Hair under cloth: 5.8% of low points at worst (braids, arms raised). In 24 of 32 combinations, none.
- Hair in skin: 3.3% at worst, in a fast turn.
- Strands folded back: 11.7% at worst (braids over a coat, arms raised).
- Cloth crossing the layer below: 2% of points at worst, in deep squats.

## Cost
In the cloud computer's single thread, walking, one figure with a dress and 48 cm hair took about 15 ms a frame close, 14 across a room and 10 across a street. 24 walking figures took about 9 ms together, with baked folds and crowd hair. A frame at 60 a second is 16.7 ms. Drawing on a real graphics card was not measured.

## Checks
`node prototype/checks/figure_lab.check.js`. Needs Playwright.

## Left open
- **Patents and hair.** The hair movement corrects positions and takes its speed from them. That may fall under the same NVIDIA patents the cloth avoids. Ask a lawyer before shipping, or move hair to the cloth's method.
- Hair does not press on cloth, get caught under a coat being put on, or tuck into a collar.
- Raised arms gather braids at the shoulder.
- Crowd figures share one outfit and one hairstyle.
