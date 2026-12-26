# Clothing 01: fabric, cut and layers
Date: 2026-12-24. Research for a Clothing Lab, the sibling of the Hair Lab. No code was written for the lab.

**How to read the sources.** Each link carries its year. Marks after a claim: **(R)** I opened the document and read the part used. **(S)** I saw only a search summary, so treat it as a lead. **(calc)** is my arithmetic. **(choice)** is a design decision or estimate with no source. The source list at the end says how each was read. I read no thesis or long paper end to end.

## The short version
- **One number does most of the work: bending length.** It is the cube root of stiffness over weight. It sets fold size. It runs from about 0.5 cm (limp knit) to about 2.5 cm (heavy coating). A fabric is not "stiff"; it is stiff for its weight.
- **Shear is the second number.** It decides whether cloth can wrap a round body or only bend in one direction. It is also why bias-cut cloth clings and stretches.
- **Cut is arithmetic.** Ease, flare and gathers all say how much cloth goes round the body at each height. A small set of controls makes most garments.
- **Patents matter more than code licences here.** NVIDIA holds US patents on position based dynamics, its compliant version (XPBD) and long range attachments. Google Patents lists the first and third as active; I could not open the status page of the second. See section 5 before choosing a solver to ship.
- **A CPU can run one or two close characters, not a crowd.** Distant people need baked folds on the skinned body.

## 1. How garments are cut

### Blocks and darts
- A block (or sloper) is a plain fitted pattern that other patterns are made from. The basic bodice has a bust dart and a waist dart. [Seamwork, undated, read 2026-12-24][seamwork] (S)
- A dart is a folded wedge that turns flat cloth into a cone. It can be swung around the bust point to another edge without changing the fit. Gathers, pleats and seams can do the same job. [Wikipedia, undated, read 2026-12-24][dart] (S)
- **For the lab:** store one amount of "shaping" and let the user choose where it goes: dart, seam, gathers, or nowhere (a loose garment). (choice)

### Ease
Ease is garment size minus body size. Wearing ease lets you move. Design ease is the look. In practice the two blur. [Dress Pattern Making, undated, read 2026-12-24][dpm] (R)

| Wearing ease (minimum) | Inches in source | cm (calc) |
| --- | --- | --- |
| Bust | 2.5 to 3 | 6.5 to 7.5 |
| Waist, dress | 1 or more | 2.5 or more |
| Waist, skirt or trousers | 1 to 1.5 | 2.5 to 4 |
| Hip | 2 to 3 | 5 to 7.5 |
| Crotch depth | 0.5 to 0.75 | 1.3 to 2 |
| Wrist | 1 | 2.5 |

| Total ease by fit | Blouse or dress, cm (calc) | Jacket, cm (calc) |
| --- | --- | --- |
| Close-fitting | 0 to 7.5 | not given |
| Fitted | 7.5 to 10 | 9.5 to 11 |
| Semi-fitted | 10 to 12.5 | 11 to 13.5 |
| Loose | 12.5 to 20 | 15 to 25 |
| Very loose | over 20 | over 25 |

Both tables: [Threads, spring 2023][threads] (R). The article does not say which body line the second table uses; I take it as the bust. These are women's sewing patterns. A study of men's formal jackets found preferred chest ease of 5.2 to 8.3 cm and upper arm ease of 1.6 to 5.9 cm. [Fashion and Textiles, 2019][menjacket] (S)

Knits can have zero or negative ease, because the cloth stretches to fit. I have no measured figure for how much.

### Grain and bias
- Warp runs along the cloth and stretches least. Weft stretches a little more. The 45 degree bias stretches most. [Oregon State Extension, undated, read 2026-12-24][osu] (S)
- Bias stretch is really shear: the threads pivot. The FAST test estimates shear stiffness as G = 123 / E5, where E5 is percent stretch on the bias at a light load (5 N/m). [Naujokaitytė and others, 2008][bias] (R)
- **For the lab:** each panel needs a grain angle. Turning it 45 degrees should change the hang with no other setting touched. (choice)

### Sleeve and armhole
- A high sleeve cap looks tailored but limits movement. [Sewing guides, undated, read 2026-12-24][sleeve] (S)
- A common minimum for woven upper-arm ease is about 3.8 cm. [Sure-Fit Designs, undated, read 2026-12-24][surefit] (S)
- For a fitted jacket, one method lowers the armhole 2.5 cm and adds about 2 cm at each side of front and back. That is 7.5 cm more ease than the block had. [Dress Pattern Making][dpm] (R)
- **For the lab:** one slider from "tailored" to "easy" should lower the armhole, flatten the cap and widen the sleeve together. A T-shaped garment is the far end: no cap, sleeve straight out from the body. (choice)

### Skirts: the flare arithmetic
Let W be the waist, L the length and f the fraction of a full circle. All of this is geometry. (calc)

- Waist radius: r = W / (2π f). The same radius rules appear in [The Creative Curator, undated, read 2026-12-24][circle] (S).
- Hem width: W + 2π f L. So **flare = 2π f L**, and it does not depend on the waist.

| Waist 70 cm, length 60 cm | f | Waist radius | Hem width |
| --- | --- | --- | --- |
| Straight tube | 0 | none | 70 cm |
| Quarter circle | 0.25 | 44.6 cm | 164 cm |
| Half circle | 0.5 | 22.3 cm | 258 cm |
| Full circle | 1 | 11.1 cm | 447 cm |

