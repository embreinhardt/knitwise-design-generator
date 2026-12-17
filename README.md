# Knitwise design generator

Design a custom knitted sweater by describing it to an AI.

![Describe a sweater, get a design ready to knit. 1: You ask for a glacier on the front and a skier on the back, kids size 8-9. 2: Claude draws it, where 1 pixel is 1 stitch. 3: You refine it, asking for only one sun and ice that slopes down more gently. 4: Preview and order it.](images/cover.png)

[Knitwise](https://knitwise.com) knits custom sweaters, blankets and accessories from an image file you upload.
This project is not affiliated with Knitwise.

The file you upload has to follow strict rules: one pixel per knitted loop, at most four yarn colors, and exact color values.
This repo gives [Claude Code](https://claude.com/claude-code) the rules, the blank templates and some design advice,
so you can ask for a sweater in plain English and get files to upload.

## What you get

For each idea, Claude makes:

- a knitting file (BMP) in the size you asked for
- pictures of the front and back
- a page showing all the ideas side by side, with their yarn colors

You can then ask for changes, such as "make the sky light blue" or "move the truck up a bit".

## An example: Off the Edge

This sweater came from asking for a glacier on the front and a skier on the back, in kids size 8-9.

### 1. Claude shows you its ideas

Each idea gets front and back pictures, a short description and its yarn colors. This was one of six,
shown here with the changes from step 2 already made.

![The review page for Off the Edge, with front and back pictures and four yarn colors: Yale Blue, Bleach, Navy and Mustard for the trim](images/review-page.png)

### 2. You ask for changes

The requests here were to use only one sun, and to make the ice on the back slope down more gradually.

| Before | After |
|---|---|
| ![Back of the sweater with a second sun and ice that drops straight down](images/change-before.png) | ![Back of the sweater with no sun and ice that steps down to the water](images/change-after.png) |

### 3. You get the knitting file

This is what you upload to Knitwise, shown here as a PNG. Every pixel is one knitted loop. The front is at the top, the
back is below it, and the sleeves are on either side. The bright green, yellow and blue areas are Knitwise's own
markings and aren't knitted.

<img src="images/knitting-file.png" alt="The knitting file, with the front, back and two sleeves laid out flat" width="600">

### 4. You check it in Knitwise

1. Go to Knitwise's [product catalog](https://app.knitwise.io/spa/product_catalog).
2. Select the product that matches the template you used. For this sweater, that's the kids classic crewneck.
3. Select **Start Designing**.
4. Select **Photoshop Template**, then **Continue with Photoshop Template**. You don't need Photoshop, because Claude has
   already made the file.

   <img src="images/knitwise-photoshop-template.png" alt="Knitwise's Create New Product Template window, with Photoshop Template selected" width="600">

5. Click **Upload BMP** and choose the knitting file for the size you designed. This one is `02-off-the-edge-8-9.bmp`, for
   size 8-9.

Knitwise then shows the file as a finished sweater in 3D. Turn it around to check the sides, where the front and back
meet.

| Front | Back |
|---|---|
| ![Knitwise's 3D preview of the front of the sweater](images/3d-preview-front.png) | ![Knitwise's 3D preview of the back of the sweater](images/3d-preview-back.png) |

## How to use it

1. Install [Claude Code](https://claude.com/claude-code). Claude also needs Python on your computer to draw the designs.
2. Download or clone this repo and open the folder in Claude Code.
3. Describe what you want, including the product and size. For example:

   > Make 5 concepts for a unisex classic crewneck, size M, about a fox who loves to sail. Keep one of them very simple.

   Not sure what style you want? See [examples of eight styles](styles.md), from fair isle to photo.

4. Answer a few quick questions about the style, the design and the colors you like. Claude then makes the concepts.
5. Pick a favorite and ask for changes until you like it. To try out colors yourself, use the
   [color swapper](#swap-colors-yourself).
6. Upload the BMP to Knitwise and check it in the 3D preview, as in [step 4 above](#4-you-check-it-in-knitwise). Then order
   from Knitwise.

Your designs are saved in `designs/`. Git ignores that folder, so they stay on your computer unless you choose to
share them.

## Swap colors yourself

Double-click `tools/color-swapper.html` to open it in your browser, then open any BMP from your `designs/` folder. There is
nothing to install, and your file stays on your computer.

![The color swapper, with a sweater's pieces on the left and yarn and trim choices on the right](images/color-swapper.png)

- **Design colors:** change each of the design's colors to any of the 36 yarns.
- **Trim color:** choose which of the design's colors to use for the trim. Knitwise allows one color for all of it.
- **Save new BMP:** saves a copy with `-recolored` in its name. Your original doesn't change.
- **Copy changes for Claude:** paste this to Claude so later versions of the design keep your colors.

## See it as a knitted sweater

Double-click `tools/visualizer.html` and open any BMP. It sews the pieces together into a 3D garment and draws every stitch.
Your file stays on your computer.

![The knit visualizer, with a sweater in 3D and close-ups of the stitches on the outside and the inside](images/visualizer.png)

- **Turn and zoom:** drag to turn it, scroll to zoom, and double-click a spot to see its stitches.
- **Close-ups:** the two small pictures show the outside and the inside of the knitting under your pointer, with its position
  in the file. Click to keep them on one spot.
- **Seams:** shows where the pieces are sewn together, so you can check that the design lines up.
- **Flat pieces:** lays the pieces out as they are in the file.
- **Body form:** shows the body shape the garment is fitted on.

You can also open a file from the command line: `python3 tools/visualize.py <file.bmp>`.

It works for all 20 products. The body shape, the folds and the pattern on the inside are estimates, so use Knitwise's own 3D
preview for the final check.

## What's in here

| File or folder | What it is |
|---|---|
| `CLAUDE.md` | Instructions Claude follows for designing, organizing and checking files |
| `knitwise-template-guide.md` | Template rules, design lessons and all 36 yarn colors, with links to every product guide. Also useful if you design by hand. |
| `styles.md` | Examples of eight sweater styles, to help you choose |
| `images/` | Pictures used in this README and in `styles.md` |
| `tools/` | The color swapper, the 3D visualizer, a checker for knitting files, and the script that makes their template data |
| `templates/` | One folder for each of the 20 products, with blank templates (BMP and PSD), a design guide and a labeled map |

## Good to know

- Yarn colors have less contrast in real life than on screen, and small details can get lost.
- The product guides were tested on the template files, not on knitted items or in Knitwise's own checker. Always look
  at Knitwise's 3D preview before you order.
- The design lessons come from looking at previews, not finished sweaters.
- Use only logos and artwork you have permission to use.

This project was inspired by Lauren Fahey's [McMaster-Carr ugly Christmas sweater](https://laurenfahey.me/mmc-ugly-christmas-sweater/),
which also explains how to design and order one by hand.

The templates belong to Knitwise.
