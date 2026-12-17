# Knitwise template guide

Rules and design advice for every product. Each product also has its own guide, with a labeled map, safe areas and
measurements for every size: see [Product guides](#product-guides).

Rules come from design.knitwise.com and the product pages on knitwise.com (read 2026-12-16). Items marked † are worked
out from the templates or photos, not stated by Knitwise. The tutorial videos were not reviewed.

## Hard rules
- 1 pixel = 1 knitted loop. Never resize or resample the template.
- Max 4 yarn colors in total, including background and trim, out of 36 yarns.
- Use exact palette RGB values. Black is 9,9,9 (not 0,0,0); Bleach is 253,250,250 (not 255,255,255).
- All the trim (collar, cuffs, hems and any other trim area) is one color, the same on every piece, and must be one of the 4.
  Confirmed on 2026-12-17: Knitwise refused a kids crewneck file with cuffs in a second color.
- Never edit or cover the factory layer. Keep it visible and on top when exporting.
- No anti-aliasing, soft brushes or partial opacity: they create extra colors.

## Template structure (top layer to bottom)
| Layer | Placeholder color | Use |
|---|---|---|
| Factory interface | green / yellow / blue | Machine data, labels, cutouts. Do not touch. |
| Trim | magenta | One solid color |
| Art base | red | All artwork |

- Each style has its own template for each size. Never move a piece: the checker rejects shifted panels.
- "Wearer's right sleeve" is on the LEFT of the canvas.
- Yellow inside a neckline is cut away. Thin yellow lines mark a zip, a hood cut or a pocket position. Art can't go there.
- Knitwise asks for 3-5 px of seam allowance at every edge. Some templates print their own figure.

### Pixel shape and scale
| Products | Pixel width : height | Scale |
|---|---|---|
| All sweaters, hoodie, T-shirt, vest, cardigans, beanie, pet sweater | 1:1 | 30 px is about 4 cm |
| Blanket, pillowcase, tote bag, **zipped bomber jacket** | 0.8:1 | 31 px across or 25 px down is 5 cm |

- The bomber jacket isn't in Knitwise's list of narrow products, but its template says 0.8 and its finished sizes agree.
- On 0.8:1 products, make art 1.24 times as wide in pixels, before converting it to yarn colors. Preview with the
  width scaled to 80%.
- Finished sweaters are up to 7% narrower than the scale suggests. Each product guide gives its own figure.

## Product guides

| Product | Sleeve type | Main thing to know |
|---|---|---|
| [Unisex crewneck, classic](templates/unisex-crewneck-classic-fit-sweater/README.md) | Set-in | Armholes narrow the chest |
| [Unisex crewneck, relaxed](templates/unisex-crewneck-relaxed-fit-sweater/README.md) | Drop shoulder | Large plain front, good for full scenes |
| [Unisex plus size crewneck](templates/unisex-plus-size-crewneck-sweater/README.md) | Drop shoulder | Wide body, short sleeves |
| [Women's straight bottom](templates/womens-straight-bottom-sweater/README.md) | Drop shoulder | No ribbing, trim is only a thin edge |
| [Unisex V-neck](templates/unisex-v-neck-classic-fit-sweater/README.md) | Set-in | Centered art starts below the V |
| [Unisex turtleneck](templates/unisex-turtle-neck-sweater/README.md) | Set-in | The collar is a big block of the trim color |
| [Unisex quarter zip](templates/unisex-quarter-zip-sweater/README.md) | Set-in | Centered art starts below the zip |
| [Unisex hoodie](templates/unisex-hoodie/README.md) | Set-in, shallow | Art centered on the hood piece is cut in half |
| [Unisex cardigan](templates/unisex-cardigan/README.md) | Set-in | Front is split by button bands |
| [Unisex plus size cardigan](templates/unisex-plus-size-cardigan/README.md) | Set-in | Split front, short sleeves |
| [Unisex zipped bomber jacket](templates/unisex-zipped-bomber-jacket/README.md) | Set-in, shallow | Narrow pixels, split front, pockets to match |
| [Unisex T-shirt](templates/unisex-t-shirt/README.md) | Set-in, short | Very little trim, small sleeves |
| [Unisex V-neck vest](templates/unisex-v-neck-vest/README.md) | None | Deep V, front and back side by side |
| [Kids crewneck, classic](templates/kids-crewneck-sweater-classic/README.md) | Set-in | Small panels, one bold subject |
| [Kids crewneck, relaxed](templates/kids-crewneck-sweater-relaxed-fit/README.md) | Drop shoulder | Easiest kids shape to fill |
| [Beanie](templates/beanie/README.md) | - | The folded cuff hides the lowest 45 rows of art |
| [Pet sweater](templates/pet-sweater/README.md) | - | The back piece is what people see |
| [Blanket](templates/blanket/README.md) | - | One flat panel, narrow pixels |
| [Pillowcase](templates/pillowcase/README.md) | - | Back half is drawn upside down, narrow pixels |
| [Tote bag](templates/tote-bag/README.md) | - | Lower half is drawn upside down, narrow pixels |

## Rules for all garments

- **Work from the underarm row.** Each guide lists it for front and back. Art placed the same distance from it meets at
  the side seams.
- **The sides must line up at the seams.** The design has to carry on from front to back with no visible break, even
  when the two sides show different pictures.
  - The front's LEFT edge (wearer's right side) joins the back's RIGHT edge, and vice versa. Check both seams.
  - Below the underarm, the two edges need the same colors at the same distance from the underarm row: background
    changes, horizons, hills, waterlines, stripes and dithering.
  - Sloping lines should meet at the same height and keep their direction. Repeating patterns should carry on in step.
  - A motif that reaches a side edge must continue on the other panel. Otherwise keep it clear of the seam.
  - If front and back need different backgrounds, blend one into the other before the edge, so the seam itself matches.
  - Each sleeve's two long edges are also sewn together, so match them the same way.
  - Expect a small shift from sewing. Avoid fine detail that only works if the seam is perfect.
- **Sleeves fold lengthwise.** The half nearest the front panel on the canvas shows from the front.
- **Stripes onto sleeves:** below the underarm, use the same canvas row on the front and the sleeves. Above it, set-in
  sleeves need the row pairs in each guide, and drop shoulders have almost no sleeve there.
- **Keep the main subject in the "best area" box.** It is clear of the neck, the armholes and the curve of the body.
- **Split fronts** (cardigans, bomber): nothing can be centered, and each half should look finished by itself.

### Changing size
- Start with the largest size you need. Never scale finished art: move it, crop it, or redraw it.
- Center on the panel, not the canvas. Panel positions shift between sizes, so look them up every time.
- Line art up by the underarm row and the panel center, then extend backgrounds to the new edges.
- Compare sizes by the best area box. If it changes by more than about 15%, redraw the main subject for that size.
- Some sizes share the same panels: unisex classic 2XS, XS and S match kids classic 9-10, 11-12 and 13-14.

### How these guides were tested
- Every size of every product (127 files) was measured. The pixel scale was checked against Knitwise's finished sizes.
- On all 113 garment files, a test scene drawn with these rules was checked pixel by pixel. Every best area box sat fully
  inside the fabric. At the side seams, colors differed on at most 3% of rows.
- Hood, pockets, zip, cardigan opening, beanie, pillowcase, tote and pet pieces were tested with marked artwork and
  assembled previews.
- Not tested: Knitwise's Format Checker, its 3D preview, or a knitted item.

## Design advice
- Prefer dark base colors: light bases let other yarns show through and distort more.
- The colors on screen and in yarn differ. Pick combinations that are clearly different in lightness, not only in hue.
- Choose high-contrast colors; yarn contrast is lower than on screen. Known bad combinations:
  Bleach + Taupe + Bone, Bleach on Powder, Burgundy + Soil.
- Use trim as a contrasting accent.
- Dither two yarns to suggest an intermediate color or a gradient.
- Remove stray pixels: each one is knitted and looks like a stain.
- Avoid source images with many distinct colors.

## What makes a design work
Our own lessons from making concepts (last updated 2026-12-17), judged from rendered previews and not yet from knitted sweaters.

**Idea**
- Give front and back a relationship: one scene that wraps, a shape that echoes (glacier bend and ski track),
  or a setup and payoff (a character asleep on the front, skiing on the back).
- Make concepts differ in idea, palette and complexity, not just color. Include one simple graphic version.
- One large subject per side. Scenery supports it; keep the area behind the subject's head and hands quiet.

**Layout**
- The armholes cut deep into the upper body. Keep suns, peaks and faces well inside them, and keep important art
  below the collar.
- Characters can crop at the side edge, especially rotated ones with skis or poles. Shrink or recenter them.
- Small motifs between a large subject and the side seam mostly end up under the arms. Use a few, and don't count on them
  being seen from the front. Keep them off the shoulder edge, where they look cut in half.
- Keep sleeves simpler than the body: a cuff scene or stripes that repeat its motifs, with scattered dots above.
- Beanies: the six crown points can hold one idea seen from above, such as a snowflake arm or a ridge in each point. Preview
  the hat from the top as well as the front and back. Keep side characters within 70 px of the front center, or they
  turn out of sight.

**Making shapes readable at 1 px per loop**
- Use flat shapes with two tones, such as a lit face and a shaded face split by a zigzag. This reads better than texture.
- Outline each overlapping part (arm, leg, scarf, skis) by 2-3 px in the background color so it separates.
- Give touching parts different yarns. Hat, goggles, scarf and jacket in one color turn into a blob.
- Keep lines at least 2 px wide. Tiny repeated marks look like scratches, birds or stitches; use fewer, bolder ones.
- Goggles, a hat and a scarf make an appealing figure without spending a yarn on skin.
- Ask what else a shape could be. Evenly spaced vertical bars looked like birch trunks, not an ice cliff; a striped
  ribbon looked like a road. Irregular facets fixed the first.
- Paint splats with even spikes and round ends look like viruses. Use uneven lobes and a few loose drops.
- Gymnasts and dancers: put both arms behind the body (a front arm leaves a knob on the chest) and add a short A-line
  skirt over the hips. Upside down, lengthen the arms past the head.
- A glacier needs a wide snowfield between the peaks as its source, flow lines that follow its bends, and a broken
  ice front at the water. A snowfield drawn as an outlined blob looks like a cloud; tuck it behind the peaks.
- Where a glacier or ice cliff ends, step it down to the water with ledges and broken ice at its foot. A straight vertical
  edge looks cut off with a knife.
- Four circles joined by an X read as crossbones. Draw methane as an upright molecule with C and H letters.
- Lettering under about 18 px tall needs a wide, heavy font (Arial Black). Condensed fonts like Impact clog at that size.

**Photos**
- Cut the subject out and put it on one plain dark yarn. On a Mac, Vision's subject mask does this cleanly, fur included.
- Make the dark-to-light scale from the color channel that best splits the subject, not plain gray. For orange, cream and
  white fur that is mostly the blue channel. Sharpen before dithering, and let each yarn cover a flat area of its own.
- Hide the cropped bottom of a photo behind something drawn, such as a leaf pile, that also runs around the hem.
- Give a small colored feature, such as a tongue, its own mask. Dithering by lightness alone loses it.
- Keep a portrait to about 90% of the best area box's width. One that filled the box looked fine laid flat, but in 3D the
  ears and cheeks reached the curve of the body.
- If part of the subject would hit a side seam, narrow only those rows. Squeezing the whole side flattened an ear.
- A back view drawn as fur needs soft changes between head, neck and body. Hard edges looked like a stiff collar, and
  pointed ears with a spiky crown looked like a fox.

**Color**
- Usually: one dark base, one light, one mid-tone for shading, and one bright accent shared by the subject and the trim.
- When the shading yarn matches the sky, shaded areas look like holes. Keep them small.

## Workflow
**From an image:** paste above Background (rasterize if it was dragged in) > scale with Bilinear >
convert to Smart Object > open it > Indexed Color: Local (Selective), up to 4 colors, Forced: Custom
(pick yarns), Transparency off, Matte None, Dither Pattern > fix pixels by hand > set background and trim.

**From scratch:** new layer above Background > Pencil tool (not Brush), Eraser in Pencil mode > set trim.

**Export:** work on a copy, since this flattens it > Indexed Color: Palette Exact, Forced None,
Transparency off, Matte None > count must be at most 7 (up to 4 yarns + 2-3 factory colors) >
save as BMP: Windows, 8-bit, no RLE, no flipped row order > preview in Knitwise's Format Checker.

## Yarn palette
From Knitwise's .aco swatch file. It also names Lt Pink "Pink" in one duplicate list.

| Yarn | RGB | Hex |
|---|---|---|
| Black | 9, 9, 9 | #090909 |
| Charcoal | 64, 64, 64 | #404040 |
| Dk Grey | 120, 121, 121 | #787979 |
| Grey | 153, 153, 150 | #999996 |
| Lt Grey | 192, 193, 189 | #C0C1BD |
| Bone | 226, 223, 220 | #E2DFDC |
| Bleach | 253, 250, 250 | #FDFAFA |
| Soil | 86, 60, 51 | #563C33 |
| Toffee | 110, 82, 66 | #6E5242 |
| Peanut | 127, 106, 83 | #7F6A53 |
| Rust | 181, 118, 72 | #B57648 |
| Coco | 198, 181, 167 | #C6B5A7 |
| Beige | 209, 198, 174 | #D1C6AE |
| Taupe | 214, 198, 180 | #D6C6B4 |
| Sand | 220, 211, 204 | #DCD3CC |
| Burnt Orange | 205, 94, 56 | #CD5E38 |
| Orange | 209, 119, 59 | #D1773B |
| Mustard | 221, 160, 50 | #DDA032 |
| Mellow | 237, 222, 164 | #EDDEA4 |
| Burgundy | 76, 28, 41 | #4C1C29 |
| Chili | 213, 34, 19 | #D52213 |
| Hot Pink | 246, 98, 116 | #F66274 |
| Coral | 214, 135, 133 | #D68785 |
| Pink | 237, 166, 180 | #EDA6B4 |
| Lilac | 221, 171, 200 | #DDABC8 |
| Lt Pink | 237, 217, 217 | #EDD9D9 |
| Pine | 36, 63, 51 | #243F33 |
| Olive | 72, 84, 46 | #48542E |
| Grass | 110, 140, 75 | #6E8C4B |
| Cyan | 35, 125, 150 | #237D96 |
| Violet | 80, 67, 114 | #504372 |
| Royal | 78, 89, 190 | #4E59BE |
| Navy | 52, 61, 85 | #343D55 |
| Yale Blue | 23, 83, 135 | #175387 |
| Denim | 86, 110, 153 | #566E99 |
| Powder | 197, 209, 208 | #C5D1D0 |
