# Which Worm? References

## Research, data and credits

- Witvliet et al. (2021), [Connectomes across development reveal principles of brain maturation](https://pmc.ncbi.nlm.nih.gov/articles/PMC8756380/), *Nature* 596, 257–261. DOI 10.1038/s41586-021-03778-8. See Figures 1 and 2 and the methods on synapse annotation.
- [Adult synapse annotations](https://github.com/dwitvliet/nature2021/tree/0646af9d25896ae660f97d462eab2d67282f5625/data/synapses), Dataset7_synapses.json and Dataset8_synapses.json. Path counts here are new calculations for the puzzle.
- Related tools reviewed for context include [OpenWorm Connectome Toolbox](https://openworm.org/ConnectomeToolbox/Comparison/) and [NemaNode](https://www.nemanode.org/).
- [Fraunces](https://github.com/undercasetype/Fraunces), [DM Sans](https://github.com/googlefonts/dm-fonts) and [Caveat](https://github.com/googlefonts/caveat), SIL Open Font License.
- OpenAI ChatGPT and Codex helped develop and select the concept, find and analyze the data, implement the interface and illustrations, run checks, and prepare the writing, worksheet and video. All answers come from local calculations. The app uses no AI service at runtime.
- Interaction references for the design review were [Morrow: After Hours](https://morrow-after-hours.vercel.app/), [Jobpocalypse](https://www.jobpocalypse.live/) and [Wrong Meeting](https://wrong-meeting.vercel.app/). No code, images, characters or audio from these projects were used.
- The demonstration, gallery and worksheet use the original interface. Production tools included Playwright, FFmpeg, Pillow, NumPy, Sharp and ReportLab. The browser app uses vanilla HTML, JavaScript, SVG and Canvas.

## Finding the sources by hand

Search PubMed Central for **PMC8756380** or PubMed for **34349261**. The article identifies the two adults in the caption of Figure 1. Figure 2 describes variation. The methods describe chemical synapse annotation and why gap junctions were excluded.

In the GitHub repository **dwitvliet/nature2021**, open revision **0646af9d25896ae660f97d462eab2d67282f5625**, then data, then synapses. Use these files.

- [Dataset7_synapses.json](https://raw.githubusercontent.com/dwitvliet/nature2021/0646af9d25896ae660f97d462eab2d67282f5625/data/synapses/Dataset7_synapses.json)
- [Dataset8_synapses.json](https://raw.githubusercontent.com/dwitvliet/nature2021/0646af9d25896ae660f97d462eab2d67282f5625/data/synapses/Dataset8_synapses.json)

## Offline check

Start with URBR, RICR and SMDDL. In Path explorer, expand Check the source entries. Worm 7 supports the first link alone. Worm 8 supports the second alone. Numbers identify positions in the original lists. The local project includes derived indices and counts. The original paper and full raw files require internet access.
