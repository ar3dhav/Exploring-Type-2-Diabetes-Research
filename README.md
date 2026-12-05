# Who Was Studied?

A website for exploring **981 completed type 2 diabetes clinical trials** with posted results and a U.S. study site, from ClinicalTrials.gov (via AACT). You can search and rank trials, see **who took part** (age, sex, gender, race, ethnicity) as each study reported it, and compare up to three trials side by side. It is for learning about research, not for medical advice.

| | |
| --- | --- |
| **Live site** | https://lgullon.github.io/Exploring-Type-2-Diabetes-Research/ |
| **Contact** (questions, issues, course staff) | Fabrizio Malatesta, famalatesta@ucsd.edu |
| **Last updated** | December 4, 2026 (trial data as of November 17, 2026) |
| **After the course** | Kept online as a dated archive. Changes only if really necessary, such as fixing an error. The data will not be refreshed. |
| **AI disclosure** | Built with AI-assisted development. |

## Run it locally

Requires [Node.js](https://nodejs.org/) 24 (22.12 or newer works) and npm.

```sh
git clone https://github.com/lgullon/Exploring-Type-2-Diabetes-Research.git
cd Exploring-Type-2-Diabetes-Research
npm ci
npm run dev
```

Open the address it prints, normally http://localhost:5173/Exploring-Type-2-Diabetes-Research/ (the path is required). Stop it with Ctrl+C.

- **Tests:** `npm test -- --run`
- **Production build and preview:** `npm run build`, then `npm run preview` and open http://localhost:4173/Exploring-Type-2-Diabetes-Research/
- **Windows PowerShell:** if `npm` is blocked by the script policy, use `npm.cmd` instead (for example `npm.cmd run dev`).

No accounts, keys, database or data download are needed.

## Limitations

- **Not all diabetes research.** Only completed, interventional trials on ClinicalTrials.gov with posted results, a listed U.S. site, and a condition labeled type 2 diabetes. Not a representative sample.
- **Dated data.** A snapshot from November 17, 2026; records may have changed since, and newer trials are missing.
- **A U.S. site does not mean U.S. participants.** Many trials also enrolled people in other countries.
- **Demographics are only what each study posted.** Race is not reported in 351 and ethnicity in 591 of the 981 trials. Labels differ between studies, so categories are not always comparable, and about 15% of values have an unknown denominator.
- **"Not reported" is not zero.** It means the study did not post that information, not that nobody from that group took part.
- **Rankings are not quality scores.** They are a transparent teaching tool with team-chosen weights, not a judgment of which study is better.
- **No medical conclusions.** Do not use the site to choose treatments or judge how well a treatment works.

## Sources

10 sources, plus the original ClinicalTrials.gov record for each of the 981 trials. All are also listed on the live site under **Sources** and in [`public/data/sources.json`](public/data/sources.json).

1. Clinical Trials Transformation Initiative. *AACT: the ClinicalTrials.gov database*, export dated 2026-11-17. https://aact.ctti-clinicaltrials.org/landing
2. Tasneem A, et al. (2012). The database for aggregate analysis of ClinicalTrials.gov (AACT) and subsequent regrouping by clinical specialty. *PLoS ONE*. https://doi.org/10.1371/journal.pone.0033677
3. Turner BE, et al. (2022). Race/ethnicity reporting and representation in US clinical trials: a cohort study. *Lancet Regional Health: Americas*. https://doi.org/10.1016/j.lana.2022.100252
4. Zhang J, et al. (2022). Twenty-year trends in racial and ethnic enrollment in large diabetes randomized controlled trials. *BMC Medicine*. https://doi.org/10.1186/s12916-022-02501-2
5. Wexler DJ, et al., GRADE Research Group (2019). Baseline characteristics of randomized participants in the GRADE study. *Diabetes Care*. https://doi.org/10.2337/dc19-0901
6. Heidari S, et al. (2016). Sex and Gender Equity in Research: rationale for the SAGER guidelines and recommended use. *Research Integrity and Peer Review*. https://doi.org/10.1186/s41073-016-0007-6
7. Robertson S, Zaragoza H (2009). The Probabilistic Relevance Framework: BM25 and Beyond. https://doi.org/10.1561/1500000019
8. Tintarev N, Masthoff J (2015). Explaining Recommendations: Design and Evaluation. https://doi.org/10.1007/978-1-4899-7637-6_10
9. Phillips PJ, et al. (2021). Four Principles of Explainable Artificial Intelligence (NISTIR 8312). https://doi.org/10.6028/NIST.IR.8312
10. Moran K, Rosala M (2026). Usability Testing 101. Nielsen Norman Group. https://www.nngroup.com/articles/usability-testing-101/

---

# Details for developers

Everything below is reference material: how the data is built, how the site works, and how to update it.

## All commands

Use **Node 24 LTS** (`.nvmrc`; with nvm, run `nvm use`). Packages require Node 22.12 or newer.

```sh
npm ci              # install exact dependency versions
npm run dev         # local development server
npm run typecheck   # TypeScript checks
npm test -- --run   # run all tests once (npm test alone starts watch mode)
npm run build       # production build into dist/
npm run preview     # serve the production build locally (not public hosting)
npm run evaluate    # ranking evaluation (see below)
```

## Rebuild the dataset (optional)

```sh
npm run data:build -- --input <folder of extracted AACT tables> --accessed <download date YYYY-MM-DD>
```

This reads an AACT flat-file export, applies the cohort rules, and rewrites `public/data/trials.json` and `public/data/sources.json`. Identical input produces byte-identical output. The raw export needs a free AACT account, is about 18 GB unzipped, and is never committed. See [docs/methodology.md](docs/methodology.md) for the exact snapshot, checksums, and refresh steps.

## Implemented scope

- Browse titles, summaries, conditions, interventions, enrollment, completion dates, and evidence of a U.S. location for every study in the cohort.
- Search titles, summaries, conditions, and interventions using one reusable candidate-selection rule. Results show 50 at a time.
- Rank the same search candidates using adjustable relevance, recency, and demographic-reporting priorities; inspect each study's component scores, weighted contributions, reasons, and position change against a relevance-only baseline.
- Per study, see participant demographics as posted: one table per measure, with categories as rows, study groups and the Total as columns, the confirmed number analyzed, and notes on anything ambiguous.
- Compare up to three trials. Selections follow the trial ID through new searches and ranking changes. Each trial keeps its own baseline tables and denominators. The comparison shows each matching trial’s current rank and keyword baseline, with neutral ID order for an empty search.
- Open original records, inspect citations, and download the dated JSON dataset.
- See the snapshot date, cohort rules, and limitations.
- Use a responsive keyboard-accessible interface with explicit loading, load-error/retry, empty-data, and no-results states.

**Search rule (shared).** Search normalizes case, punctuation and accents, then matches **any distinct query token** against the **start of** whole words in the four searchable fields: "metfor" matches "metformin", but "formin" does not. An empty or whitespace-only query shows all studies; punctuation-only queries match nothing. Weighted ranking and evaluation reuse `searchStudies` in `src/search.ts`, so they share this candidate rule. For nonempty queries, relevance is the fraction of distinct normalized query tokens that match the start of at least one searchable word. The relevance-only baseline sorts by that score, then ascending NCT ID. For an empty query, relevance is neutral (zero) and the baseline is ascending NCT-ID order. (Until 2026-11-20 the search rule matched only complete words.)

## Data and extension points

| File | Role |
| --- | --- |
| `src/data/types.ts` | Shared contract and authoritative field definitions |
| `src/data/validate.ts` | Runtime validation of dataset, citations, and missingness |
| `public/data/trials.json` | Dated public dataset, loaded and downloaded unchanged |
| `public/data/sources.json` | Single citation registry with stable IDs |
| `scripts/data/` | AACT extraction pipeline (`npm run data:build`), its tests, and non-trial citations (`reference-sources.json`) |
| `src/search.ts` | Shared search normalization and candidate selection |
| `src/ranking.ts` | Deterministic relevance/recency/reporting scores, weight normalization, explanations, and baseline ranks |
| `src/ranking.test.ts` | Ranking edge-case and acceptance tests |
| `src/App.tsx` | Browser, study details, comparison, citations, and load states |
| `src/DemographicTables.tsx` | Per-study demographic tables |
| `docs/methodology.md` | Snapshot, cohort rules and counts, field mapping, verification, limitations, refresh procedure |

The dataset is a complete extract of the stated cohort from the AACT snapshot dated 2026-11-17 (`limitedSample: false`). It is not representative of all diabetes research. Each study cites its original ClinicalTrials.gov record and the AACT snapshot.

Demographics come only from posted baseline characteristics. Every study's age, sex, gender, race and ethnicity fields are `reported` or `not-reported`; none are `not-extracted`. Sex and gender stay separate, and each measure stays under the label the study used. Combined race/ethnicity measures are not split. Arm rows and the Total row are never added together, and no percentages are computed. Denominators are stored only when the posted counts confirm them, because AACT's "number analyzed" values were wrong for most measures in this snapshot; 15% of values have an unknown denominator. A field is `reported` only when at least one posted value describes participants (not only "NA", 0-of-0, or "Unknown or Not Reported" counts); zeros are kept. When a study posts the same measure title more than once, each posting is kept separate (`measureInstance`). Eligibility criteria are not observed demographics. A U.S. site does not mean all participants were U.S.-based. Reporting completeness does not establish research quality, validity, or clinical suitability. Details and counts are in [docs/methodology.md](docs/methodology.md).

### Ranking methodology

The ranking is a transparent educational scoring rule, not a validated measure of trial quality, research quality, clinical relevance, or treatment suitability. The default input weights are relevance 0.6, recency 0.2, and demographic-reporting completeness 0.2. Nonnegative input weights are normalized across enabled components. If all enabled weights are zero, the default weights are restored. A study's final score is the sum of its weighted component contributions.

- **Relevance:** fraction of distinct normalized query tokens matched at the start of at least one whole word in title, summary, conditions, or interventions. It follows the shared `searchStudies` token-matching rule. An empty query gives every study relevance 0 and a neutral ID-order baseline.
- **Recency:** `clamp(1 - ageInYears / 10, 0, 1)`, where age is measured from the dataset's fixed `snapshotDate`, not the current clock. For computation only, a year-only completion date is interpreted as January 1 and a month-only date as the first day of that month; a day-precision date uses the exact day. The original value and precision remain unchanged for display. Missing, invalid, or future completion dates score 0; future dates are explicitly flagged.
- **Demographic-reporting completeness:** equally weighted presence across four domains: age, sex-or-gender, race, and ethnicity. The sex-or-gender domain is reported if either sex or gender is reported. A domain is not-reported only when both sex and gender are not-reported. If any required domain is still not-extracted anywhere in the dataset, completeness is unavailable and this component is disabled for the entire dataset. A field marked reported counts as reported even when an observed category value is zero; missing is not zero. This component describes reporting only, not quality.

The relevance-only baseline and weighted ranking use identical candidates and NCT-ID ascending tie-breaking. For a nonempty query the baseline orders by relevance score; for an empty query it is neutral ID order, not a relevance finding. Every result exposes raw component scores, normalized weights, weighted contributions, total score, explanatory reasons, and its baseline rank. The fixed scoring choices are informed by literature on relevance ranking and recommender explanations [robertson-2009-probabilistic-relevance; tintarev-masthoff-2015-explaining-recommendations], but the exact custom formula and default weights are the team's design choices, not formulas taken from those sources.

**For later stages.** Comparison work can reuse or restyle `DemographicTables.tsx` (group rows by `measureLabel` and `measureInstance`, never by label alone); categories differ between studies and must not be pooled across incompatible labels or denominators. Evaluation should use the same candidate rule as the keyword baseline.

## Deployment

Vite's base is `/Exploring-Type-2-Diabetes-Research/`; data loading uses `import.meta.env.BASE_URL`. Update the base if the repository name changes. There are no client-side routes requiring a server fallback.

Pull requests run installation, type checking, tests, and production build in `.github/workflows/check.yml`. After a reviewed merge to `main`, `.github/workflows/deploy.yml` repeats these checks and deploys `dist` to GitHub Pages. Manual deployment is restricted to `main`. No secrets are needed.

**Public site:** [Who Was Studied?](https://lgullon.github.io/Exploring-Type-2-Diabetes-Research/). GitHub Pages deploys from merged changes on `main`. After deployment, verify data loading, search, comparison, original-source links and the JSON download without a team login.

Configuration follows [Vite deployment](https://vite.dev/guide/static-deploy.html). Compatibility was checked against [Vite setup](https://vite.dev/guide/), [React versions](https://react.dev/versions), and [Vitest setup](https://vitest.dev/guide/). The committed lockfile fixes installed versions.

## Updating the archive

The site is kept as a dated archive (see the table at the top of this README). If a change is ever necessary, follow the refresh steps in `docs/methodology.md`, change the snapshot date only when the data is actually rebuilt from a newer export, run the commands above, and review before merging. Do not imply archived data is current.

## Reproduce the evaluation

Run `npm run evaluate` on Node 24. For full precision scores, top-five IDs, signed rank movements and SHA-256 fingerprints, run `npm run evaluate -- --output /tmp/evaluation.json` (choose an existing output directory on your system). This uses the same search and ranking engine as the website and never refreshes the data. See [evaluation results and feedback protocol](docs/evaluation.md). The fixed query/scenario choices live in `scripts/evaluation/queries.json`. These comparisons describe ranking behavior, not clinical quality or accuracy.
