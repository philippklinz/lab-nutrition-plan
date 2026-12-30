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
| 07 | [Vitamine](07_vitamine.html) | [Vitamins](07_vitamins.html) |
| 08 | [Mineralstoffe und Spurenelemente](08_mineralstoffe.html) | [Minerals and trace elements](08_minerals.html) |
| 09 | [Ballaststoffe und Darmmikrobiom](09_ballaststoffe.html) | [Fibre and the gut microbiome](09_fibre.html) |
| 10 | [Wasser und Elektrolyte](10_wasser.html) | [Water and electrolytes](10_water.html) |
| 11 | [Nährstoffbedarf](11_naehrstoffbedarf.html) | [Nutrient requirements](11_requirements.html) |
| 12 | [Lebensmittel-Explorer](12_lebensmittel.html) | [Food explorer](12_foods.html) |
| 13 | [Nahrungsplanung](13_nahrungsplanung.html) | [Food planning](13_planning.html) |
| 14 | [Laborhandbuch](14_handbuch.html) | [Lab handbook](14_handbook.html) |
| 15 | [Gemüsequartett](15_gemuesequartett.html) · [Obstquartett](15_obstquartett.html) | [Vegetable quartet](15_quartet.html) · [Fruit quartet](15_fruit_quartet.html) |
| 16 | [Kräutertees](16_kraeutertees.html) | [Herbal teas](16_herbal_teas.html) |

Both editions include eleven science labs, two planning and exploration tools,
a handbook, a card game and a herbal tea lab. The site uses no analytics,
accounts or persistent browser storage. Plans stay in the tab until you export a file.

The nutrition mark returns to the current lab’s entry in the overview.
Labs 01 through 11 share a chapter menu in the masthead. The menu follows the
current chapter while scrolling and shows the full list on demand. The
content keeps the full page width. On smaller screens the button keeps
the chapter number and the menu still lists every title.

