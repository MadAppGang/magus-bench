# Paper: History Compaction in Long Claude Code Sessions: A Preregistered Study of Token and Cost Savings

LaTeX source of the arXiv preprint. Run every command from the package folder (the parent of `paper/`).

| Command | What it does |
|---|---|
| `./run-experiment.sh` | reruns the preregistered analysis, must print `SAME` |
| `bun paper/exploratory/requests.ts` | parses the raw logs in `transcripts/raw/` and checks them against `trials.csv` |
| `bun paper/exploratory/stats.ts > paper/exploratory/stats-output.txt` | the exploratory analyses |
| `bun paper/figures/make-figures.ts` | builds every figure |
| `bun paper/tables/make-tables.ts` | builds the per-trial table |
| `bun paper/check-numbers.ts` | ties each number to its source line and writes `NUMBERS.md` |
| `cd paper && latexmk -pdf main.tex` | builds the PDF |

`arxiv/` holds the upload bundle and the metadata to paste into the arXiv form.
