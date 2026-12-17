# Knitwise sweater template guide

Condensed from design.knitwise.com (read 2026-12-16). Items marked † are inferred from
Knitwise's example diagrams or template shapes, not stated in the text. The tutorial videos were not reviewed.

## Hard rules
- 1 pixel = 1 knitted loop. Never resize or resample the template.
- Max 4 yarn colors in total, including background and trim, out of 36 yarns.
- Use exact palette RGB values. Black is 9,9,9 (not 0,0,0); Bleach is 253,250,250 (not 255,255,255).
- Trim (collar, cuffs, hems) is one solid color, and must be one of the 4.
- Never edit or cover the factory layer. Keep it visible and on top when exporting.
- No anti-aliasing, soft brushes or partial opacity: they create extra colors.

## Template structure (top layer to bottom)
| Layer | Placeholder color | Use |
|---|---|---|
| Factory interface | green / yellow / blue | Machine data, labels, cutouts. Do not touch. |
| Trim | magenta | One solid color |
| Art base | red | All artwork |

- Each style has its own template, downloaded per size from the Knitwise app.
- Sweater pieces†: front, back, two sleeves, collar. "Wearer's RS" (right sleeve) is on the LEFT of the canvas.
- Yellow at the neck is cut away†; keep artwork clear of it.
- The example sweater template notes a seam allowance of about 3-5 px. Keep key details away from edges†.
- Scale on the vest and dog sweater examples: 30 px ≈ 4 cm. Check the scale on the actual template.
- Pixel aspect ratio is 1:1 for sweaters; 0.8:1 for blankets, pillowcases and tote bags.

## Kids classic crewneck geometry
Measured from the blank templates (inclusive pixel coordinates). Front and back are centered on each other.

| Size | Front x, y | Back x, y | Right sleeve x, y | Left sleeve x | Neck cutout x, y | Armpit above hem |
|---|---|---|---|---|---|---|
| 4-5 | 314-586, 173-479 | 320-580, 572-869 | 84-283, 248-523 | 617-816 | 379-521, 173-224 | 156 |
| 6-7 | 302-598, 191-534 | 308-592, 619-954 | 60-271, 265-578 | 629-840 | 379-521, 191-242 | 182 |
| 8-9 | 315-635, 201-582 | 321-629, 679-1052 | 61-284, 275-624 | 666-889 | 404-546, 201-252 | 212 |
| 9-10 | 328-672, 222-629 | 334-666, 730-1129 | 62-297, 306-673 | 703-938 | 426-574, 222-312 | 221 |
| 11-12 | 366-734, 232-657 | 372-728, 760-1177 | 85-335, 314-693 | 765-1015 | 476-624, 232-326 | 231 |
| 13-14 | 385-765, 224-667 | 388-762, 791-1226 | 90-354, 312-721 | 796-1060 | 499-651, 224-318 | 243 |

- Draw each panel from an origin at the middle of its hem or cuff edge, with y going up. The armpit is the same
  height above the hem on front and back, so art placed at equal heights meets at the side seams.
- Wrapping a scene: the front's LEFT edge (wearer's right side) joins the back's RIGHT edge, and vice versa.
  Match heights and stripe widths there, and expect a small shift from sewing.
- Each sleeve folds lengthwise†. On the right sleeve, the half that shows from the front is the RIGHT half of the
  canvas piece; on the left sleeve it is the LEFT half. Keep sleeve motifs within one half, or repeat them.

## Design advice
- Prefer dark base colors: light bases let other yarns show through and distort more.
- Choose high-contrast colors; yarn contrast is lower than on screen. Known bad combinations:
  Bleach + Taupe + Bone, Bleach on Powder, Burgundy + Soil.
- Use trim as a contrasting accent.
- Dither two yarns to suggest an intermediate color or a gradient.
- Remove stray pixels: each one is knitted and looks like a stain.
- Avoid source images with many distinct colors.

## What makes a design work
Our own lessons from making concepts (last updated 2026-12-16), judged from rendered previews and not yet from knitted sweaters.

**Idea**
- Give front and back a relationship: one scene that wraps, a shape that echoes (glacier bend and ski track),
  or a setup and payoff (a character asleep on the front, skiing on the back).
- Make concepts differ in idea, palette and complexity, not just color. Include one simple graphic version.
- One large subject per side. Scenery supports it; keep the area behind the subject's head and hands quiet.

**Layout**
- The armholes cut deep into the upper body. Keep suns, peaks and faces well inside them, and keep important art
  below the collar.
- Characters can crop at the side edge, especially rotated ones with skis or poles. Shrink or recenter them.
- Keep sleeves simpler than the body: a cuff scene or stripes that repeat its motifs, with scattered dots above.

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
- Four circles joined by an X read as crossbones. Draw methane as an upright molecule with C and H letters.
- Lettering under about 18 px tall needs a wide, heavy font (Arial Black). Condensed fonts like Impact clog at that size.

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
