# Clothing 01: fabric, cut, and how it is worn
Date: 2026-12-25. Page: [Clothing Lab](../clothing_lab.html). Research: [fabric and cut](../../research/CLOTHING_01_Fabric_Cut_and_Layers.md), [hide and the cave](../../research/CLOTHING_02_Hide_and_the_Cave.md).

## The question
Can clothes be described as they are made, the way Hair Lab describes hair, instead of picked from finished outfits?

## How it works
- **Fabric.** Weight, stiffness, stretch, thickness and grip, from published measurements where there are any. These decide how large the folds are.
- **Cut.** What it covers, length, ease (cloth beyond the body's size), shaping, flare, gathers, sleeves, neck, collar, front. The page works out flat pieces with real measurements, sews them and lets them fall on a posable 170 cm figure. Cuts a fabric cannot take are refused with the reason.
- **How it is worn.** Tucked, belted, sleeves rolled, buttons open. Up to four garments, each resting on the one under it.
- **What the day does to it.** Wet, dirt, wear and split seams change look and movement. The numbers are the cave's own rules, so an hour of rain here means what it means there.
- **Detail.** Three distances. In a crowd the settled folds are tied to the body and no cloth is worked out.

## What came over from hair, and what did not
| | Fits cloth? |
| --- | --- |
| Type first, then cut, then styling; options close with a reason | Yes, unchanged |
| Settling, sleeping when still, levels of detail, crowd test | Yes |
| Friction and damping measured against the body, not the room | Yes, and it went back to hair in Figure Lab |
| Following each strand from root to tip | No. Cloth is held in two directions at once and has no root |
| Links between neighbours that only sometimes pull | No. Threads always pull; the give is on the diagonal |
| Contact with a stored distance grid | No. Limbs move, so contact is with shapes on the bones |

## Choices made
- **Solver.** Works with forces and velocities. Two popular methods that correct positions are covered by active NVIDIA patents in the US, so they were avoided here. That is my reading, not legal advice.
- **Folds passing through each other.** A spinning skirt can still brush through itself. The inside of a closed skirt is drawn 2.7 cm further off so this does not look like a hole. It is a drawing trick, not a cure.
- **Licences.** Nothing from anyone else is in the page: no library, texture, pattern file or model. Measurements from papers are cited in the research files.

## Checks
`node prototype/checks/clothing_lab.check.js` (43) and `node prototype/checks/cloth_core.check.js` (14). Both passed in full on 2026-12-25.

**What hangs from what.** Worn open, a wide neckline slides off the shoulders, as it does in life. Open and buttoned fronts now have a widest neckline, with the reason shown, and an open garment has a tape across the back neck.

## Left open
- One body size, no children, no hands with fingers, no boots, gloves or hats. The sari was left out: it needs cloth wound several times round.
- Skin can show at a sleeveless armhole when the arms are raised.
- Cloth stretches at the shoulder more than real cloth would: up to 20 to 45% at the worst 1% of threads, most in deep squats.
- A long coat over jersey takes more than five seconds to come to rest.
- In a crowd the baked folds bend with the body but do not make room for it, so small specks of the layer below show when legs swing.
- Holes worn right through are counted for warmth but not drawn.
- A close garment costs about 7 to 8 ms a frame on the cloud computer used here, two layers 15 to 20 ms. Not measured on a real graphics card or a home computer.