- **A-line** is the same rule with a small f, about 0.05 to 0.15. (choice)
- **Straight** must still pass the hips, so the waist is shaped with darts and the hem may need a slit to walk.
- **Gathered:** cut width = finished width × ratio. The American Sewing Guild gives 1.5 as a minimum, 2 as common, and up to 4 for very light cloth. [ASG, undated, read 2026-12-24][asg] (R)
- **Pleated:** each pleat hides twice its depth. A 1 inch knife pleat laid edge to edge needs 3 inches, so 3 times the finished width. [Fabrics-Store, undated, read 2026-12-24][pleat] (S)
- Circle and gathers differ in one way that shows. A circle is smooth at the waist and full at the hem. Gathers are full from the waist down.

### Trousers
- Front rise runs from the crotch seam up to the waistband. One guide gives low 20 to 24 cm, mid 25 to 28 cm, high 29 to 33 cm. The back is longer by 5 to 10 cm, because the seat needs it. [Nathan Tailors, undated, read 2026-12-24][rise] (S)
- **For the lab:** controls are rise, seat ease, thigh, knee and hem width. Those cover slim, straight, wide and flared. (choice)

### Collars, openings, hems
- A shirt collar has a stand that lifts it and a fall that turns over. One guide uses a 2.5 cm stand and a 4 to 5 cm fall. [Fabrics-Store, undated, read 2026-12-24][collar] (R) One brand lists stands of 3.5 and 4.5 cm. [Massimo Dutti, undated, read 2026-12-24][dutti] (S)
- **For the lab:** a collar is stand height plus fall width. Stand only is a mandarin collar. Fall only is a flat collar. Neither is a neckline. (choice)
- Curved hems must be narrow, down to about 6 mm. Straight hems are usually 2.5 to 5 cm. [Oregon State Extension][osuhem] (S)
- A hem is doubled or tripled cloth, so it is heavier and stiffer. It should be a real strip of different settings, not a drawn line. (choice)

### Garments that do not start from a Western block
These matter for the design. Most need no darts and no sleeve cap. They are cut flat and shaped by wrapping, tying and folding. A lab built only on a darted bodice cannot make them.

- **Kimono and yukata.** Made from narrow bolts, about 38 to 41 cm wide. [Hirota Tsumugi, undated, read 2026-12-24][hirota] (S) Panels are straight. A Yokohama National University yukata guide sizes it by simple rules: body width is hip × 1.5; the body panel is worn length plus 25 to 30 cm; the armhole join is normally 23 cm. [YNU, undated, read 2026-12-24][yukata] (R) The extra length is folded at the waist under the sash, so length is adjusted by dressing, not by cutting. My reading, not a quote.
- **Hanbok.** Cut and sewn flat. The short jacket (jeogori) wraps and ties with a one-loop bow. [V&A, updated 2024-04-17][vam] (R, page summary) Curved sleeve and hem lines are cut straight or diagonal and shaped later. [Korean culture ministry, 2025-03][mcst] (S) The skirt (chima) is rectangles pleated or gathered into a band. [Wikipedia, undated, read 2026-12-24][hanbok] (S) That band sits high on the chest, so a waist control must be able to rise well above the waist.
- **Sari.** One uncut cloth, 4 to 9 m long and 60 to 120 cm wide. It is wrapped, then 4 to 10 folds of 5 to 10 cm are tucked into the petticoat. [Textile Research Centre Leiden, undated, read 2026-12-24][sari] (S; the site blocked a full read)
- **Boubou.** About 150 cm wide and, for the grand boubou, 300 cm long. Folded in half, with a neck opening, and the sides sewn halfway up to leave flowing sleeves. [Encyclopedia.com, undated, read 2026-12-24][boubou] (R)
- **Agbada** is not the same garment. It is a four-piece outfit, and its cloth may be joined from strips. [Encyclopedia.com, undated, read 2026-12-24][agbada] (S)

## 2. How garments layer
I found little solid published material here. Most of this section is reasoning, and it is marked.

- **Order.** Outdoor guides use a snug base, a looser middle and an outer layer that fits over both. [REI, undated, read 2026-12-24][rei] (S)
- **Ease per layer.** One drafting guide suggests about 5 cm of extra ease for a jacket over one layer and 10 cm over many. It also opens the front armhole by about 1.25 cm. [Dress Pattern Making][dpm] (R)
- **Thickness has a price in circumference.** Cloth of thickness t moves the next layer out by t, which adds 2πt. A 2.3 mm coating adds about 1.4 cm. A shirt adds under 3 mm. (calc) So most layer ease is for movement and folds, not thickness.
- **Tucking.** The shirt hem goes inside the waistband. The band pins it, and spare length blouses over. Tucking is a change of layer order at one height, plus a grip.
- **Open and closed fronts.** Two edges with an overlap. Closed: joined at buttons, or along a zip. Open: free below the last closure. Wrapped: one panel over the other, held by a tie. Left over right or right over left must be a setting, since it carries meaning in some cultures.
- **Rolled sleeves.** Each turn adds two layers of cloth and shortens the sleeve by one cuff width. The roll holds by thickness, friction and arm width. A limp satin roll should fall.
- **What stops slipping.** (choice, from mechanics) A garment stays up in one of four ways: it hangs from the shoulders; it grips where the body gets wider below, such as a waistband above the hips; it is stretched (elastic, knit); or it is tied. Friction helps all four. A skirt with waist ease and no belt should slide to the hips.

## 3. Fabrics: measured numbers

