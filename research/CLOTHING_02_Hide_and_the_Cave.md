# Clothing 02: reindeer hide, and what the cave settles

Read on 2026-12-25. The cave is `offscreen-probe`, branch `cave-stage-1`, commit `aee5326`, read only. That branch was said to lack the corrections made on 24 December, so its numbers may have moved since.

## What was open in the clothes, and what the cave answers

| Open question | Settled? | How |
|---|---|---|
| How fast rain soaks clothes, and how fast they dry | **Yes** | The cave's rule: 12% of soaking for each mm of rain, 6% an hour to dry, 30% an hour more by a fire. Now in `prototype/src/states.js`. |
| How clothes wear out | **Yes** | 2,000 hours of walking from new to worn through. Lying down costs nothing. |
| When a seam goes | **Yes** | The cave's odds: 12 seams in a life at its most worn, fewer while newer. Here the seam truly comes apart in the cloth: the side seam of a top or skirt, the seat of trousers. |
| What wet, wear and a split seam cost in warmth | **Yes, as a share** | The same shares as the cave. The lab gives 3.00, 2.55, 1.91 and 1.05 where the cave's own check prints 3.00, 2.55, 1.91 and 1.05. |
| What a mend does | **Yes** | Closes the seam and leaves the cloth as worn as it was. Worn right through, a patch brings it back to half worn. |
| Which cloth cave people need | **Partly** | Reindeer hide is added as a fabric. Its weight is supported, its stiffness is borrowed. See below. |
| Bodies of other sizes | **No** | The cave's grown people average 163 cm, give or take 9, and it has children from birth up. The lab has one body, 170 cm. The clothes are cut from the body's own measurements, but no second body has been made or tried. |
| Boots, bedding, a baby carried inside the furs | **No** | The cave has all three. The lab has none. |

Nearly every one of those cave numbers is marked there as a placeholder, not a measurement. Sharing them keeps the two in step. It doesn't make them true.

## The cave's missing number: how warm reindeer clothing is

The cave uses 3 clo and says that no measured figure was found. **None was found this time either, for a finished garment or outfit.** What has been measured:

| What | Figure | Read how |
|---|---|---|
| Winter caribou pelt, with the air outside it, in still air | 5.4 clo. Most of ten samples lost about half in a 25 mph wind; winter caribou lost less | Summary only: [Moote, 1955][moote] |
| Arctic winter furs, by thickness | about 3.7 clo an inch, fur fluffed up | Source read: [Scholander and others, 1950][scholander] |
| Northern furs, by thickness | 4.2 clo an inch, give or take a tenth | Summary only: [Hammel, 1955][hammel] |
| A two-layer caribou parka at the chest | 39 and 41 mm thick | Source read: [Hill and others, 2020][hill] |
| People sitting an hour at 28 below in wind | skin fell 2 °C in caribou, 6 °C in issued cold-weather clothing | Source read: [Oakes and others, 1995][oakes] |

Multiplying the last thickness by those rates gives about 6 to 6.6 clo at the chest of a two-layer winter outfit. That is a sum, not a measurement, and it is a ceiling: pelts are tested flat and fluffed up, and clothes have openings, sleeves and crushed places.

**For the cave:** 3 clo is believable for one layer, or for part-worn clothes. It is probably low for a full two-layer winter outfit. Nothing here is strong enough to replace it, and nothing in the cave was changed.

**Soaked furs.** The cave keeps 40% of the warmth. The one figure found is for the coat of a *newborn* reindeer calf, about a fifth ([Markussen and others, 1985][calf], summary only). A calf's coat isn't a winter hide. Light wetting made no difference to grown reindeer fur and heavy soaking did ([Rangifer, 2004][rain], summary only). The cave loses warmth evenly from the first drop, so that shape may be worth a second look.

## The hide as a cloth

| Number | Used | Rests on |
|---|---|---|
| Weight | 1,450 g/m² | A reindeer-pelt camping mat works out at about 1,500 ([Mäntysalo and others, 1996][mat], summary only). The cave's 4 kg of furs over 2.5 to 3 m² comes to 1,350 to 1,600. A full caribou suit is given as "about ten pounds" by [Stefansson][stef]. |
| Stiffness | 110 µN·m | **Borrowed** from garment leather: goat nappa 96 to 124 ([Phebe and others, 2012][goat], read). Nothing was found for hide with its fur on. |
| Thickness | 3 mm | A guess: skin with its fur pressed flat, which is what rests on the layer beneath. |
| Stretch, grip, damping | as listed in `cloth.js` | Guesses. |

**Corrected on the way.** Leather in the lab had a stiffness of 20, from one mixed leather sample in a cloth-scanning set. The goat figure above and a second paper on sheepskin (94 to 125, with a misprinted unit) agree on about 110. Leather now uses that.

## Weakest

1. The stiffness of the hide. It is a slider, so treat it as one.
2. Every "summary only" line above. The papers would not open.
3. How long such clothes last. "Usually one winter" is all that was found, and that is a popular account.

[moote]: https://www.scilit.com/publications/778c872a8cb03fb363a84f76343bb385
[scholander]: https://archive.org/download/biostor-7664/biostor-7664.pdf
[hammel]: https://www.scilit.com/publications/b4fa5df486ea992e2e9321af2241da6e
[hill]: https://journalhosting.ucalgary.ca/index.php/arctic/article/view/69909
[oakes]: https://www.int-res.com/articles/cr/5/c005p083.pdf
[calf]: https://doi.org/10.1111/j.1748-1716.1985.tb07580.x
[rain]: https://septentrio.uit.no/index.php/rangifer/article/view/262
[mat]: https://septentrio.uit.no/index.php/rangifer/article/view/1203
[stef]: https://fromthepage.com/dartmouthlibrary/wrangelisland/stefansson-wrangel-09-27/display/32457799
[goat]: https://journals.uc.edu/index.php/JALCA/article/download/3387/2638/3858
