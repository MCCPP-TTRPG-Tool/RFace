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

## Full wind
Turning the wind right up showed faults that no check had covered. Found and corrected:
- **Hair and clothes blew in opposite directions.** Each had its own wind. They now share one, gusts included.
- **A leg came through a full skirt.** Points at a wide hem were up to 14.5 cm apart, further than a calf is wide. Wide hems now have more points, and the body is also checked between points that are far apart. In a full gown, threads through a leg went from 1.5% to under 0.1%.
- **Layers blew through each other.** Clothes under a coat felt the full wind. Covered cloth is now sheltered, and the side away from the wind is pushed less. Worst depth for trousers and shirt under a buttoned front went from 34 to 5 mm.
- **Skin showed at the top of the legs** where wind wedged a skirt between them. Hanging skirts are now held only between parts that face each other.

Then, from the user's own pictures:
- **Skin still showed at the top of the legs.** The real cause: the drawn body ended in a flat edge there, up to 15 mm outside the shape cloth rests on. The drawn body is now rounded off to match (2 mm at most), and a check compares the two.
- **Hair went through the neck while "How far over" was moved.** Strands changing side were dragged straight across, up to 44 mm deep. They are now lifted over and laid down on the new side, and hair always feels the neck, even beside a neckline. Now 0 mm.
- A small skin speck on the shoulder in the same pictures could not be reproduced and is not known to be fixed.

Holes at the arms and chest, and folds (from two more of the user's pictures):
- **Arms came out of their sleeves.** Changing from one movement to another moved the wrists about a metre in one frame, and the sleeves were left behind. In a crowd, that broken outfit was then copied onto everyone. Limbs now travel to the new movement over 0.9 seconds.
- **Skin showed at the armhole and elbow.** Skin is tucked in where cloth covers it, but the test only looked at one piece of the garment at a time, and looked up and down even along an arm held out sideways. It now looks along the limb, and at every piece near the shoulder joint.
- **Folds locked together.** Folds that had already crossed kept pushing on each other. They now let go, and folds are noticed a little earlier. Threads passing through their own garment, before and after: dress 7-8% to about 4-5%, full satin gown 28% to 15%, skirt 17% to 10%, very loose top unchanged at 9%. It costs 1 to 5 ms a frame. Crossings are fewer, not gone.
- Tried and dropped: sliding crossed folds apart along the line where they cross (no better in either direction), a firmer push between folds, looking every frame (costs too much on a gown), and letting the whole armhole rest on the arm (loose sleeves twisted).

Tangled gowns:
- **The cause.** A gust went from nothing to full in one frame and threw one side of the skirt straight through the other. In life the air between two folds has to be squeezed out first. Folds now feel that cushion from about 4 cm apart, and a gust builds over about a second.
- **Threads passing through their own garment**, average over sway in full wind, a turn, then standing: gown 15.7% to 2.6%, skirt 7.9% to 0.9%, dress 4.7% to 3.0%, coat over shirt 10.3% to 4.9%. The cost is the same: a faster search for crossed folds pays for the cushion.
- **Hair under a dress in full wind** fell from about 9% to 1%, because the cloth no longer folds over it.
- **Specks on the shoulder and elbow.** The test for covered skin looked up and down even on top of a shoulder, and only 2.7 cm around, about one thread point. It now looks across the shoulder, and 4 cm around. In 12 outfits standing, walking and reaching, no holes were found.
- Tried and dropped: finding the whole patch that has passed through and drawing it back (no better, and one setting tore the gown apart), fewer steps a frame (stretches the gown), skipping body checks for cloth far away (no faster), a wider cushion (fewer crossings still, but the cloth stretches). No cushion between a sleeve and the body of the garment: it opened the armpit.

Faster cloth (milliseconds a frame for the cloth alone, on the test machine, same tangling and no cloth in the body): gown 21.6 to 13.5, dress 10.8 to 7.5, skirt 10.7 to 6.5, trousers, shirt and coat 28.9 to 21.5.
- Each thread's direction and its answer to a pull are worked out once and used for both passes.
- Each point keeps a short list of the body parts near it, renewed every fourth step, in place of testing the whole body each time. Compared with the old test at 160,000 spots: no difference. In 3.8 million contacts, none missed.
- Folds that have crossed are searched for half as often, and fold contacts run in one plain loop.
- A mistake caught on the way: the lists were first built before the body parts were labelled, so cloth felt only the torso, and looked faster than it was. A check now asks for every part of the body by itself.
- Tried and dropped: skipping map squares too far off to matter when searching for the layer beneath (no faster).

Tried and dropped: having each point remember which side of a neighbouring fold it is on. It locked folds on the wrong side and pulled a wrap open.

Still wrong in full wind:
- Light, very full cloth still passes through its own folds, about as much as before or a little more (gown about 11% of threads, 8% before).
- What is worn under an open coat can still poke through it in spots, up to 36 mm deep in one run (28 before), though under 1% of points.
- A moderately flared dress did not gain at the legs: 0.17% of threads, 0.08% before, up to 2 cm deep.
- In the strongest gust up to 9% of long hair slips under a flapping gown for a moment, and up to 18% of strands fold on themselves. Before, hair and gown blew apart, so they hardly met.
- A full gown has about 60% more points and costs about twice as much up close.

## Cost
In the cloud computer's single thread, walking, one figure with a dress and 48 cm hair took about 15 ms a frame close, 5 across a room and 3.5 across a street. 24 walking figures took about 11 ms together, with baked folds and crowd hair. A frame at 60 a second is 16.7 ms. Drawing on a real graphics card was not measured.

## Checks
`node prototype/checks/figure_lab.check.js`. Needs Playwright.

## Left open
- **Patents.** Hair now moves by forces, as the cloth does (Hair Lab 0.10). That is my reading of the claims, not legal advice. Ask a lawyer before the game is sold.
- Hair does not press on cloth, get caught under a coat being put on, or tuck into a collar.
- Raised arms gather braids at the shoulder.
- Crowd figures share one outfit and one hairstyle.