### What the numbers mean
| Number | How it is measured | What you see |
| --- | --- | --- |
| Areal density, g/m² | Weigh a known area | Swing and hang. Heavy cloth settles; light cloth floats in air |
| Thickness, mm | Gauge under light pressure | Edge look, layer bulk, softness of folds |
| Bending rigidity B, µN·m | Bend a strip and measure force | Crispness, with weight |
| Bending length c, cm | Slide a strip off a ledge until it sags to 41.5 degrees; c is half the overhang | **Fold size.** c = (B / weight)^(1/3) |
| Shear stiffness G | Slide one edge sideways | Whether it wraps a curve smoothly or buckles |
| Drape coefficient, % | Hang a disc of cloth over a smaller disc; measure its shadow | 100% is a board, low is liquid |
| Node count | Count the folds in that disc | Many small folds, or few big ones |
| Friction | Drag cloth over a surface | What slides, catches and stays rolled |

[ASTM D1388, current version 2023][astm] (S) is the cantilever test. It is not suited to very limp cloth or cloth whose edges curl. A thesis hit exactly that: two knits, two stiff wovens and one stiff nonwoven could not be measured on a cantilever device and needed loop tests. [Sanad, 2013][sanad] (R)

**Fold size has a law.** Physicists call the same quantity the gravity length. For cloth hanging off a round table, the number of folds goes as the edge radius divided by (c³ × hanging length)^(1/4). [Cerda, Mahadevan and Pasini, 2004][cerda] (R) So folds scale as c to the power −3/4. In their own example the law gave 15 folds and the real cloth had 10. Trust the ratio between fabrics, not the count.

**Drape and nodes, measured together.** The best single set I found. Discs of 30 cm; values read by eye from the charts. [Sanad, 2013, figures 7.7 and 7.8][sanad] (R)

| Cloth | g/m² | Bending length | Drape coefficient | Nodes |
| --- | --- | --- | --- | --- |
| Viscose interlock knits | 197, 260 | 0.55 to 0.7 cm (bending loop) | about 12% | about 15 |
| Light plain viscose | 105 to 152 | 1.15 to 1.6 cm (Shirley cantilever) | about 27 to 35% | about 8 |
| Firm plain cotton | 250 | 2.9 cm (bending loop) | about 80% | 2 |
| Polyester twill | 158 | 3.9 cm (bending loop) | about 85% | 2 |

That is a ready-made target for the solver. The knit is heavier than the viscose and still far limper.

### Table by fabric
Blank means I found no measurement I trust. c is calculated from B and weight unless a source gave it. (calc) RGB = [RGBench, 2025][rgb] (R), an average over several cloths of that kind. Yang = [Yang Liu thesis, 2021][yang] (R), single samples. 1 × 10⁻⁴ cN·m²/m is 1 µN·m.

| Fabric | g/m² | Thickness mm | Bending B, µN·m (warp / weft) | c, cm | Drape % | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Chiffon georgette, polyester | 37 | 0.18 | 0.65 / 0.53 | 1.2 | | Yang |
| Silk chiffon | 26 | | | | | [Sartor, a retailer, undated, read 2026-12-24][sartor] (R) |
| Silk, mixed types | 60 | 0.19 | 0.15 | 0.6 | | RGB |
| Satin, polyester | 187 | 0.44 | 10.6 / 67 | 2.6 | | Yang |
| Interlock knit, viscose | 197 to 260 | | 0.4 to 0.7 (calc) | 0.55 to 0.7 | about 12 | Sanad |
| Knit, mixed types | 190 | 0.50 | 0.20 | 0.5 | | RGB |
| Cotton broadcloth (shirting) | 112 | 0.43 | 5.2 / 4.0 | 1.6 | | Yang |
| Cotton, mixed types | 170 | 0.26 | 2.8 | 1.2 | | RGB |
| Linen, light | 71 | 0.19 | 0.5 | 0.9 | | RGB |
| Linen, plain, heavier | 187 | | | | | [Capdevila and Carrera-Gallissà, undated copy, read 2026-12-24][upc] (R) |
| Wool gabardine (suiting) | 188 | 0.51 | 8.9 / 5.3 | 1.6 | | Yang |
| Wool herringbone (heavy) | 307 | 1.94 | 23 / 18 | 1.8 | | Yang |
| Heavy wool-blend outer cloth | 398 | 2.28 | 73.5 / 41.3 | 2.5 | | [Ancutienė and others, 2010][kes] (R) |
| Denim, medium | 285 | 0.94 | 25.9 / 17.3 | 2.0 | | Yang |
| Denim, light | 226 | 1.07 | 13.2 / 2.8 | 1.5 | | Yang |
| Denim, stretch weft | | | | 3.5 to 3.8 / 2.9 to 3.5 | 48 to 51 | [Akter and others, 2021][akter] (R) |
| Denim, industrial | 300 | 0.80 | | 4.7 / 2.9 | | [Chatterjee and others, 2020][handloom] (R) |
| Leather, mixed | 500 | 1.74 | 20 | 1.6 | | RGB |
| Sheepskin, garment | | 0.64 to 0.96 | | | 47 to 70 | [Memon and others, 2021][leather] (R) |
| Wool rib knit (Milano) | 278 to 347 | 1.28 to 1.36 | | | 27 to 34, with 4 to 5 folds | [Bukhonka and others, 2026][milano] (R) |
| Fleece, polyester | 100, 200, 300 grades | | | | | [Wikipedia, undated, read 2026-12-24][fleece] (S) |
| Velvet | 210 | 0.53 | 0.60 | 0.7 | | RGB |

**Warnings on this table**
- **RGBench's bending unit is printed as g·m²/s², which cannot be right.** I read it as g·mm²/s², which makes cotton 2.8 µN·m and agrees with the other sources. That is my inference.
- **Denim disagrees by a factor of two in bending length.** The 2020 and 2021 papers give 3 to 4.7 cm; Yang gives numbers that work out to 1.5 to 2 cm. Finish, washing and sample explain some of it. The older papers may also have reported the overhang rather than half of it. I could not tell.
- **The satin is polyester and stiff across the weft.** It is not silk satin. I found no measured drape for silk satin, silk chiffon, fleece or velvet.
- Drape coefficients from different disc sizes do not compare. The Milano test used 20 cm over 8 cm. Its bending figures are left out because the unit is not clearly per width. The common one is 30 cm over 18 cm.
- The drape papers show that the same cloth can settle into different fold counts. Average several drops.

