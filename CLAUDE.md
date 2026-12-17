# Sweater designs

Knit-ready sweater designs for Knitwise. Read `knitwise-template-guide.md` before designing: it has the
hard rules (1 px = 1 loop, 4 yarns max, exact palette values, factory layer untouched).
Blank templates are in `blank-templates/<style>/<size>.bmp`. Never modify them.

## How to design

- Read "What makes a design work" and the size geometry in `knitwise-template-guide.md` first.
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
- Look at the rendered front and back of every concept, at full size as well as in a contact sheet. Fix cropped or
  hidden motifs, colors that merge, and anything that could be mistaken for something else.
- Say that files still need Knitwise's Format Checker, unless it has been run.
