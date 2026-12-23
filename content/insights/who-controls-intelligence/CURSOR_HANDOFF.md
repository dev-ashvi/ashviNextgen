# Website handoff

- Small site change: four optional metadata fields. `bylineAffiliation` shows "Name · Affiliation" and links the name to the author box. `imageSizes` reserves space for images so links to later sections land correctly. `publicationNumber` adds the number to the category label. `methodologyAnchor` replaces the header disclosure line and "Facts checked" date with a link to that section. Articles without these fields are unchanged.
- `comparison.json` has sources but no products, so none of the product comparison blocks appear.
- Preview: run the site locally and open `/insights/who-controls-intelligence`. It is `noindex` and is not listed or in the sitemap.
- To publish: founder approval in writing, blockers resolved, facts rechecked within 48 hours, then `build_package.py --publish <today>`, which sets approval, status and date together.
