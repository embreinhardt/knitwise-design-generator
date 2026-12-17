# Knitwise design generator

Design a custom knitted sweater by describing it to an AI.

[Knitwise](https://knitwise.com) knits custom sweaters, blankets and accessories from an image file you upload.
That file has to follow strict rules: one pixel per knitted loop, at most four yarn colors, and exact color values.
This repo gives [Claude Code](https://claude.com/claude-code) the rules, the blank templates and some design advice,
so you can ask for a sweater in plain English and get files to upload.

## What you get

For each idea, Claude makes:

- a knitting file (BMP) in the size you asked for
- pictures of the front and back
- a page showing all the ideas side by side, with their yarn colors

You can then ask for changes, such as "make the sky light blue" or "move the truck up a bit".

## How to use it

1. Install [Claude Code](https://claude.com/claude-code). Claude also needs Python on your computer to draw the designs.
2. Download or clone this repo and open the folder in Claude Code.
3. Describe what you want, including the product and size. For example:

   > Make 5 concepts for a unisex classic crewneck, size M, about a fox who loves to sail. Keep one of them very simple.

4. Pick a favorite and ask for changes until you like it.
5. Check the BMP with Knitwise's Format Checker and 3D preview, then order from Knitwise.

Your designs are saved in `designs/`. Git ignores that folder, so they stay on your computer unless you choose to
share them.

## What's in here

| File or folder | What it is |
|---|---|
| `CLAUDE.md` | Instructions Claude follows for designing, organizing and checking files |
| `knitwise-template-guide.md` | Template rules, design lessons and all 36 yarn colors, with links to every product guide. Also useful if you design by hand. |
| `templates/` | One folder for each of the 20 products, with blank templates (BMP and PSD), a design guide and a labeled map |

## Good to know

- Yarn colors have less contrast in real life than on screen, and small details can get lost.
- The product guides were tested on the template files, not on knitted items or in Knitwise's own checker. Always look
  at Knitwise's 3D preview before you order.
- The design lessons come from looking at previews, not finished sweaters.
- Use only logos and artwork you have permission to use.

This is an unofficial project, not affiliated with Knitwise. The templates belong to Knitwise.