### Stretch
| Cloth | Stretch stiffness, N/m | Stretch under 5 N/m (calc) |
| --- | --- | --- |
| Cotton, woven | 1000 | 0.5% |
| Wool, woven | 380 | 1.3% |
| Linen, light | 130 | 3.8% |
| Velvet | 70 | 7% |
| Silk | 30 | 17% |
| Knit | 25 | 20% |
| Leather | 1000 | 0.5% |

Source: [RGBench, 2025][rgb] (R), one value for all directions. Its silk figure looks soft for a woven, so I would not copy it blindly. Real cloth also stiffens as it stretches; ten cloths were fitted that way in [Wang and others, 2011][wang] (R).

- Woven warp and weft barely stretch in wear. Elastane changes this: a rayon and elastane twill reached 77% across the weft before breaking, against 16% along the warp. [Klevaitytė and others, 2006][stretch] (R) Breaking stretch is not wearing stretch.
- **Bias, from measured shear.** Yang's shear values, put through G = 123 / E5: chiffon 5.5%, gabardine 3.3%, broadcloth 2.7%, medium denim 0.7% at that light load. (calc) The rule was made for a different instrument. In the one paper with both tests, plain cotton read 67 N/m on one and about 125 N/m on the other. [Naujokaitytė, 2008][bias] (R) Use the order, not the decimals.
- I found no reliable measured percentages for cotton jersey or fleece.

### Friction
Measured against plastic foam, not cloth against cloth. [Chen, Feng and Wang, 2013, supplement][chen] (R)

| Cloth | Friction |
| --- | --- |
| Plain polyester | 0.26 |
| Nylon swim knit | 0.35 to 0.41 |
| Sparkle sweater knit | 0.44 |
| Rib knit; Ponte knit | 0.57 to 0.58 |
| Black denim | 0.60 |
| Cotton-blend interlock | 0.73 |

Friction can fall with pressure: the cotton-blend trouser cloth went from 0.73 at a 10 g load to 0.47 at 300 g. A separate robotics dataset is reported as polyester 0.48, wool 0.59, cotton 0.68 and denim 0.80 against its own surface. [Coltraro and others, 2024][coltraro] (S) I found no good cloth-on-cloth table.

### What each number does to the picture
- **Fold size** follows bending length. Chiffon at 1.2 cm and medium denim at 2.0 cm should differ by about 1.5 times in fold count on the same skirt. (calc) That is less than most people expect.
- **Crispness** is high B at low weight. Taffeta and shirting are crisp. Wool coating has far more B, but its weight hides it.
- **Liquid** cloth has low c and low shear stiffness. Satin and crepe need the shear part, or they look like thin paper.
- **Swing** follows weight against air. Chiffon is slowed by air and floats. Denim swings like a pendulum. Air drag must therefore act per area, not per mass.
- **Damping** has no value here. I found no wear-like damping measurements. It must be tuned by eye.

## 4. How games and cloth tools do it

### Methods
| Method | Idea | JavaScript, 1,000 to 3,000 points |
| --- | --- | --- |
| Verlet with relaxation ([Jakobsen, 2001][jakobsen]) (R) | Move points, then fix link lengths. Shipped in Hitman: Codename 47 | Easy and cheap. Stiffness depends on step and pass count |
| PBD ([US patent, filed 2006][p1]) (R) | A general version of the same loop | As above. **Patented** |
| XPBD ([Macklin and others, 2016][xpbd]) (R) | Adds real stiffness units that do not change with pass count | Practical. **Patented** |
| Small steps ([Macklin and others, 2019][small]) (R) | Many substeps with one pass each beat one step with many passes. One hanging cloth: 13.5 ms with less stretch, against 12.4 ms with more | Practical. The most useful single trick |
| Implicit solver ([Baraff and Witkin, 1998][baraff]) (R, opening only) | Solve all forces together with a large step | Possible, but more code and slower to tune |
| Projective dynamics ([Bouaziz and others, 2014][pd]) (S) | Local fixes, then one prefactored global solve | Good for fixed meshes. Awkward when the cut changes, since the matrix must be factored again |
| Strain limiting | Cap stretch at a few percent | Needed with any method |
| Long range attachments ([Kim and others, 2012][lra]) (R) | Tie each point to its anchor by a maximum distance | Very cheap. **Patented** |

- **Bending.** Distance links between second neighbours are cheap, but they mix bending with stretch. An angle across each shared edge (dihedral) keeps bending separate, so a measured B can be used. Edge-based bending can depend on the mesh. [Feng and others, 2022][feng] (R) Use dihedral bending on a mesh with varied edge directions. (choice)
- **Skinned cloth with limits.** Unreal's older cloth tool gives each point a maximum distance from its skinned position, and a backstop that keeps it from entering a region behind. [Epic, undated, read 2026-12-24][ue] (R) Unity has stretch, bend, tethers, friction and a sleep threshold, and collides only with spheres, capsules and cone-like capsules. [Unity, undated, read 2026-12-24][unity] (R)
- **Layered collision.** Marvelous Designer and CLO give patterns a layer number; higher sits further out. Support advises setting it back to zero once the clothes are in order, for stability. The default collision thickness is reported as 1.5 mm a side, with a 3 mm skin offset. [Marvelous Designer help, undated, read 2026-12-24][md] (S)
- **Air meshes** untangle layers by filling the gaps with elements. A layered dancer ran at 2 frames a second on one CPU thread. [Müller and others, 2015][air] (S) Too slow here.
- **Wrinkle meshes** put a fine mesh over a coarse one and let it stray a little. [Müller and Chentanez, 2010][wrinkle] (S) Good in principle. The cheap version is a normal map driven by compression.
- **Unreal Chaos Cloth** has an editor based on panels, and forum notes for 5.8 call it production ready. [Epic forums, undated, read 2026-12-24][ue58] (S) **Blender** has a full cloth solver; its source is GPL. I did not review Houdini or Blender in depth.

