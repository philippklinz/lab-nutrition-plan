# lab-nutrition-plan

A standalone learning lab about human nutrition, food composition and meal planning.

## Overview

Open [index.html](index.html) for German or [en.html](en.html) for English.
Both editions work directly from disk and on a static host. All fonts, CSS,
scripts and illustrations are local. The language menu and section links
work without JavaScript.

Eleven scientific topics, the food explorer and meal planning are **planned**.
Their cards present questions only. No sub-lab, data set or meal plan is included.
The page uses no analytics, accounts, browser storage or personal profiles.

## Editing

- Edit the text in [locales/de.json](locales/de.json) and [locales/en.json](locales/en.json).
- Both editions use [one template](templates/overview.html) and the ordered SVG symbols in [assets/topics.svg](assets/topics.svg).
- Run `node tools/render-overview.mjs` to refresh both HTML files and
  `node tools/render-overview.mjs --check` to check them. Node is only an editorial tool.
- The appearance and layout controls share their current choices via URL parameters.

## Design and assets

The header, title area and catalogue follow the [Early Earth overview](https://github.com/philippklinz/lab-early-earth/tree/b1b4b4453e737dbf6c6df02ff9d4c127978aae46).
The nutrition mark, schematic apple section and topic emblems are original SVGs.
The emblems are visual identifiers, not chemical structure diagrams.

The [Modern Objectivity stylesheet](vendor/modern-objectivity-overview/modern-objectivity.css)
is the unchanged starter at revision `18a78bc5509bf8407600e87c19b5825fbc6cbf63`,
as vendored by Early Earth. Its [GPL-2.0-only license](vendor/modern-objectivity-overview/LICENSE) is included.
The local font manifest selects only the five Latin Liberation webfont files used here.
See [font authors](vendor/modern-objectivity-overview/fonts/liberation/AUTHORS)
and the [SIL Open Font License](vendor/modern-objectivity-overview/fonts/liberation/LICENSE).
