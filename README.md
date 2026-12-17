# lab-nutrition-plan

A standalone learning lab about human nutrition, food composition and meal planning.

## Overview

Open [index.html](index.html) for German or [en.html](en.html) for English.
Both editions work directly from disk and on a static host. All fonts, CSS,
scripts and illustrations are local. The language menu and section links
work without JavaScript.

| Lab | Deutsch | English |
| --- | --- | --- |
| 01 | [Verdauung](01_verdauung.html) | [Digestion](01_digestion.html) |
| 02 | [Stoffwechsel](02_stoffwechsel.html) | [Metabolism](02_metabolism.html) |

The nine remaining science topics, food explorer and meal planner are planned.
The site uses no analytics, accounts, browser storage or personal profiles.

## Lab 01 · Digestion

Follow a bite of bread through seven stations or select any organ in the drawing.
Four supporting organs link back to the point where their secretions enter the
food pathway. Each detail view includes an annotated enlargement, an explanation
and a question about the bread. Reading notes and scientific sources follow the
diagram. The drawing shows relative positions and sequence at simplified scales.

The selected organ has a linkable URL fragment, e.g. [the stomach](01_digestion.html#stomach).
On narrow screens a grouped selector replaces the labels around the drawing.
With JavaScript disabled, the labels link to all eleven sections in a single document.

## Lab 02 · Metabolism

Follow glucose from a capillary into a skeletal muscle fibre. Seven structures
and six pathways share one [longitudinal section](assets/metabolism/muscle.svg).
Select a label, follow the reading sequence, or expand the optional explanations
of molecular structure, the citric acid cycle and oxidative phosphorylation.
The links and explanations work offline and without JavaScript.

The [experiment](02_metabolism.html#experiment) has five example situations.
Each of four independent controls has three positions. A URL fragment such as
`#experiment-1021` encodes glucose supply, insulin signal, activity and initial
glycogen stores in that order. JavaScript updates the view and the explanation
when a control changes. Animation can be paused and starts paused for reduced motion.

The [model](metabolism.js) illustrates qualitative relationships. The presets
and ordinal responses are teaching choices. Store level is a fixed input and
the arrow for ATP demand does not predict energy supply. The model makes no
estimates of concentrations, metabolic rates, elapsed time or personal needs.

## Editing

- The [overview](templates/overview.html), [digestion](templates/digestion.html)
  and [metabolism](templates/metabolism.html) templates share a [page shell](templates/page.html).
  Text for both languages lives in [locales](locales/).
- Overview illustrations follow the symbol order in [assets/topics.svg](assets/topics.svg).
  All organ views reuse the paths in [anatomy.svg](assets/digestion/anatomy.svg).
  Edit their positions, annotations and route in [tools/digestion.mjs](tools/digestion.mjs).
- Set muscle diagram labels, detail windows, station order and presets in
  [tools/metabolism.mjs](tools/metabolism.mjs). Both labs share [lab.css](lab.css).
- Run `node tools/render-overview.mjs` to refresh all six HTML files and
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
