# Notes for agents working on this project

The public site is the `docs/` folder, served by GitHub Pages. Everything else
in this repository is tooling or notes and is not part of the site.

## Open tasks

### Upscale the photo of Eser 30 (photo ID 34)

Requested by Berkin on 2026-12-26, for Astra to do once it has tokens again.

- `docs/paintings/34.webp` is a 585 × 780 px WhatsApp copy, converted as it
  arrived with no cropping or retouching. It is the smallest photo in the
  catalogue together with IDs 24 and 25.
- The source file is `WhatsApp Image 2026-12-26 at 22.55.07.jpeg` in the
  project root. It is ignored by git, so it exists only on Berkin's Mac.
- Upscale it for the detail and zoom views. Keep the result as close to the
  original painting as possible: same placement, shape and colour of each
  stroke, and leave uncertain detail soft rather than inventing texture. This
  is the standing rule from the earlier restoration tests.
- Afterwards save it over `docs/paintings/34.webp`, then run
  `sh scripts/photo-sizes.sh 34` (thumbnail and phone copy) and
  `node scripts/share-previews.cjs` (link-preview card), and remove this task.

## Replacing or adding a photograph

1. Save the photo as `docs/paintings/ID.webp`, using the work's photo ID from
   `docs/catalog.js` (the second column, not the catalogue number).
2. Run `sh scripts/photo-sizes.sh ID`.
3. If the work had no photo before, remove the `false` from its row in
   `docs/catalog.js`.
4. Run `node scripts/share-previews.cjs` (needs Playwright and Chrome).
