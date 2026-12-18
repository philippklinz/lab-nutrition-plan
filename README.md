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
| 03 | [Energiehaushalt](03_energiehaushalt.html) | [Energy balance](03_energy.html) |
| 04 | [Kohlenhydrate](04_kohlenhydrate.html) | [Carbohydrates](04_carbohydrates.html) |
| 05 | [Fette](05_fette.html) | [Fats](05_fats.html) |
| 06 | [Proteine](06_proteine.html) | [Proteins](06_proteins.html) |

The five remaining science topics, food explorer and meal planner are planned.
The site uses no analytics, accounts, browser storage or personal profiles.

The nutrition mark returns to the current lab’s entry in the overview.
Labs 02 through 06 share a chapter menu in the masthead. The menu follows the
current chapter while scrolling and shows the full list on demand. The
content keeps the full page width. On smaller screens the button keeps
the chapter number and the menu still lists every title.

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

Nine chapters follow a bite of bread from starch to the carbon dioxide in a breath.
Start with [breakdown and synthesis](02_metabolism.html#metabolism), compare
nutrients, zoom in on glucose and explore how blood, hormones and ATP connect
digestion to muscle work.

[Chapter 06](02_metabolism.html#muscle) contains the original muscle lab.
Seven structures and six pathways share one [longitudinal section](assets/metabolism/muscle.svg).
Each station points back to the relevant explanation. The final chapters connect
other fuels to those pathways, compare rest and walking on an illustrative
[day](02_metabolism.html#day) and [balance the atoms](02_metabolism.html#balance)
in glucose oxidation. The day links to settings in the muscle experiment.
Its example meal times and phases are illustrative. All nine chapters and
their explanations can be read offline without JavaScript.

The [experiment](02_metabolism.html#experiment) has five example situations.
Each of four independent controls has three positions. A URL fragment such as
`#experiment-1021` encodes glucose supply, insulin signal, activity and initial
glycogen stores in that order. JavaScript updates the view and the explanation
when a control changes. Animation can be paused and starts paused for reduced motion.

The [model](metabolism.js) illustrates qualitative relationships. The presets
and ordinal responses are teaching choices. Store level is a fixed input and
the arrow for ATP demand does not predict energy supply. The model makes no
estimates of concentrations, metabolic rates, elapsed time or personal needs.

## Lab 03 · Energy balance

Nine linked chapters connect energy and power to heat, work, resting metabolism,
food processing, a [24-hour profile](03_energy.html#schedule) and a seven-day
balance. All chapter texts, formulae, the glossary and references are available
offline without scripting. The eight interactive experiments use local scripts
and SVG. Their inputs are temporary and do not enter links or browser storage.

A fictional example in chapter 04 supplies the Schofield baseline for chapter 07.
The day consists of 48 half-hour periods. Replacing an interval preserves the
24-hour total. Chapter 08 repeats that day and sums the signed differences
between intake and expenditure. The tissue, cycling and food examples are
independent. The model teaches units and estimation and offers no personal
intake or weight prediction. Chapter 09 lists the sources and model limits.

## Lab 04 · Carbohydrates

Ten chapters compare a raw apple with a boiled potato. Start with
[sugars and starch](04_carbohydrates.html#basics) and follow eight glucose
units through digestion. Chapter 02 locates sugars and starch in
[plant cells](04_carbohydrates.html#stores). Later chapters connect molecular
structure to cooking, digestion and absorption. The diagrams use simplified
projections and symbols. All explanations and worked examples are available offline.

- [Enzymes](04_carbohydrates.html#pairs) tests three substrates against three
  intestinal enzymes. Two of these enzymes can split maltose.
- [Hydrolysis](04_carbohydrates.html#hydrolysis) releases one unit at a time
  from an unbranched chain of two to ten glucose units. The example uses
  nominal molar masses and keeps track of the water incorporated.
- [Portions](04_carbohydrates.html#portions) uses two food entries from
  Matvaretabellen. The fixed scale compares grams per edible portion.
  Matching uses the nearest whole gram of potato. The comparison makes
  no prediction about individual blood glucose or dietary needs.

## Lab 05 · Fats

Thirty chapters follow a fatty acid from a [triglyceride](05_fats.html#fat)
through digestion, transport, storage and energy metabolism. The first six
introduce atoms, bonds, water and the chemical groups that make up a fat.
Only then do [cis and trans geometry](05_fats.html#geometry), packing and
melting explain the contrast between butter and rapeseed oil. Each chapter
has a worked example, a question with a solution, background topics and sources.

Twelve interactive models include these investigations.

- [Acid groups](05_fats.html#acid) relates pH to the charged fraction of a
  free acid. [Saturation](05_fats.html#saturation) counts the hydrogen atoms.
- [Melting](05_fats.html#melting) compares three pure free acids.
  [Emulsification](05_fats.html#emulsion) changes surface area at fixed volume.
- [β-Oxidation](05_fats.html#oxidation) tracks carbon pairs. The separate
  [ATP calculation](05_fats.html#yield) counts electron transfers, direct
  production and the cost of activating an even, saturated fatty acid.
- [Portions](05_fats.html#portion) and [substitution](05_fats.html#exchange)
  compare equal amounts of food, fat or energy using Matvaretabellen data.
- [Evidence](05_fats.html#evidence) applies a published risk ratio to
  hypothetical baselines. [Two breakfasts](05_fats.html#conclusion) uses
  invented measurements to examine sampling time and limits of inference.

The [final tests](05_fats.html#assessment) contain ten tasks each at three
levels, from grade 5 through upper secondary to undergraduate study. Each
solution links back to a chapter. Numerical and choice scores are computed
locally, with separate self-assessment criteria for written reasoning.
The lab stores no answers or scores. All examples and solutions remain readable
without JavaScript.

## Lab 06 · Proteins

32 chapters connect amino acids and peptide bonds to folding, enzyme activity,
protein synthesis and human nutrition. Each chapter pairs a worked example with
a question, a solution, background topics and sources. Follow a change in
[haemoglobin](06_proteins.html#mutation) back to its genetic information or
compare measured synthesis rates with claims about [muscle growth](06_proteins.html#evidence).

Eleven interactive models include a [peptide builder](06_proteins.html#sequence),
[enzyme inhibition](06_proteins.html#inhibition) and [protein quality](06_proteins.html#quality).
The plots use explicit teaching assumptions. The two amino acid groups in the
mixture example illustrate a limiting ratio. A full DIAAS requires the complete
reference pattern. The food and nitrogen calculations give no personal advice.

The [final tests](06_proteins.html#assessment) have ten tasks at each of three
levels. The page marks choices and numerical answers locally. Readers assess
written explanations with criteria and worked solutions. Separate scores show
both contributions. No answers or marks are stored by the lab. Static examples,
questions and solutions remain readable when JavaScript is disabled.

## Editing

- The [overview](templates/overview.html), [digestion](templates/digestion.html),
  [metabolism](templates/metabolism.html), [energy](templates/energy.html),
  [carbohydrates](templates/carbohydrates.html), [fats](templates/fats.html)
  and [proteins](templates/protein.html) templates share a [page shell](templates/page.html).
  Text for both languages lives in [locales](locales/).
- [tools/chapters.mjs](tools/chapters.mjs) renders both the menu and the
  chapter openings from the same IDs and short titles. Shared presentation
  lives in [overview.css](overview.css) and [lab.css](lab.css). The header
  behaviour lives in [overview.js](overview.js). Use real links for relevant
  cross-references and let adjacent chapters follow each other in the text.
  Run `node --test` for the navigation and lab checks.
- Overview illustrations follow the symbol order in [assets/topics.svg](assets/topics.svg).
  All organ views reuse the paths in [anatomy.svg](assets/digestion/anatomy.svg).
  Edit their positions, annotations and route in [tools/digestion.mjs](tools/digestion.mjs).
- Edit the metabolism chapters in [tools/metabolism-chapters.mjs](tools/metabolism-chapters.mjs)
  and diagrams in [tools/metabolism-figures.mjs](tools/metabolism-figures.mjs).
  [metabolism-chapters.js](metabolism-chapters.js) handles the six illustrated topics and two interactive exercises.
  The original labels, detail windows, stations and presets live in
  [tools/metabolism.mjs](tools/metabolism.mjs). Run `node --test tests/metabolism.test.mjs`
  to check the reading path, station links and controls in both languages.
- Edit the chapter structure in [tools/energy.mjs](tools/energy.mjs) and the
  shared numerical model in [energy-model.js](energy-model.js). Run
  `node --test tests/energy.test.cjs` to validate the calculations.
- Edit the carbohydrate chapters in [tools/carbohydrates.mjs](tools/carbohydrates.mjs)
  and diagrams in [tools/carbohydrate-figures.mjs](tools/carbohydrate-figures.mjs).
  The initial examples and the interactive controls share the same
  [model](carbohydrates-model.js). Run `node --test tests/carbohydrates.test.cjs` for the calculations.
- Edit fat chapters, figure labels and tests in [locales/fats](locales/fats/).
  [tools/fats.mjs](tools/fats.mjs) assembles the activities and
  [tools/fat-figures.mjs](tools/fat-figures.mjs) draws the illustrations.
  Both language editions use [fats-model.js](fats-model.js).
  Run `node --test tests/fats.test.cjs` to check the models and assessment keys.
- Labs 05 and 06 share the [course layout](tools/course.mjs),
  [styles](course.css), [test renderer](tools/assessment.mjs) and
  [browser scoring](assessment.js). Each lab has its own chapters and tasks.
- Protein chapter texts, figure labels and tests are in [locales/proteins](locales/proteins/).
  [tools/protein.mjs](tools/protein.mjs) assembles the sections from that content.
  The renderer and browser share [protein-model.js](protein-model.js).
  Run `node --test tests/protein.test.cjs` for the model and assessment checks.
- Run `node tools/render-overview.mjs` to refresh all fourteen HTML files and
  `node tools/render-overview.mjs --check` to check them. Node is only an editorial tool.
- The appearance and layout controls share their current choices via URL parameters.

## Design and assets

The header, title area and catalogue follow the [Early Earth overview](https://github.com/philippklinz/lab-early-earth/tree/b1b4b4453e737dbf6c6df02ff9d4c127978aae46).
The nutrition mark, apple and potato sections and topic emblems are original SVGs.
The emblems are visual identifiers, not chemical structure diagrams.

The [Modern Objectivity stylesheet](vendor/modern-objectivity-overview/modern-objectivity.css)
is the unchanged starter at revision `18a78bc5509bf8407600e87c19b5825fbc6cbf63`,
as vendored by Early Earth. Its [GPL-2.0-only license](vendor/modern-objectivity-overview/LICENSE) is included.
The shared manifest includes five Latin Liberation webfonts. [energy.css](energy.css) and
[protein.css](protein.css) also load the Regular Latin and Math and Italic Greek subsets of Liberation Serif Web
from [LiberationFontsWeb](https://github.com/philippklinz/LiberationFontsWeb/tree/991e89ba225875d100b5bc4048626e8b6ac93927).
See [font authors](vendor/modern-objectivity-overview/fonts/liberation/AUTHORS)
and the [SIL Open Font License](vendor/modern-objectivity-overview/fonts/liberation/LICENSE).