[How we build a learning lab](#how-we-build-a-learning-lab) explains the teaching
method and the intended depth, using Lab 06 as a worked example.

## Lab 01 · Digestion

Follow one bite of bread from the mouth to the point where a glucose
molecule reaches the circulation. Each of the 32 chapters includes a
worked example, a self-check with its reasoning, related knowledge and
sources. The illustrations include 20 adjustable models, five sets of
views, six fixed diagrams and the original organ atlas.

- [Chapters 01–06](01_digestion.html#digestion) distinguish breaking food
  apart, splitting chemical bonds, transport and absorption. Compare the
  [surface of cut bread](01_digestion.html#chewing) with the number of
  [free sugar molecules](01_digestion.html#saliva).
- [Chapters 07–12](01_digestion.html#waves) follow the muscular wave,
  mixing, gastric acid and enzymes. Estimate [how much of a liquid meal
  remains](01_digestion.html#emptying) and examine feedback from the intestine.
- [Chapters 13–19](01_digestion.html#neutral) trace pancreatic and biliary
  secretions. Account for water in [hydrolysis](01_digestion.html#hydrolysis)
  and compare emulsification with cleavage of a fat molecule.
- [Chapters 20–26](01_digestion.html#area) explain surface area, diffusion,
  sodium gradients and carrier saturation. Compare [routes through blood
  and lymph](01_digestion.html#lymph) and trace two vitamins.
- [Chapters 27–32](01_digestion.html#water) account for fluid, transit time,
  microbial products and the limits of marker studies. The [final case](01_digestion.html#evidence)
  asks whether the same glucose curve can result from different flows.
  This leads into [metabolism](02_metabolism.html#metabolism).

The [atlas in chapter 02](01_digestion.html#atlas) preserves seven route
stations, four supporting organs and every original fragment link, including
[the stomach](01_digestion.html#stomach). On narrow screens a grouped selector
replaces map labels. Without JavaScript, all eleven annotated views and the
initial model results remain readable.

The [three final tests](01_digestion.html#assessment) have ten tasks each.
Numerical answers and choices are marked automatically. Readers score their
own explanations against explicit criteria and can revisit the relevant
chapters. The illustrative calculations use no personal data. Answers stay
on the page and are not saved.

## Lab 02 · Metabolism

Thirty-two chapters follow the carbon in a bite of bread from starch to
exhaled carbon dioxide. Each chapter includes a worked example, a self-check
with a solution, related knowledge and sources. All nine original chapter
links still work. Six sets of illustrations and seven fixed diagrams accompany
19 experiments, including the original muscle lab.

- Begin with [chemical change and transport](02_metabolism.html#metabolism).
  Trace [glucose](02_metabolism.html#glucose) from the gut to a muscle.
  [Chapter 06](02_metabolism.html#muscle) retains the seven structures,
  six pathways and experiment on one [longitudinal section](assets/metabolism/muscle.svg).
- Study [enzyme saturation](02_metabolism.html#kinetics) and [reaction direction](02_metabolism.html#driving)
  separately. Changing a barrier and changing the ratio of product to
  substrate have different consequences.
- Follow carbon, ATP and electron pairs through [glycolysis](02_metabolism.html#glycolytic),
  the [citric acid cycle](02_metabolism.html#cycle) and the [respiratory chain](02_metabolism.html#chain).
  Compare the assumptions behind [30 and 32 ATP per glucose](02_metabolism.html#yield).
- [Balance the atoms](02_metabolism.html#balance) in complete oxidation.
  Compare glycogen, lactate, fatty acids, amino acids and ketone bodies.
  The illustrative [day](02_metabolism.html#day) links back to corresponding
  muscle settings for rest and walking.
- Compare [pool size with turnover](02_metabolism.html#pool). Use [labelled carbon](02_metabolism.html#tracer)
  to distinguish a source fraction from a flux. The [last case](02_metabolism.html#evidence)
  asks what a study can establish about a specific muscle.

The [final tests](02_metabolism.html#assessment) contain ten tasks on each
of three levels. Automatic marks and self-assessed reasoning are reported
separately. Text, initial diagrams, worked examples and solutions remain
available without JavaScript. Responses stay in memory.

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

Thirty-two chapters connect the energy in food with the work of lifting a
crate, heat exchange and metabolic power. The five parts introduce mechanics,
cellular energy, measurement, activity and the interpretation of energy
balances. Each chapter provides a worked example, a self-check with its
solution, related knowledge and sources.

The course has 19 adjustable experiments, a selectable tissue atlas and
12 fixed illustrations. The original chapters retain their fragment links.

- Start with [lifting](03_energy.html#lift), convert [units](03_energy.html#units),
  relate [energy to power](03_energy.html#power)
  and compare two estimates of the [area under a power curve](03_energy.html#integral).
  Define the [system boundary](03_energy.html#boundary) before you add up transfers.
- Compare [calorimeter readings](03_energy.html#calorimeter) with
  [metabolisable energy](03_energy.html#usable) and the separate metabolic
  cost of [processing a meal](03_energy.html#food).
- Derive oxygen uptake from [gas flows](03_energy.html#breathing). Follow
  the [abbreviated Weir equation](03_energy.html#weir) and vary the assumed
  respiratory quotient in a [multi-day estimate](03_energy.html#field).
- Separate [crank work](03_energy.html#cycling), [heat storage](03_energy.html#heat)
  and [evaporative cooling](03_energy.html#evaporation).
- The fictional [Schofield example](03_energy.html#rest) supplies the basal
  rate for the [48 half-hour periods](03_energy.html#schedule). Replacing a
  period preserves the length of the day. The [week](03_energy.html#balance)
  repeats this day seven times and accumulates the unrounded differences.
  Other instruments are independent. Compare [error bounds](03_energy.html#uncertainty)
  with standard uncertainties and [check the assumptions](03_energy.html#reference)
  behind two apparently similar estimates.

The [final tests](03_energy.html#assessment) offer ten tasks at each of
three levels. Automatic scores and self-marked criteria are shown separately.
The chapters, worked examples, formula collection and solutions are readable
without JavaScript. Adjustments stay in memory. All models are educational
examples and provide no individual intake targets or weight predictions.

## Lab 04 · Carbohydrates

Thirty-two chapters start with [sugars, starch and cellulose](04_carbohydrates.html#basics).
The five parts cover molecular building blocks, the bonds between them,
digestion and absorption, metabolism, and the interpretation of food and
study data. Each chapter includes a worked example, a self-check with an
answer, related knowledge and sources. All ten original chapter links still work.

Fourteen experiments share the page with seven sets of illustrations and
eleven fixed diagrams. A few useful paths through them are listed below.

- Locate sugar, starch and cellulose in a [plant cell](04_carbohydrates.html#stores).
  Follow the bonds through [hydrolysis](04_carbohydrates.html#hydrolysis),
  including the water used for each cut. [Branching](04_carbohydrates.html#branching)
  rearranges the same 24 glucose units while keeping 23 bonds.
- Compare [enzyme specificity](04_carbohydrates.html#pairs) with
  [reaction speed](04_carbohydrates.html#kinetics). Count sodium ions and
  pump cycles during [intestinal transport](04_carbohydrates.html#gradient).
- Balance the inflow and outflow of a [model glucose pool](04_carbohydrates.html#glucose).
  Trace the assumptions behind the [ATP yield](04_carbohydrates.html#respiration)
  for complete oxidation of one glucose molecule.
- Compare edible [portions](04_carbohydrates.html#portions) of apple and boiled
  potato using Matvaretabellen data. The matching control rounds to the nearest
  gram of potato. The separate [label example](04_carbohydrates.html#labels)
  applies EU energy factors to a fictional product containing sorbitol.
- Measure the positive [incremental area](04_carbohydrates.html#curve), average
  individual [ratios](04_carbohydrates.html#index) and vary the carbohydrate
  content of a [serving](04_carbohydrates.html#load). The final
  [paired comparison](04_carbohydrates.html#evidence) separates fictional
  observations from a published study. These models cannot predict an
  individual glucose response.

The [final tests](04_carbohydrates.html#assessment) have ten tasks each at
three levels. Choice and numerical responses are scored locally. Written
answers use worked solutions and a criterion-by-criterion self-assessment.
The reading path, starting values and solutions are available without JavaScript.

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

## Lab 07 · Vitamins

What does a pepper have to do with the stability of collagen? The 36 chapters
follow a vitamin from the food that contains it to the reactions it supports.
The [directory in chapter 02](07_vitamins.html#families) links all 13 vitamin
families to their individual chapters.

| Chapters | Question to investigate |
| --- | --- |
| [01–07](07_vitamins.html#vitamin) | What makes a substance a vitamin, and how can a small amount support many reactions? |
| [08–14](07_vitamins.html#release) | How much reaches a cell, and what can a blood concentration tell us about the amount stored? |
| [15–22](07_vitamins.html#thiamin) | Which atoms or electrons change hands in reactions that depend on the eight B vitamins? |
| [23–28](07_vitamins.html#ascorbate) | What do C, A, D, E and K do in tissues, and how do several of them contribute to bone? |
| [29–36](07_vitamins.html#reserves) | What can we infer from storage, food composition, labels, blood tests and trial results? |

Compare [B₁](07_vitamins.html#thiamin) and [B₇](07_vitamins.html#biotin) by
following the same three carbons of pyruvate into different products. Then
compare B₁₂ and K to see why solubility alone cannot predict how long a reserve
will last. Each lesson includes a worked example, an independent question,
related knowledge and sources.

The 25 adjustable models use explicit assumptions and give no individual
dosing advice. Five sets of alternate views and five fixed illustrations
support close reading. The last [pair of views](07_vitamins.html#evidence)
separates the observed fracture proportions in VITAL from the published
time-to-event estimate and its confidence interval.

The [three final tests](07_vitamins.html#assessment) each contain ten tasks.
Readers can check calculations and choices locally, assess their own written
reasoning against individual criteria and return to the relevant chapters.
The independent trial exercise uses fictional data. No answers or marks are stored.

## Lab 08 · Minerals and trace elements

A glass of mineral water and a bowl of lentils introduce the distinction
between a food, a chemical element and the form in which that element occurs.
The [directory](08_minerals.html#elements) links 17 symbols to the relevant
lessons. It separates the special cases of fluoride, chromium and cobalt
from the two groups of minerals in the course.

| Chapters | Question to investigate |
| --- | --- |
| [01–08](08_minerals.html#mineral) | What changes when an atom becomes an ion? How do we count particles, charges and occupied sites? |
| [09–16](08_minerals.html#release) | How does iron move from a lentil into haemoglobin? What determines how much oxygen a muscle receives? |
| [17–24](08_minerals.html#calcium) | How can calcium contribute to a stable bone crystal and a brief signal in a muscle cell? |
| [25–32](08_minerals.html#zinc) | What happens when an enzyme binds a metal or removes iodine from a particular site? What would establish an essential role? |
| [33–40](08_minerals.html#electrolytes) | How do food labels, tracers, population measurements and trials answer different questions? |

The 30 adjustable models include a [binding curve](08_minerals.html#binding),
[oxygen release](08_minerals.html#affinity), [crystal composition](08_minerals.html#apatite)
and [dual-tracer recovery](08_minerals.html#isotope). Six sets of alternate
views and three fixed diagrams complement the experiments. The examples
distinguish an internal transfer from a net gain, a measured concentration
from a total amount and a model parameter from an observed value.

Compare [equal calcium loads](08_minerals.html#availability) in a crossover
study, then interpret event rates and the uncertainty of a rate ratio from
a [cluster-randomised trial](08_minerals.html#evidence). The three
[final tests](08_minerals.html#assessment) use fresh problems, ten per
level. The page marks numerical and choice answers. Readers score their
own explanations against explicit criteria and can revisit each topic.
The exercises provide no personal intake targets or diagnoses.

## Lab 09 · Fibre and the gut microbiome

An apple contains glucose dissolved in its juice and glucose units linked in
cellulose. The course follows both through digestion. In the last chapter
you account for the carbon in the cell wall and decide what would distinguish
two explanations for the same measurement.

| Chapters | Question |
| --- | --- |
| [01–08](09_fibre.html#fibre) | How can the same building block give rise to chains that human enzymes treat differently? |
| [09–16](09_fibre.html#starch) | How do processing, water retention, flow and transit affect what reaches the colon? |
| [17–24](09_fibre.html#habitat) | How do microbes share products? How do sampling and relative abundance shape the community we see? |
| [25–32](09_fibre.html#fermentation) | How does carbon move into acids, gases and cells? Which fraction reaches the systemic circulation? |
| [33–40](09_fibre.html#sample) | Which conclusions do stool measurements, food labels and human trials support? |

Each chapter includes a worked example, a self-check, related knowledge
and sources. The [directory](09_fibre.html#definition), 28 adjustable
models, seven sets of alternate views and four fixed diagrams support the
reading path. Start with [solubility and fermentation](09_fibre.html#solution).
The same two totals can produce different overlaps. Revisit this problem
of incomplete information in the [carbon balance](09_fibre.html#apple).

The [tracer study](09_fibre.html#circulation), [oat trial](09_fibre.html#oats)
and [diet intervention](09_fibre.html#intervention) use published findings.
The classroom examples and test datasets are illustrative. The three
[final tests](09_fibre.html#assessment) have ten tasks each. The browser
marks numerical and choice responses. Readers assess their reasoning
against explicit criteria and worked solutions.

## Lab 10 · Water and electrolytes

After a hot walk you drink a glass of water. What did you lose in sweat,
and what did the water replace? Start with a drying drop on the skin.
By the [last chapter](10_water.html#walk) you can calculate how the same
body weight can hide a change in the distribution of water between cells
and their surroundings.

| Chapters | Question |
| --- | --- |
| [01–08](10_water.html#water) | What dissolves in water? How do we count particles and predict which way water moves? |
| [09–16](10_water.html#tonicity) | What determines cell volume? How do ions and water cross membranes and enter the circulation? |
| [17–24](10_water.html#nephron) | How can the kidneys filter so much plasma water yet release so little urine? |
| [25–32](10_water.html#thirst) | How do thirst, hormones and sweating change the balance of water and sodium? |
| [33–40](10_water.html#day) | What can we infer from tracers, urine samples, a scale, a food label or a clinical trial? |

Each chapter includes a worked example, a self-check, related knowledge
and sources. The course has 31 adjustable models, seven sets of alternate
views and two fixed illustrations. Start with [osmosis](10_water.html#osmosis)
and change the number of particles trapped on each side. Then let one
solute cross a [cell membrane](10_water.html#tonicity). Compare the results
before tracing the separate paths of blood and filtrate through a
[nephron](10_water.html#nephron).

The [reference values](10_water.html#reference) and [trial results](10_water.html#trial)
have their own populations and endpoints. The examples illustrate mechanisms
and do not set personal intake targets. The three [final tests](10_water.html#assessment)
have ten tasks each. The browser marks choices and calculations. Readers
score their explanations against criteria and worked answers.

## Lab 11 · Nutrient requirements

A glass of a fictional drink supplies 100% of the EU nutrient reference
value for vitamin C. Does that cover the needs of everyone who drinks it?
By the [last chapter](11_requirements.html#verdict) readers can reconstruct
the percentage, choose a reference for a particular question and explain
which information the label leaves out.

| Chapters | Question |
| --- | --- |
| [01–08](11_requirements.html#need) | How do intake, absorption, losses, stores and nutritional status differ? |
| [09–16](11_requirements.html#balance) | How do balance studies and the distribution of requirements inform a reference intake? |
| [17–24](11_requirements.html#adequate) | Which reference applies to this life stage, nutrient, food source and purpose? |
| [25–32](11_requirements.html#usual) | What does a short food record tell us about a person's usual intake? |
| [33–40](11_requirements.html#population) | When can we estimate the prevalence of inadequate intake from a survey? |

Each chapter includes a worked example, a self-check, related knowledge and
sources. The 31 adjustable models, eight groups of alternate views and one
fixed illustration distinguish published values from fictional examples.
The fictional nutrient X lets readers vary a single assumption at a time.
The course makes no personal intake recommendations.

Start with [four individual requirements](11_requirements.html#average).
Then [change the spread](11_requirements.html#coverage) of a normal
distribution and compare the areas at 1.96 and 2 standard deviations.
Later, [pair the same requirements and intakes](11_requirements.html#correlation)
in two different ways. Which conclusions survive the change? Apply that
distinction to [US survey estimates](11_requirements.html#study) and
[population planning](11_requirements.html#planning).

Each of the three [final tests](11_requirements.html#assessment) has ten
tasks. The browser marks choices and numerical answers. Readers use the
worked solutions and scoring criteria to assess their explanations.

## Lab 12 · Food explorer

Which cooked legumes contain the most protein? [Start with cooked legumes](12_foods.html#scope=cooked)
and switch between 100 g and 100 kcal. Open a row to inspect the food,
then expand its protein value to see the BLS amount per 100 g, the origin
and any reported reference. Use **+** on two or three foods to compare
them. [Try 200 g of cooked lentils against 160 g of cooked chickpeas](12_foods.html#scope=cooked&basis=portion&compare=H730132,G770432&g=H730132:200,G770432:160)
and select **Compare**. Both the ranking and the comparison use the same
weights. The selected nutrient links back to a related course chapter.

- The 87 everyday foods are an editorial starting point. Search the German
  or English names, a BLS code or a regional term such as *Erdäpfel*.
  Search shows everyday matches first and offers the complete result set.
  If there are no everyday matches, it widens the search automatically.
  Explicit food groups restrict the search. Groups, aliases and the cooked
  legume selection are local editorial aids derived from codes and names.
- The [model](explorer-model.js) ranks numeric values before display rounding.
  Ties share a position. Missing values, traces and results below detection
  or quantification limits remain distinguishable and unranked. Zero is
  numeric. The 100 kcal calculation excludes zero-energy foods. The short
  bars in the list use the largest value in the filtered set. Profile bars
  show mass fractions. A nutrient concentration alone cannot establish
  absorption or overall dietary quality.
- The BLS reports values per 100 g of edible food. A serving starts at 100 g
  until edited. The serving calculation multiplies by grams divided by 100.
  For an equal energy comparison the factor is 100 divided by the recorded
  kcal per 100 g. Check whether each entry describes a raw, cooked or
  drained food. BLS entries describe generic foods and recipes.
- The [browser code](explorer.js) keeps filters, selection and serving weights
  in the URL fragment so a link reopens the same choices in either language.
  Anyone with that link can read the choices. Reset clears them. There are
  no remote API calls. Only Labs 12 and 13 load the data scripts. Search requires
  JavaScript and a browser supporting `DecompressionStream('gzip')`.
  The worked example and data attribution remain readable without scripts.

### Data and reproduction

Max Rubner-Institut (2025): [Bundeslebensmittelschlüssel (BLS), Version 4.0
— Deutsche Nährstoffdatenbank](https://doi.org/10.25826/Data20251217-134202-0).
Karlsruhe. DOI: 10.25826/Data20251217-134202-0.
The [data](data/bls/) retain the [CC BY 4.0 licence](https://creativecommons.org/licenses/by/4.0/).
The [official download](https://blsdb.de/download) includes the data, component
definitions and documentation. This import used the two XLSX files from a
[public mirror of the release](https://github.com/rfivesix/train-libre-bls-catalog/tree/ac5334cea6968460805fc40440699f0ea89eacd8/sources/bls/4.0).
The [importer](tools/import-bls.py) pins both SHA-256 digests and checks
the header triplets, units, row count and non-numeric flags before writing.

The derived scripts contain gzip-compressed JSON in base64 for local use.
The catalogue stores component definitions and a dictionary of provenance
pairs. The seven food blocks store code, both names, note, values and
source indices. Their positions match the same 138 components for each
of 7,140 foods. The importer keeps the reported values, symbols, origins
and references. It trims component names, groups components by their
first BLS group, and omits the separate component formula descriptions.
All serving calculations and editorial overlays run separately in the browser.

To rebuild, place `BLS_4_0_Daten_2025_DE.xlsx` and
`BLS_4_0_Components_DE_EN.xlsx` outside the site. The checked-in scripts
were generated with Python 3.12, openpyxl 3.1.5 and zlib 1.4.
Use the same compression library for byte-for-byte checks.

```sh
python3 tools/import-bls.py /path/to/bls-4.0
python3 tools/import-bls.py /path/to/bls-4.0 --check
node --test tests/explorer.test.mjs
```

## Lab 13 · Food planning

[Food planning](13_planning.html) starts with a meal planner. You can also
[fill a basket manually](13_planning.html#basket) for 1–365 days. Both paths use
the [BLS 4.0 data and licence](#lab-12--food-explorer) from Lab 12 and the
population references discussed in [Lab 11](11_requirements.html).

### Planning meals

Choose a custom menu or one of four **Everyday Cooking** templates.
For a custom menu, choose the pattern, goal, duration, household size, budget
and cooking effort. Preview the first day and create the plan. Days are numbered so that a plan
can start on any date. Each day has breakfast, lunch, dinner and a snack.
Open a dish for its recipe, preparation time, quantities and nutrient estimate.
Change the grams per person, swap the recipe, remove the meal or fill an empty slot.

- Everyday Cooking previews three lunches. Pasta pairs fresh spaghetti and
  fusilli with a shared sauce. Potatoes & Fish cooks the potatoes ahead and
  serves trout on day 1. Stew makes three portions of potato and white bean
  goulash. Casserole adds turkey separately on day 1. The templates share
  breakfast, supper and snack recipes. Portions scale together using the
  three-day energy average. You can edit each serving after generation.
- The [scheduler](meal-schedule.js) selects from 95 bilingual recipes.
  Mixed menus include meat and fish. Less meat schedules one meal with meat
  and one with fish. Vegetarian menus exclude both. Vegan menus use plant
  recipes only. Check actual products for ingredients and allergens.
- Budget and effort rank recipes by editorial cost tiers and preparation time.
  Prices and product availability vary. The planner favours ingredients from
  the preceding day. Economical or minimal-cooking menus pair a cooked dinner
  with lunch on the following day. The dinner shows the combined quantities.
  Editing either portion independently can split the pair.
- Consecutive meals in the same slot can share a cooked component for up
  to three days. The recipe shows how much to cook on the first day and
  what to prepare fresh on later days. Changing a shared amount splits
  the batch. Changing a fresh ingredient keeps the batch together.
  Follow the [BfR guidance on preparation and storage](https://www.bfr.bund.de/presseinformation/vorkochen-fuer-mehrere-tage/).
- The three goals use 100%, 90% or 110% of the profile energy for example
  portions. Automatic sizing is limited to 65–165% of the base recipe,
  rounded to whole grams and whole eggs. These are illustrative settings.
  The balance still compares intake with the original profile. Changing a
  profile updates the comparison. Regenerate to resize the recipes.
- For one to three equal portions, each person's balance stays the same.
  Changing only the household size preserves the edited menu and notes.
  Replacing the whole plan requires confirmation if there are existing items.

The [basket calculation](meal-plan.js) sums each ingredient by BLS code.
The menu shows only its scheduled meals. The basket and nutrient balance also
include manual additions. An edit preserves extra amounts and clears a shopping
check mark when the required quantity changes.
Spaghetti and fusilli use the same BLS code for dry pasta. The shopping
list shows each shape and rounds packs separately. The nutrient balance
uses the summed edible grams.

### The basket and shopping list

1. Choose a reference profile. The automatic energy estimate is
   the EFSA group mean for age, sex and activity. A manual kcal value overrides it.
   Weight sets the protein reference. Estimated phytate intake selects a zinc
   scenario. These comparisons cover healthy adults aged 18–79 outside pregnancy
   and lactation.
2. Search by food name or BLS code. Enter edible grams per person for the **whole period**
   in the preparation state shown. Two entries for the same code add together.
   The manual basket keeps its quantities when the duration changes.
   Recipe amounts are the minimum for each ingredient in a generated basket.
3. Switch between totals and daily averages. For example, 200 g of cooked
   lentils (`H730132`) supply 2 × 9.083 g of protein. In a seven-day basket,
   that contributes about 2.60 g to the daily average.
4. Open a nutrient to inspect each food's contribution. For a calculable gap,
   compare additions by density, extra energy or contribution to other open
   targets. The default pool is the explorer's 87 everyday foods. The basket
   filter uses the current items, and the plant filter uses a curated subset
   of everyday foods. The full-gap calculation rounds up to whole grams for
   the period. Review the amount and its effect before adding it. A calculated
   quantity is not a serving recommendation.
5. The printable list compares the household's requirement with an illustrative
   purchase. [Pack sizes](data/meals/packs.json) use a unit, units per pack
   and edible grams per unit. For example, 420 g of oats gives one 500 g pack.
   Loose foods stay in grams, eggs use 55 g without the shell and canned foods
   use drained weights. Approximate volume conversions use the
   [FAO/INFOODS density database](https://www.fao.org/4/ap815e/ap815e.pdf)
   and [sample plant drinks](https://vegconomist.com/wp-content/uploads/sites/3/Anton-Paar_E-book_Future-of-Plant-based-Food-Analysis_January-2024.pdf).
   Only the planned quantities affect the balance.

### Reading a balance

The [calculation model](planning-model.js) uses the [EFSA summary tables](https://www.efsa.europa.eu/sites/default/files/assets/DRV_Summary_tables_jan_17.pdf),
[chloride opinion](https://pmc.ncbi.nlm.nih.gov/articles/PMC7009052/),
[upper and safe intake levels](https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf)
and [WHO guidance](https://www.who.int/news-room/fact-sheets/detail/healthy-diet).
It compares planned amounts with a daily reference multiplied by the number
of days. It converts energy shares using planned kcal and the energy factors
for carbohydrate and fat. Percentages use the lower end of a range or the
ceiling for a limit. Limits do not count as targets to fill. Total sugars
cannot establish free sugars. Salt and sodium are related measurements.

A trace, a measurement threshold or an absent value leaves the exact sum
unknown. The known subtotal may already exceed a limit. Selenium and choline
have references only. The comparison cannot diagnose a deficiency or verify
adequacy, account for supplements or detect individual high-intake days.

### Portable plans

The [browser interface](planning.js) holds the plan in memory. Export before
closing the tab, reloading or switching languages. The unencrypted JSON file
contains the name, duration, profile, options, shopping notes, check marks,
BLS codes and grams. It also identifies the file format, BLS release and
reference model. The daily reference snapshot is for human inspection.
Import checks the versions, valid settings, unique food codes, quantities
and size (2 MiB maximum) before replacing anything. Both language editions
recalculate all values from the local data and profile. An invalid file
leaves the current plan intact. Share a file only if you intend to share its
profile and notes too.

Manual baskets keep the original version 1 format. Version 2 includes the
presets, energy basis at generation, household size and edited servings.
Everyday Cooking menus add an optional `menu.preset` ID. Preparation groups
are derived from the current servings on each load and edit.
Each slot stores the recipe ID and per-person ingredient amounts, or null for
an empty slot. The difference between basket totals and recipe requirements
represents manual additions. Both editions resolve the same IDs locally.

Run `node --test tests/planning.test.mjs tests/meal-*.test.mjs` to check the
models, preset combinations and file formats against the actual BLS data.

## Lab 14 · Lab handbook

Search from the overview or [open the handbook](14_handbook.html). One index
covers the glossary, worked formulas, quantities and units, and reference tables.
Filter by directory or initial letter. The search recognises aliases and
subscripts such as B₉. Use the arrow keys to browse results and Enter to open
an entry. The address fragment holds the search or the selected entry.

Try [folic acid](14_handbook.html#term-folic-acid) or
[Folsäure](14_handbuch.html#term-folic-acid). Follow the chapter questions
into Lab 07, compare the separate food rankings in Lab 12 or open the
folate-equivalent balance in Lab 13. Opening the planner starts a new page.
It cannot read a plan from another tab.

Each formula includes a derivation, a worked example and a calculator.
The tables identify the population, units, scope and sources of the figures.
The handbook, examples and chapter links work offline. With JavaScript disabled,
use the browser’s Find command to search the complete page. Calculators,
interactive filters and the two planning tools require JavaScript.

## Lab 15 · Food quartets

Pick [vegetables](15_quartet.html) or [fruit](15_fruit_quartet.html) to play
against the computer, browse the collection or print the cards. Each deck has 32 cards
in eight groups. The letters identify sets within the selected deck.
The card details give the botanical family separately, link to the original
illustration and link to the raw food record in Lab 12 when available.

- **Top trumps** deals 16 cards apiece. The higher displayed value wins both
  cards and the next choice. A tie splits the points and keeps the chooser.
  Only rows with a number on both cards are available to either player.
  The computer ranks its own card against the public deck and chooses
  among its best available rows.
- **Classic quartet** deals seven cards apiece. Ask for a missing member of
  a group you hold. A hit grants another request. A miss draws one card and
  passes play. The game sets completed quartets aside and refills empty hands
  while the draw pile lasts. The computer remembers public transfers.
- **Collection** shows all eight groups. Filter by group and use the arrow
  keys or the buttons in a card profile to browse.

The [vegetable](data/quartet/vegetables.json) and [fruit](data/quartet/fruit.json)
lists record the card ID, raw BLS code,
scientific name, family and names in German and English. The [renderer](tools/quartet.mjs)
extracts eight values per 100 g from the [BLS 4.0 data](#data-and-reproduction)
and rounds them to at most two decimal places. Both editions use those same
numbers for display and scoring. No database or image fetch from an external
service is required during play. JavaScript is required.

Fruit uses sugars and vitamin E in place of protein and iron. Of its 256
entries, seven have no reported value (`-`) and one is below the limit of
detection (`<LOD`). The cards preserve both distinctions. The rankings count
only quantified entries for each nutrient. The two players always have at
least five comparable rows. Run `node --test tests/quartet.test.mjs` to check
all 992 ordered matchups in each of the fruit and herb decks and every BLS
record across the three decks against Lab 12.

### Print at home

| Deck | Deutsch | English |
| --- | --- | --- |
| Vegetables | [Gemüsequartett](assets/quartet/Gemuesequartett.pdf) | [Vegetable quartet](assets/quartet/VegetableQuartet.pdf) |
| Fruit | [Obstquartett](assets/quartet/Obstquartett.pdf) | [Fruit quartet](assets/quartet/FruitQuartet.pdf) |

Print each deck single-sided on two portrait A4 sheets at 100% (actual size).
Each row forms a quartet. Cut along the marked grid to get 16 cards per
sheet, each 46 × 69 mm. The illustrations link to their original sources.

After updating the cards run `node tools/render-overview.mjs`, then
`python3 tools/print-quartets.py`. The latter reads the generated pages
and uses Python 3, ReportLab, ImageMagick and the Liberation TrueType fonts
(`--font-dir` selects their directory). The optional `--check` flag compares
the PDFs byte for byte with a rebuild using the same dependency versions.
The website serves the checked-in files directly, including offline.

### Herbs (unlisted)

The herb pages and their data remain available for development. The public
overview and deck menus omit this edition.

The [herb list](data/quartet/herbs.json) uses the same columns. Eight cards
use raw BLS records. A null code means that there is no corresponding
record in the explorer. The [supplementary table](data/quartet/herb-nutrients.json)
adds figures for eleven more herbs. Each entry contains an array of values,
the source name and the record link. The columns per 100 g of fresh herb are
water (g), energy (kcal), fibre (g), vitamin C (mg), vitamin K (µg), food
folate (µg), calcium (mg) and iron (mg). A dash is unscored. Dried herbs,
infusions and figures for different varieties are excluded.

- Seven entries come from [USDA FoodData Central, SR Legacy, April 2018](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip).
  They use nutrient IDs 1051, 1008, 1079, 1162, 1187, 1087 and 1089.
  The vitamin K column stays blank where the source only lists K1.
- Chervil and tarragon use [Anses Ciqual 2025](https://doi.org/10.57745/RDMHWY)
  (Licence Ouverte), as published by ReviseDiet. The profile shows
  tarragon’s single reported value, fibre, even though it cannot offer a
  choice of nutrients in play.
- Ground elder uses table 1 of Sarah Schocke’s [Wildkräuter](https://ernaehrungs-umschau.de/wp-content/uploads/2026/free_pdfs/EU05_2013_S19_S22.qxd.pdf#page=3)
  (Ernährungs Umschau, May 2013). Iron was converted from µg to mg.
- Shiso uses raw leaves from [MEXT, Standard Tables of Food Composition in Japan](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06095_7),
  2023 supplement, item 06095.

Both players compare nutrients when at least two are shared. Otherwise they
choose among height, spread and the number of cards in the same botanical
family, including the card itself. This keeps all 32 herbs playable, including
the 13 without matching nutrient data. The [size table](data/quartet/herb-growth.json)
gives the upper ends of the published height and spread ranges in whole
centimetres, followed by the source name and link. Imperial measurements
use 2.54 cm per inch, rounded after conversion. The figures describe the
plants in each reference and can vary by location and cultivar.

### Illustration sources

The [herb illustration index](data/quartet/herb-artwork.json) records the
originals of all [32 local WebP plates](assets/quartet/herbs/). C1 (Wellcome
Library, London) and H3 (Leiden University Library) are used under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The cards display
details with brightness adjustments. The other plates are public domain.
Mary Vaux Walcott’s cover uses the [synonym Allium sibiricum](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A528865-1).
The Thai basil profile identifies the historic plate as a different variety
of the same species.

The [vegetable illustration index](data/quartet/artwork.json) records the work,
credit and source URL for each image. Most vegetable plates come from
Vilmorin-Andrieux’s *Les plantes potagères* (1883 and 1904). D1 comes from
Wellcome Collection, E4 from Thomé’s flora. B4, C4, D3 and D4 are details
from historical seed catalogues. Page references count from the first PDF
page. The [1928 catalogue record](https://www.biodiversitylibrary.org/item/237246)
also documents the holding institution’s rights assessment. These historical
images retain their own source notices. The plates illustrate the vegetables,
while the nutrient data describe generic foods, independent of the cultivars shown.

The [fruit illustration index](data/quartet/fruit-artwork.json) documents the
32 [local fruit plates](assets/quartet/fruit/). Its `view` entries record
the visible left, top, width and height followed by the full image dimensions,
all in pixels. The cards use resized WebP reproductions and show details
of the historical plates. Some drawings depict flowers or foliage, including
the kiwifruit plate from *Curtis’s Botanical Magazine* (1914).

Wellcome Library, London, supplied A2, C1, F1, G3 and H3 under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The card profiles
link to each original file and credit the work. The reproductions use
different framing and some have display brightness or contrast adjustments.
Other fruit plates include the USDA Pomological Watercolor Collection,
Rare and Special Collections, National Agricultural Library, Beltsville, MD,
and public domain works by Thomé, Lindman and other botanical illustrators.

## Lab 16 · Herbal teas

[Herbal teas](16_herbal_teas.html) covers ten plants and ten selected compounds.
The [plant index](16_herbal_teas.html#plants) filters by organ system,
preparation and evidence. All active filters apply to the same finding.
The [anatomical index](16_herbal_teas.html#systems) groups findings by the
function studied. A compound's presence in a plant does not establish a
clinical effect of the infusion.

The [preparation experiment](16_herbal_teas.html#preparation) divides plant
mass by initial water volume. The measured series for six plants retain their
published protocols and units regardless of the input settings.
The [comparison](16_herbal_teas.html#compare) accepts two or three plants.
The [sources](16_herbal_teas.html#sources) link back to the records that cite them.

Edit the bilingual records and reference tables in [data/tea](data/tea).
[tools/tea.mjs](tools/tea.mjs) joins them with the herb catalogue, embeds the
shared anatomical shapes from Lab 01 and includes only the selected language
in each page. Eight historical plates reuse the herb deck's public domain
illustrations. [taxonomy.json](data/tea/taxonomy.json) credits the additional
public domain sage and fennel plates from Köhler’s *Medizinal-Pflanzen*.
The local structure diagrams were drawn with RDKit from the PubChem structures
linked in each entry.

## How we build a learning lab

Two foods each provide 8 g of protein. Do they contain the same proteins?

A reader can answer that question by the end of [the first chapter](06_proteins.html#protein).
A food label gives the total mass of a family of molecules. It leaves out which
amino acids are present and how they are arranged. A few chapters later, the
reader can build two different chains with the same mass and explain exactly
why weighing them cannot settle the question.

That progression is the design goal. **Start where a reader with no background
in the subject can enter. Finish where they can reason independently about
an unfamiliar problem at undergraduate level.** For a given topic, that means
being able to explain a mechanism in ordinary language, work through its
mathematics, predict an outcome and defend a conclusion against alternatives.
Lab 06 is the worked example for future labs. The earlier labs vary in scope.

### Plan backwards from what the reader should be able to do

Before choosing a striking illustration, write down a problem the reader should
eventually be able to solve. For example, a measurement shows less of a
particular protein inside a cell. Has the cell broken it down? What else could
explain the result? What would you measure next?

Work backwards through the reasoning. The reader needs to distinguish an
amount from a rate, understand how a cell makes and exports proteins, and
know how to follow a group of molecules over time. Each of those ideas has
prerequisites of its own. Write them down until the starting point is familiar.
Then teach the ideas in the opposite order.

Here is how the 32 chapters of Lab 06 fit together.

| Chapters | Question | What the reader can do afterwards |
| --- | --- | --- |
| [01–06](06_proteins.html#protein) | What is a protein made of? | Read a structural formula, identify a side chain, count bonds and calculate the molar mass of a short chain. |
| [07–12](06_proteins.html#backbone) | How can a chain acquire a shape? | Explain which bonds can turn, reason about folding stability and distinguish unfolding from breaking the chain. |
| [13–18](06_proteins.html#binding) | How does shape affect function? | Predict binding and reaction rates, compare inhibition models and explain how a change at one position can affect a whole cell. |
| [19–24](06_proteins.html#information) | Who specifies the sequence, and where does the protein go? | Read a short genetic message, follow a protein through the cell and interpret a time series. |
| [25–32](06_proteins.html#digestion) | What becomes of dietary protein? | Follow the building blocks into the body, compare protein sources and judge what a nutrition study supports. |

The chapter count follows the explanation. If a reader has to accept three
unfamiliar ideas to understand one sentence, make room to teach those ideas.
If two chapters answer the same question with the same reasoning, combine
them. A useful way to check the order is to ask what becomes possible in the
next chapter because of what the reader has just learned.

### Build a chapter around one step in the reasoning

1. **Start with a question the reader can understand.** A lentil and a tendon
   give us a reason to ask what a protein is. Answer that first question early.
   The rest of the chapter can then explain how the answer works.
2. **Introduce the objects and the notation.** Explain what an atom is, what
   a line between two atoms represents and which part of an amino acid can
   vary. When a familiar symbol takes on a new meaning, say so at the point of
   use. The letter G in a peptide sequence stands for glycine. In a genetic
   message it stands for guanine.
3. **Explain the mechanism.** Follow what changes, what stays the same and
   why. In [heat and hydrolysis](06_proteins.html#heat), trace the connections
   between the same coloured units through all three drawings. A reader can
   see where the chain changes shape and where a bond actually breaks.
4. **Work through a complete example.** State the assumptions, show the
   intermediate steps and keep the units visible. Give the reader a way to
   check the result, such as reversing a calculation or testing a limiting case.
5. **Change one condition.** Ask for a prediction or explanation before
   revealing the reasoning. A wrong prediction should help the reader locate
   the particular step they need to revisit.

A familiar phenomenon can open a chapter or help the reader test an idea.
For example, the observation that an egg sets when heated becomes useful once
the reader can explain which molecular connections survive the change.

### Make the mathematics earn its place

Consider the [peptide builder](06_proteins.html#sequence). Glycine (G),
alanine (A) and serine (S) have rounded molar masses of 75, 89 and 105 g/mol
in the example. Together the free amino acids account for 269 g/mol.

To join three units in an open chain takes two links. Compared with the free
amino acids, the linked product contains fewer atoms by the equivalent of one
water molecule per link. Water contributes about 18 g/mol. The chain GAS
therefore has a molar mass of 269 − 2 × 18 = **233 g/mol**. Adding the two
water equivalents back recovers 269 g/mol. This calculation accounts for the
atoms. The cell's mechanism for assembling the chain is a separate question.

Now reverse GAS to SAG. What molar mass do you predict? The order changes, while
the inventory of atoms stays the same. This gives a concrete reason why a
mass measurement alone cannot recover the sequence. A reader who can explain
that result can also derive the general rule for an open chain of *n* units
with unmodified ends. Each unit after the first adds one link, giving *n* − 1
links in total.

At greater depth, the same care applies to equations. In
[enzyme kinetics](06_proteins.html#kinetics), first identify the processes
that create and remove the enzyme–substrate complex. Explain when their rates
approximately balance. Only then derive the rate equation and ask what the
curve predicts at very low and very high substrate concentrations. The
assumptions tell the reader when the equation is useful.

### Give each visual a job

A diagram should make a specific relationship easy to inspect. Label the
parts used in the explanation, account for colours and symbols, and say
which dimensions or shapes are schematic. Keep the same visual identity for
the same object across successive views. A reader should be able to point to
the feature that supports the explanation.

Use **view** or **compare** when a control changes the illustration. Reserve
**try it** for a model in which the reader can vary an input, predict a result
and inspect what happened. In [protein quality](06_proteins.html#quality),
the reader varies the share of protein from each source. The two curves show
why the limiting amino acid group can change. Explain why the control refers
to grams of protein, how the two ratios are calculated and which other amino
acids would be needed to assess a real food fully.

### Separate background knowledge from evidence

Each chapter ends with two expandable lists, side by side where space permits.

- **Related knowledge (Querwissen)** names a topic from another discipline
  and explains what it helps the reader do here. “Exponential functions” gives
  the reader a search term. Connecting it to the fraction of labelled protein
  remaining after equal time intervals gives them a reason to look it up.
- **Sources and further reading** gives the reader a way to check a claim,
  inspect the
  original measurements or pursue a more detailed treatment. Distinguish
  published measurements from invented teaching values in the explanation
  itself.

Keep the reasoning needed for the current chapter on the page. For example,
the [half-life chapter](06_proteins.html#tracing) shows how a logarithm lets
us solve for time. Its background list can point to the wider mathematics of
exponential functions. A reader should know exactly what to look up if that
step is still unfamiliar.

### Test understanding at three levels

Short chapter questions give immediate feedback. The [final tests](06_proteins.html#assessment)
occupy a separate section after the full course. Their difficulty increases
through the kind of reasoning required.

| Level | What a good answer demonstrates |
| --- | --- |
| Grade 5 | Explain a familiar example in your own words, distinguish two everyday observations or count the links in a simple chain. |
| Matura / Abitur | Connect several concepts, interpret a representation or carry out a calculation with a new sequence and the correct units. |
| Bachelor’s level | Choose and justify a model, analyse unfamiliar data, consider alternative explanations and propose a measurement that could distinguish them. |

Return to the problem of protein loss inside a cell. The reader now has time
series for intact labelled protein inside cells and in the surrounding fluid.
The task asks for two estimates of half-life, an explanation of their
difference and a control for a possible measurement error. A correct number
earns only part of the credit. The reader must also explain what was measured
and which conclusions depend on the model.

Write the marking criteria alongside the task. Give separate credit for the
calculation, the interpretation and the proposed check where appropriate.
The browser can mark numerical answers and choices. For written reasoning,
provide a worked solution, explicit criteria and a link back to the relevant
chapter. Show the two contributions to the score separately. These are
self-assessments of the material covered. They do not certify a degree.

### Review the whole path

When several authors divide the work, agree on the chapter order, shared
examples, symbols and final tasks before writing individual sections. Read
across the joins afterwards. Check where each term first appears and whether
a later task quietly assumes a step that nobody explained.

In both languages, check that the text, diagram, initial values and interactive
results agree. Lab 06 uses the same [calculation code](protein-model.js) for
static examples and live controls. Verify the numbers independently as well.
Then read the chapter on a narrow screen and with scripts disabled.

The last editorial check is simple. Pick an unfamiliar case, close the worked
solution and ask the reader to explain what they expect to happen, why they
expect it and what evidence would change their mind. If the explanation
breaks down, find the earliest missing step and improve the teaching there.

## Editing

- The [overview](templates/overview.html), [digestion](templates/digestion.html),
  [metabolism](templates/metabolism.html), [energy](templates/energy.html),
  [carbohydrates](templates/carbohydrates.html), [fats](templates/fats.html),
  [proteins](templates/protein.html), [vitamins](templates/vitamins.html),
  [minerals](templates/minerals.html), [fibre](templates/fibre.html), [water](templates/water.html),
  [nutrient requirements](templates/requirements.html), [food explorer](templates/explorer.html),
  [food planning](templates/planning.html), [handbook](templates/handbook.html) and
  [food quartets](templates/quartet.html)
  templates share a [page shell](templates/page.html).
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
- Edit digestion chapters, diagrams, exercises and tests in
  [locales/digestion](locales/digestion/). The [organ atlas](templates/digestion-atlas.html)
  and [other illustrations](tools/digestion-plates.mjs) use the same course layout.
  [Calculations](digestion-model.js) and [chart geometry](digestion-charts.js)
  are shared between the renderer and [browser](digestion.js).
  Run `node --test tests/digestion.test.mjs` to check the atlas, lessons,
  model settings, conservation rules and assessment keys.
- Edit metabolism lessons, figures, tasks and tests in [locales/metabolism](locales/metabolism/).
  [tools/metabolism-chapters.mjs](tools/metabolism-chapters.mjs) combines
  the [original illustrations](tools/metabolism-figures.mjs), [muscle model](tools/metabolism.mjs)
  and [additional figures](tools/metabolism-plates.mjs). Static and interactive
  versions share [calculations](metabolism-model.js) and [chart geometry](metabolism-charts.js).
  [metabolism-chapters.js](metabolism-chapters.js) handles the investigations
  around the [muscle workbench](templates/metabolism-muscle.html).
  Run `node --test tests/metabolism.test.mjs` to check the reading path,
  calculations, figures, station links and assessment keys.
- Edit the energy chapters and tests in [locales/energy](locales/energy/).
  [tools/energy.mjs](tools/energy.mjs) renders the original instruments and
  [tools/energy-figures.mjs](tools/energy-figures.mjs) builds the new plates.
  The renderer and browser share the [model](energy-model.js) and
  [chart geometry](energy-charts.js). Run `node --test tests/energy.test.cjs`
  to check the calculations, figures, course structure and assessment keys.
- Edit carbohydrate chapters, diagram labels, experiments and tests in
  [locales/carbohydrates](locales/carbohydrates/). The cover and original
  activity labels are in [German](locales/carbohydrates.de.json) and
  [English](locales/carbohydrates.en.json). [tools/carbohydrates.mjs](tools/carbohydrates.mjs)
  combines the [figures](tools/carbohydrate-figures.mjs) and
  [experiments](tools/carbohydrate-experiments.mjs). Both the renderer and
  browser use [carbohydrates-model.js](carbohydrates-model.js).
  Run `node --test tests/carbohydrates.test.cjs` to check the models and assessment keys.
- Edit fat chapters, figure labels and tests in [locales/fats](locales/fats/).
  [tools/fats.mjs](tools/fats.mjs) assembles the activities and
  [tools/fat-figures.mjs](tools/fat-figures.mjs) draws the illustrations.
  Both language editions use [fats-model.js](fats-model.js).
  Run `node --test tests/fats.test.cjs` to check the models and assessment keys.
- Labs 01, 02, 07, 08, 09, 10 and 11 share the [numeric exercise renderer](tools/experiment.mjs)
  and [interactive controls](experiments.js).
- Labs 01–11 share the [course layout](tools/course.mjs),
  [styles](course.css), [test renderer](tools/assessment.mjs) and
  [browser scoring](assessment.js). Each lab has its own chapters and tasks.
- Protein chapter texts, figure labels and tests are in [locales/proteins](locales/proteins/).
  [tools/protein.mjs](tools/protein.mjs) assembles the sections from that content.
  The renderer and browser share [protein-model.js](protein-model.js).
  Run `node --test tests/protein.test.cjs` for the model and assessment checks.
- Edit the vitamin lessons, labels, experiments and tests in [locales/vitamins](locales/vitamins/).
  [tools/vitamins.mjs](tools/vitamins.mjs) renders the directory, diagrams
  and trial results. The renderer and browser share the [calculations](vitamins-model.js)
  and [chart geometry](vitamins-charts.js). Run `node --test tests/vitamins.test.mjs`
  to check the directory, models, figures, study results and assessment keys.
- Edit the mineral chapters, labels and tests in [locales/minerals](locales/minerals/).
  [tools/minerals.mjs](tools/minerals.mjs) renders the directory, lessons and figures.
  The static and live examples share [calculations](minerals-model.js)
  and [chart geometry](minerals-charts.js). The alternate views in Labs 07,
  08, 09, 10 and 11 use the same [renderer](tools/experiment.mjs).
  Run `node --test tests/minerals.test.mjs` to check the element index, models,
  conservation rules, study results and assessment keys.
- Edit the fibre chapters, labels and tests in [locales/fibre](locales/fibre/).
  [tools/fibre.mjs](tools/fibre.mjs) renders both languages using the same
  [calculations](fibre-model.js) and [chart geometry](fibre-charts.js) as the browser.
  Run `node --test tests/fibre.test.mjs` to check the directory, every control
  setting, balance equations, study figures and assessment keys.
- Edit the water chapters, labels, experiments and tests in [locales/water](locales/water/).
  [tools/water.mjs](tools/water.mjs) renders both languages. The static examples
  and [browser](water.js) share [calculations](water-model.js) and
  [chart geometry](water-charts.js). Run `node --test tests/water.test.mjs`
  to check the models, balance equations, trial data and assessment keys.
- Edit the chapters, labels, experiments and tests for nutrient requirements in
  [locales/requirements](locales/requirements/). [tools/requirements.mjs](tools/requirements.mjs)
  renders both editions. The static examples, normal probability table and
  [browser](requirements.js) use the same [model](requirements-model.js).
  [requirements-charts.js](requirements-charts.js) draws the variable parts of the diagrams.
  Run `node --test tests/requirements.test.mjs` to check the reference values,
  distributions, model settings, cross-references and assessment keys.
- Keep the bilingual [recipes](data/meals/) aligned with the preparation
  state of each BLS code. Existing recipe IDs and their ingredient order are
  part of the portable plan format. The renderer embeds the localised recipes
  and example packs into each edition for [offline editing](meal-board.js).
- Keep the bilingual entries in [locales/handbook](locales/handbook/) aligned by ID.
  The [handbook renderer](tools/handbook.mjs) resolves chapter IDs against the course menus.
  The [reference tables](tools/handbook-tables.mjs) reuse the planner’s reference model.
  The static examples and the browser share [formulas](handbook-model.js) and
  [unit factors](handbook-units.js). Run `node --test tests/handbook*.test.mjs`
  to verify the entries, links, search, calculations and tables.
- Run `node tools/render-overview.mjs` to refresh all thirty-eight HTML files and
  `node tools/render-overview.mjs --check` to check them. Node is only an editorial tool.
- The appearance and layout controls share their current choices via URL parameters.

## License

The project's original code, learning materials and illustrations are licensed
under the [GNU General Public License, version 2 only](LICENSE) (`GPL-2.0-only`).
Third-party materials retain their own licenses. The [BLS 4.0 data](#data-and-reproduction)
are distributed under CC BY 4.0. The design system and fonts
are listed below.

## Design and assets

The header, title area and catalogue follow the [Early Earth overview](https://github.com/philippklinz/lab-early-earth/tree/b1b4b4453e737dbf6c6df02ff9d4c127978aae46).
The nutrition mark, apple and potato sections, pepper, glass of water, lentils and topic emblems are original SVGs.
The emblems are visual identifiers, not chemical structure diagrams.

The [Modern Objectivity stylesheet](vendor/modern-objectivity-overview/modern-objectivity.css)
is the unchanged starter at revision `18a78bc5509bf8407600e87c19b5825fbc6cbf63`,
as vendored by Early Earth. Its [GPL-2.0-only license](vendor/modern-objectivity-overview/LICENSE) is included.
The shared manifest includes five Latin Liberation webfonts. [energy.css](energy.css) and
[protein.css](protein.css) also load the Regular Latin and Math and Italic Greek subsets of Liberation Serif Web
from [LiberationFontsWeb](https://github.com/philippklinz/LiberationFontsWeb/tree/991e89ba225875d100b5bc4048626e8b6ac93927).
See [font authors](vendor/modern-objectivity-overview/fonts/liberation/AUTHORS)
and the [SIL Open Font License](vendor/modern-objectivity-overview/fonts/liberation/LICENSE).