### Cost, and what fits
- NVIDIA's 2012 paper: about 1,500 points in 0.91 ms on one core, in hand-tuned native code, no self-collision. [Kim and others, 2012][lra] (R)
- I timed a rough loop in Node 22 on this machine's 2.1 GHz server CPU. It had stretch, diagonal and second-neighbour links and 12 capsules. It is not the lab's solver, and timings on this shared machine were noisy.

| Points | 4 substeps | 8 substeps | 12 substeps | 8, with simple self-collision |
| --- | --- | --- | --- | --- |
| 300 | 0.4 ms | 0.7 ms | 1.1 ms | |
| 1,000 | 1.4 ms | 6.6 ms | 8.2 ms | 6.3 ms |
| 2,000 | 6.6 ms | 9.3 ms | 13.6 ms | 12.9 ms |
| 3,000 | 6.9 ms | 15.6 ms | 20.5 ms | 16.7 ms |

A frame at 60 a second is 16.7 ms. So one close character with 1,500 to 2,000 points at 8 substeps is realistic in one thread. 3,000 leaves no room for anything else. Put it in a worker.

**Resolution limits folds.** A full circle skirt 60 cm long has about 1.55 m² of cloth. 3,000 points gives about 2.3 cm between points; 1,000 gives 3.9 cm. (calc) Chiffon's bending length is 1.2 cm. The solver can carry the big folds, never the small wrinkles. Those belong in the shader.

