# Biotic Resistance in Freshwater: Three Studies Compared

An interactive web page comparing how three freshwater studies interpret, measure and test the **biotic resistance hypothesis**, using the H–O–C–E framework (Hypothesis, Operationalization, Context, Evidence).

**Live application:** https://bjg1331.github.io/Biotic-Resistance-Bharat-Gandhi/

## The hypothesis

Biotic resistance states that an ecosystem with high biodiversity is more resistant to non-native species than one with lower biodiversity. It goes back to Elton (1958), who argued that species-rich communities leave fewer unused resources for newcomers. Source: [Hi-Knowledge Invasion Biology hypothesis network](https://v2020.hi-knowledge.org/invasion-biology/).

## Features

1. **The three papers.** One tab per paper, each with:
   - a one-sentence summary and key facts
   - the hypothesis and the conclusion in the authors' words
   - a cause → effect diagram of the variables
   - an H → O → C → E walkthrough with an explanation and referenced points
   - in the Context step, what was controlled for; in the Evidence step, bar charts of the reported results

   Clicking any reference opens a popup with the exact passage from the paper and a link to the publisher's free PDF at that page.
2. **How the studies differ.** All three studies at once. A world map shows where each was done (Guangdong, NW Paraná, river basins worldwide). A table compares the **differences in measurement** (native diversity measure, invasion measure, unit of analysis, design and statistics). A set of tracks shows the **differences in meaning** (what is resisted, invasion stage, direction of cause, spatial scale): each study is a dot on a shared axis, so dots apart mean the studies claim something different. Clicking a study highlights it everywhere; clicking a dot or reference opens its source passage.

## Screenshots

**1. The three papers**: one tab per paper, stepping through H, O, C and E (here Gu et al., Evidence).

![The three papers](screenshots/papers.png)

**Source popup**: the exact passage behind a reference, with a link to the PDF page.

![Source popup](screenshots/source-popup.png)

**2. How the studies differ**: map and differences in measurement.

![Map and differences in measurement](screenshots/differences-map-measurement.png)

**2. How the studies differ**: differences in meaning.

![Differences in meaning](screenshots/differences-meaning.png)

## Studies

| Study | Hi-K verdict | System | Scale |
|---|---|---|---|
| Gu et al. 2014 | Supported | Nile tilapia, South China rivers + mesocosms | Tank to river |
| Leprieur et al. 2008 | Questioned | Non-native fish, 597 river basins | Global |
| Fernandes et al. 2013 | Undecided | *Urochloa arrecta*, 8 Brazilian streams | Patch |

## References

1. Gu, D.E., Luo, D., Xu, M., Ma, G.M., Mu, X.D., Luo, J.R. & Hu, Y.C. (2014). Species diversity defends against the invasion of Nile tilapia (*Oreochromis niloticus*). *Knowledge and Management of Aquatic Ecosystems*, 414, 07. https://doi.org/10.1051/kmae/2014018
2. Leprieur, F., Beauchard, O., Blanchet, S., Oberdorff, T. & Brosse, S. (2008). Fish invasions in the world's river systems: when natural processes are blurred by human activities. *PLoS Biology*, 6(2), e28. https://doi.org/10.1371/journal.pbio.0060028
3. Fernandes, L.F.G., Teixeira, M.C. & Thomaz, S.M. (2013). Diversity and biomass of native macrophytes are negatively related to dominance of an invasive Poaceae in Brazilian sub-tropical streams. *Acta Limnologica Brasiliensia*, 25(2), 202–209. https://doi.org/10.1590/S2179-975X2013000200011
4. Elton, C.S. (1958). *The Ecology of Invasions by Animals and Plants*. Methuen, London.
5. Hi-Knowledge expert-annotated sheet: *Biotic resistance hypothesis*, https://v2020.hi-knowledge.org/invasion-biology/

## Methodology

**Hypothesis selection.** Biotic resistance was chosen from the Hi-Knowledge network because it has a large evidence base with mixed verdicts and a substantial freshwater literature.

**Study selection.** The Hi-K expert-annotated Excel sheet (170 studies) was filtered on the habitat column for freshwater, leaving 20 studies (`data/hik_freshwater_subset.csv`). From these, three were chosen to maximise contrast across:
- Hi-K verdict (Supported, Questioned, Undecided)
- taxon (fish vs. plants)
- spatial scale (patch, river, global)
- design (experiment + survey, global correlational model, paired field comparison)

**Extraction.** Each paper was read in full. For every H–O–C–E dimension, a short explanation and supporting points were recorded, each linked to its location in the paper (page, section, figure or table). Statistics are taken directly from the results sections, figures and tables. Page numbers follow the published PDFs:
- Gu et al.: article pages 07p1–07p11, cited as p. 1–11.
- Leprieur et al.: article pages 1–7, which are print pp. 404–410.
- Fernandes et al.: journal pages 202–209.

All extracted content, including the explanations, excerpts and chart values, is in `data/studies.json`.

**Assessment.** For each paper, the explanations combine what the paper reports with an assessment of its evidence (strength of the design, possible confounds) and a verdict on whether it supports, contradicts or is neutral towards the hypothesis. Section 2 then classifies each difference between the studies as a difference in measurement or in meaning, with a short reason and a source reference.

**Source popups.** Each reference stores the verbatim passage it rests on and its PDF page number. The popup shows the passage and links to the publisher's free PDF at that page; no PDFs are stored in this repository.

**Implementation.** Static HTML, CSS and vanilla JavaScript, with no build step and no dependencies. All content is loaded from `data/studies.json` and the map from `data/countries-110m.json`, so the data and the code are separate.

## Repository structure

```
index.html                       page layout
style.css                        styling
app.js                           rendering and interactions
data/studies.json                extracted H–O–C–E content and references
data/hik_freshwater_subset.csv   freshwater studies from the Hi-K biotic resistance sheet
data/countries-110m.json         world map outline: world-atlas (ISC licence), from Natural Earth (public domain)
screenshots/                     interface screenshots
```

## Run locally

The page loads its data with `fetch`, so serve it rather than opening the file directly:

```bash
python3 -m http.server
# open http://localhost:8000
```

## AI-assisted tools

Claude (Anthropic) was used to:
- write the application code.

All written code, extracted content, page references were cross-checked by the author.
