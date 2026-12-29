# Which Worm?

[Play the puzzle](https://0xbonson.github.io/which-worm/) · [Research and simulation](https://0xbonson.github.io/which-worm/Project.html) · [Watch the demo](https://0xbonson.github.io/which-worm/submission/Which-Worm.mp4)

Two worms, two brain maps and a path that changes hands halfway through.

Open **Which-Worm.html** or **site/index.html** in a current browser. No build, account or network connection is needed. The external citations need internet access. The static site can be hosted as the contents of site/ without a server application. All project materials are in English.

## Materials

[Project presentation](Project.html) includes a live sampling demonstration. It enumerates all distinct two-step paths at the minimum of one and draws uniformly with replacement. A repeated path is allowed. Results change with each draw. This simulates reading a small sample of the map, not biological activity. [Literature, data and credits](References.md) lists each external resource. [Video](submission/Which-Worm.mp4) includes English captions.

## A five-minute lesson

1. Choose **Inspect the path**, then **Separate the maps**. Read one worm at a time. The letters are cell names. A nonzero count at the default minimum is an observed link.
2. Give each answer and read the explanation. On the results screen choose **Bonus puzzle**. Move the minimum from five to six and follow both rows.
3. Try **Path explorer**. Select a start, middle and end. The menus keep all original paths available so you can follow an example even if the current rule removes it. The random draw and CSV use the surviving pooled paths.
4. Expand **Check the source entries** to trace each count to its one-based position in the original JSON array. The lists follow the source order. A record can have more than one target.
5. Open **Field notes** for evidence and limitations or **References** for the article and data. Escape closes it. Tab and Enter operate the controls. Reset with the title. No answers are stored or sent.

The guided path order is fixed. Practice deals four paths, one from each answer category, shuffled. Practice scores and examples are teaching devices, so they cannot estimate the proportions in the pooled map.

## Reproduce the numbers

Source: D. Witvliet et al. [Connectomes across development reveal principles of brain maturation](https://pmc.ncbi.nlm.nih.gov/articles/PMC8756380/), *Nature* 596, 257–261 (2021). DOI 10.1038/s41586-021-03778-8. The authors' data and paper belong to their respective rights holders. No raw annotation files or external project code are bundled.

Save both files under their original names in a folder named data alongside source/.

- [Dataset7_synapses.json](https://raw.githubusercontent.com/dwitvliet/nature2021/0646af9d25896ae660f97d462eab2d67282f5625/data/synapses/Dataset7_synapses.json)
- [Dataset8_synapses.json](https://raw.githubusercontent.com/dwitvliet/nature2021/0646af9d25896ae660f97d462eab2d67282f5625/data/synapses/Dataset8_synapses.json)

From the project root, run the following with Python 3.10 or newer. Both scripts use only the standard library. The first rewrites the three derived files, the second reads them.

```sh
python3 source/recount.py data
python3 source/verify.py
```

The recount rejects unexpected source hashes. It restricts every node to the 161 names appearing as senders in both files, removes self-links and counts a distinct target at most once per record. The selection makes the boundary reproducible. It omits cells only seen as recipients. A connection from A to B and one from B to A are distinct. A path must use three different cells.

- **site/pairs.js** indexes the original entry positions for 2,175 directed pairs. **site/app.js** checks which specimen IDs occur on both steps. **site/specimens.js** draws schematic worms from curves and seeded spots. All calculations use the original cell labels.
- **source/counts.csv** reports totals for minimum counts 1–6. Each row partitions the pooled paths by support in neither, 7 only, 8 only or both.
- **source/changes.csv** lists the union of paths classed as pooled-only at five or six with their four record counts. Of the original 64, 29 remain and 35 disappear. Another 36 lose individual support, giving 65. The number of possible paths changes too.
- **submission/Research-note.pdf** provides the analysis. **submission/Classroom.pdf** contains the exercise and key. The video is an edited walkthrough of the running site with English captions, a pointer overlay and original click and paper sounds. No cloned voice or music was used.

Anatomy cannot establish transmission, and a zero means no matching record in the data considered. The paths overlap. They are not thousands of independent observations. No new specimens, participants or personal data were collected.

## Credits

Fraunces, DM Sans and Caveat are served locally from the Latin font subsets supplied by Google Fonts. The SIL Open Font License notices are in site/type. Context and comparisons are credited in [References](References.md). OpenAI ChatGPT and Codex assisted with ideation, research, implementation, data analysis, testing, text and media. No external AI call occurs during use.

## Checking the label shuffle

Run `python3 source/control.py` from this directory to regenerate [the 10,000 counts](source/shuffles.csv). The saved run used CPython 3.12.16 and seed 20261229. The browser draws fresh shuffles independently. Both use a minimum of one per directed link.

Of 2,175 directed links, 1,061 occur in both maps. The other 1,114 carry one specimen label each. The shuffle preserves 558 labels for specimen 7 and 556 for specimen 8. It reuses each link’s assignment across all paths. Individual neuron degrees, synapse counts and co-occurrence within a multi-target record are not preserved by this simple comparison.

A shared link guarantees that the animal supplying the other link has the complete path. That leaves 8,208 relevant pairs of distinct unshared links. Their exact expected switch count is 8,208 × 2 × 558 × 556 divided by (1,114 × 1,113), or about 4,107.67. The simulation mean was 4,106.82. The 250th and 9,750th ordered counts were 4,019 and 4,196. This is a reference range under a particular shuffle rule. It is not a population confidence interval.