### Level of detail
- Hair Lab showed that ordering points so any first part is even works well. Cloth cannot drop points that way, because links would break. Build two or three meshes per garment and carry the shape across. (choice)
- Simulating coarsely where the camera cannot see saved more than 4 times for a small group in one study. [Koh, Narain and O'Brien, 2014][koh] (S)
- Flat image stand-ins were rated "startlingly effective" at showing the way clothing deforms, for distant people. [McDonnell and others, 2006][mcdonnell] (S)

| Seen from | Cloth | Points (choice) |
| --- | --- | --- |
| Close | Full solver, layers, self-collision on loose parts only | 1,500 to 2,000 |
| Across a room | Outer layer only, 4 substeps, no self-collision; inner layers skinned and hidden parts removed | 300 to 600 |
| Across a street | Skinned mesh with baked folds, plus a few swinging bones on hems, sleeves and coat tails | 10 to 30 bones |
| Crowd | Skinned mesh with baked folds, drawn from a few shared poses; image stand-ins furthest out | 0 |

**The crowd fallback should be baked from the lab's own result.** Settle the garment once in each of a few poses, then store the offsets from the skin. Every garment then gets a crowd version without hand work. Cloth at rest should sleep, as hair does.

## 5. Licences and patents
I am not a lawyer. Google Patents states that its status lines are not legal conclusions. Get advice before shipping.

### Patents to flag
| Patent | Covers | Listed end | Note |
| --- | --- | --- | --- |
| [US 7,616,204][p1], granted 2009 | Position based dynamics. Claim 1: guess the next position, correct it with constraints, then get velocity from the corrected position | 2027-08-14 | Broad. Jakobsen's 2001 article describes a similar loop earlier, but that is an argument, not clearance |
| [US 11,270,041][p2], granted 2022-03-08 | The XPBD idea: running multipliers tied to an elastic energy | About 2040-04 (calc: 20 years from filing plus 560 days) | I could not open its status page |
| [US 9,070,220][p3], granted 2015 | Long range attachments. Claim 1: free points kept within a set distance of fixed ones | 2033-03-05 | Avoid tethers |

I read the independent claims in part, not the full files. Google Patents lists only US versions of the first and third. I did not search patents on projective dynamics, vertex block descent, layered cloth or image stand-ins. **Update, 2026-12-25:** Hair Lab up to 0.9 used the loop in the first row. From 0.10 it works with forces and velocities, like the cloth. Google Patents that day listed all three as active, the second to 2040-04-06.

### Code and data
| Item | Licence | Closed commercial game? |
| --- | --- | --- |
| [Ten Minute Physics][tmp] cloth pages, by Müller (2022) | MIT-style, stated in the file (R) | Yes, keep the notice. It grants no patent rights in words, and its methods are PBD and XPBD |
| [PositionBasedDynamics library][pbdlib] (2015 onwards) | MIT (R) | Same caution |
| [NvCloth][nvcloth] | Nvidia Source Code License, 1-Way Commercial (R) | Appears to allow it. The grant is copyright only, and rights end if you bring a patent claim |
| [GarmentCode][gc] pattern program (2024) | MIT (R) | Yes for the code. I did not check its dependencies |
| [GarmentCodeData][gcd] dataset (2024) | **Unclear.** The paper is CC BY-SA 4.0; I could not confirm the dataset | Do not use until checked |
| [FreeSewing][freesewing] patterns (2022) | MIT (R) | Yes, keep the notice. Good for checking our arithmetic |
| Blender source | **GPL** (S) | Do not copy code. Artwork made in it belongs to the artist. [Blender manual, undated, read 2026-12-24][blender] |
| CLO, Marvelous Designer, Unreal, Unity | Commercial terms, not read | Learn from the manuals. Copy no presets, code or fabric files |
| Wang 2011 and RGBench fabric data | Terms not found | Use as a check on ranges. Do not ship the files |
| CLOTH3D, ClothesNet, CLO-SET, ContourCraft | Not confirmed | Treat as off limits |

### Recommended route
1. Write our own solver from published mechanics. Borrow no code.
2. Work with **forces and velocities**: explicit bending, shear and air forces, short substeps, and stretch limited by impulses on velocity. Then move the points. This avoids the "correct the position, then derive the velocity" loop by design. Whether it is clear of the claims is a legal question.
3. No tethers. Use more substeps and a coarse helper mesh to stop long skirts stretching. Claim 1 of the tether patent is broad, so have counsel check pinned waistbands too.
4. If the simpler position loop is used for the private prototype, keep the solver behind one small interface so it can be replaced.

## 6. What this means for the lab

### Fabric parameters
A starting point to tune, not a measurement. Weight, thickness and B are close to section 3 where data exists. **Stars mark estimates.** Bias stretch comes from the calculation above or is estimated from it. Damping, friction and look are all choices. Friction is one number for each cloth; for a pair, use the lower of the two (choice).

| Fabric | g/m² | Thick mm | B warp / weft µN·m | c cm | Shear N/m | Stretch at light load, warp / weft / bias % | Damping 0 to 1 | Friction | Look: sheen, roughness |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Chiffon | 37 | 0.18 | 0.65 / 0.53 | 1.2 | 22 | 1* / 1.5* / 5.5 | 0.15 | 0.30 | See-through, soft, 0.6 |
| Silk satin | 75* | 0.20* | 0.35 / 0.25* | 0.7 | 18* | 1* / 1.5* / 7* | 0.10 | 0.25 | Strong stretched highlight, 0.25 |
| Viscose crepe | 130 | 0.30* | 3.0 / 2.4* | 1.3 | 20* | 1* / 2* / 6* | 0.20 | 0.40 | Matte, 0.7 |
| Shirting | 112 | 0.43 | 5.2 / 4.0 | 1.6 | 46 | 0.5 / 1* / 2.7 | 0.25 | 0.45 | Matte, fine weave, 0.8 |
| Linen | 160* | 0.35* | 9 / 7* | 1.7 | 35* | 0.5* / 1* / 3.5* | 0.30 | 0.50 | Matte, uneven threads, holds creases, 0.85 |
| Jersey | 190 | 0.50 | 0.5 / 0.3* | 0.6 | 12* | 8* / 20* / 15* | 0.35 | 0.60 | Matte, soft, 0.85 |
| Wool suiting | 188 | 0.51 | 8.9 / 5.3 | 1.6 | 37 | 1* / 2* / 3.3 | 0.30 | 0.50 | Low soft sheen, 0.75 |
| Melton coating | 400 | 2.3 | 73 / 41 | 2.4 | 40* | 1* / 1.5* / 3* | 0.45 | 0.60 | Fuzzy edge light, 0.95 |
| Denim | 285 | 0.94 | 26 / 17 | 2.0 | 177 | 0.3* / 1* / 0.7 | 0.35 | 0.60 | Twill lines, worn edges, 0.85 |
| Leather | 500 | 1.0 | 20 / 20 | 1.6 | 300* | 0.5 / 0.5 / 0.5 | 0.40 | 0.55 | Clear coat, grain, 0.4 |
| Fleece | 200 | 2.0* | 3 / 2* | 1.1 | 15* | 6* / 15* / 10* | 0.50 | 0.65 | Fuzzy, 1.0 |
| Velvet | 210 | 0.53 | 1.6 / 1.2* | 0.9 | 25* | 1.5* / 3* / 4* | 0.35 | 0.60 | Bright at edges, dark face-on; pile has a direction, 0.9 |

- **Expose five sliders, not ten:** weight, crispness (which moves c, then B follows), stretch, slipperiness, and surface. Derive the rest. As with curl radius in the Hair Lab, **fold size is shown, not chosen**.
- Simulate with a collision thickness larger than the real one, about 3 to 5 mm. Draw the real one.
- Water, starch and wear can be modifiers later. Starch is well supported: a stiffening treatment took plain cotton from 9.8 to 49.7 µN·m with almost no change in weight. [Naujokaitytė, 2008][bias] (R)

### The smallest set of cut controls
Each garment is a set of tubes and panels around the body. No names of garments are needed inside the code.

1. **Covers:** upper body, lower body, both, or one uncut cloth.
2. **Hangs from:** shoulders, chest, waist or hips. This is also how high the band sits.
3. **Length:** in cm from that line.
4. **Ease:** at bust, waist and hip. One slider moves all three; opening it shows each.
5. **Shaping:** darts, seams, gathers or none.
6. **Flare:** the fraction of a circle, 0 to 1 and beyond.
7. **Fullness:** ratio 1 to 4, and gathered or pleated.
8. **Split into legs:** off or on, then rise, seat, knee and hem width.
9. **Sleeve:** none to wrist length, width at arm and cuff, and tailored to flat (the T shape).
10. **Neckline and collar:** depth, width, round to V; collar stand and fall.
11. **Opening:** none, front, back, side or wrapped; overlap width and side; which closures are fastened.
12. **Grain angle:** straight or bias.

**Wearing it** is a separate step, as styling is for hair: tuck, belt height and tightness, roll sleeves, open or close, push off a shoulder, fold extra length at the waist, tie.

Checks on the idea, without presets: (choice)
- Upper, shoulders, long, wide ease, flat sleeve, no shaping: a boubou.
- The same with a wrapped front, narrow panels and a tied waist: a robe near a kimono.
- Lower, chest-high band, fullness 3: a chima.
- Lower, waist, flare 1: a circle skirt. Split it: wide trousers.
- One uncut cloth needs its own wrapping tool. **Leave the sari for a second version, and say so in the lab.** Faking it as a skirt would be wrong.

**The page should refuse what cannot work,** as Hair Lab does for short tails. A zero-ease woven top with no opening cannot be put on. A tight woven skirt to the ankle with no slit cannot walk. Thick cloth cannot take fullness 4 at a waistband: show the bulk and cap it.

### Layering rules
1. Every garment has an order number. Outer pushes inner only weakly; inner pushes outer fully.
2. Each layer collides with the body and with **the layer directly beneath**, not with every layer.
3. Minimum gap is half of each thickness added together.
4. Warn when the outer garment's girth is less than the inner one's girth plus 2π times the gap. Suggest about 5 cm of extra ease for one layer under, 10 cm for several.
5. Tucking swaps the order below the band only, and pins the hem ring there.
6. A belt is a ring with a set length. It gathers cloth beneath it and grips by friction.
7. Hidden inner cloth stops simulating and follows the body. Remove skin that cannot be seen.
8. Resolve from the body outward, once per substep. Start each new garment slightly inflated and let it settle.
9. Self-collision only where folds can meet: full skirts, wide sleeves, open fronts.

### Checks
All need a fixed body, a fixed time to settle and several drops averaged.

1. **Virtual Cusick test.** 30 cm disc on an 18 cm stand. Limp knit makes at least 10 nodes, light viscose 6 to 10, firm cotton at most 4. Drape coefficient near 12%, 30% and 80%, within 10 points.
2. **Skirt nodes.** A full circle skirt in chiffon makes 1.2 to 1.8 times as many nodes as in denim. The law predicts about 1.5.
3. **Cantilever test.** A strip of each fabric gives back its own bending length within 15%.
4. **Same result on another mesh.** Half the point spacing changes the drape coefficient by less than 5 points.
5. **Hem width.** Measured along the cloth, the hem equals W + 2πfL within 2%.
6. **Stretch.** Hanging woven cloth is never more than 3% longer than its cut length. Jersey stretches more than shirting under the same weight.
7. **Bias.** The same skirt cut on the bias hangs longer and narrower than on the straight grain. Denim changes least.
8. **No holes.** No cloth point is inside the body, and no outer point is inside the next layer, after settling and during a walk. Allow 1 mm.
9. **Rest.** Every look falls asleep within 10 s. Follow the liveliest point, not the average. The Hair Lab learned that the hard way.
10. **Swing.** After a quick turn, chiffon trails and settles by air drag. The same chiffon with air drag off swings far longer. Denim barely changes.
11. **Holding up.** A skirt with 6 cm of waist ease and no belt slides to the hips. With a belt it moves less than 1 cm. A rolled satin sleeve slips further than a rolled denim one.
12. **Cost.** Close: under 10 ms a frame on a named machine. Room: under 2 ms. Street and crowd: under 0.1 ms each.

### Build order
Fabric swatch and checks 1, 3 and 4 first. If one disc of cloth does not drape correctly, no garment will. Then a circle skirt, a T-shaped top, two layers, sleeves with caps, and trousers last.

## Weakest evidence
- **Silk satin, silk chiffon, jersey, fleece and velvet.** No full measured set for any of them. Drape and node counts are missing.
- **Cloth-on-cloth friction and damping.** No usable values.
- **Layering.** Almost no published numbers. The rules above are reasoning.
- **Circle skirts.** I found a 2016 paper on flared skirt drape, but the site refused. The skirt node ratio comes from a table-drape law, not a skirt test.
- **Non-Western construction.** Basic facts only, partly from encyclopaedias. A maker or historian from each tradition should check it.
- **Patents.** Read in part, by a non-lawyer.

## Sources and how they were read
**Relevant part opened and read:** Threads 2023; Dress Pattern Making; Naujokaitytė 2008; ASG; YNU yukata guide; Encyclopedia.com boubou; Sanad 2013; Cerda 2004; Yang 2021; RGBench 2025; Capdevila and Carrera-Gallissà; Ancutienė 2010; Akter 2021; Chatterjee 2020; Memon 2021; Bukhonka 2026; Wang 2011; Klevaitytė 2006; Chen 2013 supplement; Jakobsen 2001; Macklin 2016 and 2019; Baraff and Witkin 1998 (opening only); Kim 2012; Feng 2022; Epic clothing tool; Unity Cloth; the three patents (parts of the claims); licence files for the five projects marked (R). The V&A page came through a tool that summarises it.

**Search summary only:** everything marked (S).

**Refused or failed:** PNAS and PMC web pages (the same papers came from other hosts); the 2016 flared skirt paper; Textile Research Centre; Marvelous Designer and CLO help; *Drape of Apparel Fabrics*; several textile papers.

[seamwork]: https://www.seamwork.com/sewing-tutorials/block-paper-scissors-2
[dart]: https://en.wikipedia.org/wiki/Dart_(sewing)
[dpm]: https://dresspatternmaking.com/blog/ease-in-patterns-and-blocks
[threads]: https://www.threadsmagazine.com/membership/pdf/260641/T221-FT-Ease-Place.pdf
[menjacket]: https://doaj.org/article/17d3f50927fc45628ee46989f1724c04
[osu]: https://extension.oregonstate.edu/sites/default/files/documents/4-h320-17.pdf
[osuhem]: https://extension.oregonstate.edu/sites/default/files/documents/4-h320-32.pdf
[bias]: https://epubl.ktu.edu/object/elaba:2975002/2975002.pdf
[sleeve]: https://sewguide.com/all-the-sleeves-you-want/
[surefit]: https://cdn.shopify.com/s/files/1/2583/9438/files/Sleeve_Secrets_Master_Class.sm.pdf
[circle]: https://www.thecreativecurator.com/circle-skirt-formula/
[asg]: https://www.asg.org/sewing-back-to-basics-gathering/
[pleat]: https://blog.fabrics-store.com/?p=12338
[rise]: https://www.nathantailors.com/guides/how-to-measure-rise
[collar]: https://blog.fabrics-store.com/?p=10832
[dutti]: https://social.massimodutti.com/paper/en/collars
[hirota]: https://hirotatsumugi.jp/en/blogen/post-5579
[yukata]: https://kimono-bunka.ynu.ac.jp/nuikata_en/01/07.html
[vam]: https://www.vam.ac.uk/articles/hanbok-traditional-korean-dress
[mcst]: https://www.mcst.go.kr/english/useful/month202503.jsp
[hanbok]: https://en.wikipedia.org/wiki/Hanbok
[sari]: https://trc-leiden.nl/trc-needles/regional-traditions/indian-subcontinent/sari
[boubou]: https://www.encyclopedia.com/fashion/encyclopedias-almanacs-transcripts-and-maps/boubou-0
[agbada]: https://encyclopedia.com/fashion/encyclopedias-almanacs-transcripts-and-maps/agbada
[rei]: https://www.rei.com/learn/expert-advice/layering-basics.html
[astm]: https://store.astm.org/d1388-23.html
[sanad]: https://etheses.whiterose.ac.uk/5046/1/Final%20Thesis-3.pdf
[cerda]: https://softmath.seas.harvard.edu/wp-content/uploads/2019/10/2004-07.pdf
[rgb]: https://arxiv.org/pdf/2511.06434
[yang]: https://soar-ir.repo.nii.ac.jp/record/2000221/files/18HS113F_ronbun.pdf
[sartor]: https://www.sartorbohemia.com/article/87/weight-of-silk-momme
[upc]: https://upcommons.upc.edu/server/api/core/bitstreams/3d6c17e2-fcbc-48fc-9b54-fe908064577a/content
[kes]: https://matsc.ktu.lt/index.php/MatSc/article/download/26098/21680
[akter]: https://epubl.ktu.edu/object/elaba:113174792/113174792.pdf
[handloom]: https://jtatm.textiles.ncsu.edu/index.php/JTATM/article/download/16405/7540/62669
[leather]: https://www.mdpi.com/1996-1944/14/16/4553
[milano]: https://doi.org/10.3390/textiles6030104
[fleece]: https://en.wikipedia.org/wiki/Polar_fleece
[wang]: https://wanghmin.github.io/publication/wang-2011-dde/Wang-2011-DDE.pdf
[stretch]: https://epubl.ktu.edu/object/elaba:2757575/2757575.pdf
[chen]: https://wanghmin.github.io/publication/chen-2013-mfa/Chen-2013-MFA_supp.pdf
[coltraro]: https://www.iri.upc.edu/download/scidoc/2996
[jakobsen]: https://www.cs.cmu.edu/afs/cs/academic/class/15462-s13/www/lec_slides/Jakobsen.pdf
[xpbd]: https://matthias-research.github.io/pages/publications/XPBD.pdf
[small]: https://diglib.eg.org/handle/10.1145/3309486-3340247
[baraff]: https://www.cs.cmu.edu/~baraff/papers/sig98.pdf
[pd]: https://users.cs.utah.edu/~ladislav/bouaziz14projective/bouaziz14projective.pdf
[lra]: https://matthias-research.github.io/pages/publications/sca2012cloth.pdf
[feng]: https://wanghmin.github.io/publication/feng-2022-lbb/Feng-2022-LBB.pdf
[ue]: https://dev.epicgames.com/documentation/en-us/unreal-engine/clothing-tool-in-unreal-engine
[ue58]: https://forums.unrealengine.com/t/tutorial-chaos-cloth-updates-5-8/2729420
[unity]: https://docs.unity3d.com/Manual/class-Cloth.html
[md]: https://support.marvelousdesigner.com/hc/en-us/articles/47358430412441-FABRIC-PHYSICAL-PROPERTIES-Adjust-Collision-Thickness
[air]: https://matthias-research.github.io/pages/publications/airMeshesPreprint.pdf
[wrinkle]: https://matthias-research.github.io/pages/publications/wrinkleMeshes.pdf
[koh]: https://diglib.eg.org/handle/10.2312/sca.20141134.159-166
[mcdonnell]: https://diglib.eg.org/handle/10.2312/SCA.SCA06.117-126
[p1]: https://patents.google.com/patent/US7616204B2/en
[p2]: https://patentimages.storage.googleapis.com/42/63/1e/4e15d8817a4074/US11270041.pdf
[p3]: https://patents.google.com/patent/US9070220B2/en
[tmp]: https://matthias-research.github.io/pages/tenMinutePhysics/index.html
[pbdlib]: https://github.com/InteractiveComputerGraphics/PositionBasedDynamics
[nvcloth]: https://github.com/NVIDIAGameWorks/NvCloth
[gc]: https://github.com/maria-korosteleva/GarmentCode
[gcd]: https://arxiv.org/abs/2405.17609
[freesewing]: https://github.com/freesewing/freesewing
[blender]: https://docs.blender.org/manual/en/2.90/getting_started/about/license.html
