# Sweater designs

Knit-ready designs for Knitwise. Read `knitwise-template-guide.md` before designing: it has the
hard rules (1 px = 1 loop, 4 yarns max, exact palette values, factory layer untouched).
Then read the product's own guide, `templates/<style>/README.md`, and look at its `map.png`.
Blank templates are in `templates/<style>/<size>.bmp`. Never modify them.

## How to design

- Read "What makes a design work" in `knitwise-template-guide.md` and the measurements in the product guide first.
- Keep the main subject inside the product guide's best area box. Use its underarm rows and side seam columns for
  anything that continues across a seam.
- The bomber jacket, blanket, pillowcase and tote bag have narrow (0.8:1) pixels. Scale previews to 80% width.
- If `designs/*/src/` has an existing toolkit (drawing tools, export, checks, previews), start from the closest one,
  copied into the new design's `src/`. Update its coordinates for the size. Don't import from or edit another
  design's folder. If there is none yet, write one.
- Expect two or three rounds: render all concepts, look at them, fix what misreads, render again.
- When a round teaches something reusable, add it to "What makes a design work".

## Where output goes

Each design request gets its own folder, and each concept gets its own folder inside it:

```
designs/<design-name>/             e.g. designs/sailing-fox/
  src/                             scripts and source assets for this design only
  <NN-concept-name>/               e.g. 05-high-seas/
    <NN-concept-name>-<size>.bmp   knitting file to upload to Knitwise
    front.webp                     flat-lay preview
    back.webp
```

- Never write generated files to the repo root, to a shared folder such as `concepts/`, or into another
  design's folder.
- Before creating `designs/<design-name>/`, check that it doesn't exist. If it does and this isn't a
  revision of that design, choose another name. Several sessions may be working here at once.
- Keep scratch files (contact sheets, test renders) out of the repo.

## Always make a review artifact

Every time concepts are generated or revised, finish with an artifact that shows all of that design's
concepts together, without waiting to be asked. For each concept include:

- name and a one-line idea
- front and back previews
- yarn names with swatches, and which yarn is the trim

One artifact per design: when revising, update the existing one instead of creating another. Record its
link in `designs/<design-name>/README.md`, and give the link in the final reply.

## Before calling it done

- Check every BMP against its blank template: same dimensions, factory pixels unchanged, one trim color,
  at most 4 yarns, all exact palette values, 8-bit with no RLE.
- Check that the sides line up, following "The sides must line up at the seams" in `knitwise-template-guide.md`. Compare
  the colors along both side seams row by row, measured from the underarm rows, and along each sleeve's own seam. Then
  look at the front and back edges placed next to each other. Fix any break in the design.
- Look at the rendered front and back of every concept, at full size as well as in a contact sheet. Fix cropped or
  hidden motifs, colors that merge, and anything that could be mistaken for something else.
- For split fronts, pockets, hoods, folded cuffs and upside-down halves, check the special steps in the product guide.
- Say that files still need Knitwise's Format Checker, unless it has been run.
