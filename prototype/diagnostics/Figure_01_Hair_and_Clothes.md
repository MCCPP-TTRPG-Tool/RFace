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
- Hair under cloth: 6.0% of low points at worst (curls over a hide top, arms raised). None in 16 of 32. Average 0.6%, from 0.8% before.
- Hair in skin: 0.1% at worst, from 3.3%. Hair beside clothes now also notices a bare arm swinging through it.
- Strands folded back: 8.3% at worst (braids over a coat, arms raised), from 27%. Average 0.7%, from 2.8%.
- "Before" is the older hair movement, measured the same way. **Correction:** the first version of this sweep kept a tied-back style from one combination to the next, so some rows were too easy, and the worst folding was given as 11.7%.
- Cloth crossing the layer below: 2% of points at worst, in deep squats.

## Independent review
A reviewer who had not seen the work written proved nine faults by running the pages. All nine are fixed, and nearly all now have a check:
- After a reload or undo, a crowd showed bodies without heads.
- Wide open garments fell off the figure. Short trousers dropped loose points.
- In a crowd and across a street, 86% of long hair hung inside a coat. Now 0% in the same test: hair rests on the settled folds, held to the chest.
- Wetness and dirt on hair and clothes overwrote each other. They are now one state, moved from either tab.
- A button pressed while an outfit was being sewn stopped the page.
- Hair undo changed the crowd's level of detail, the layer list had lost its colours, and wind was not saved.

The first version of the crowd fix still failed its check, because each head only ever looked up the same quarter of its strands. That was corrected.

## Cost
In the cloud computer's single thread, walking, one figure with a dress and 48 cm hair took about 15 ms a frame close, 5 across a room and 3.5 across a street. 24 walking figures took about 11 ms together, with baked folds and crowd hair. A frame at 60 a second is 16.7 ms. Drawing on a real graphics card was not measured.

## Checks
`node prototype/checks/figure_lab.check.js`. Needs Playwright.

## Left open
- **Patents.** Hair now moves by forces, as the cloth does (Hair Lab 0.10). That is my reading of the claims, not legal advice. Ask a lawyer before the game is sold.
- Hair does not press on cloth, get caught under a coat being put on, or tuck into a collar.
- Raised arms gather braids at the shoulder.
- Crowd figures share one outfit and one hairstyle.
