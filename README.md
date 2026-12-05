# Who Was Studied?

A public research explorer for students, journalists, and community members interested in type 2 diabetes trials. It covers all 981 completed, interventional type 2 diabetes trials with posted results and a listed U.S. site in a dated AACT snapshot of ClinicalTrials.gov (data as of 2026-11-17), and shows who participated as each study reported it. It informs research exploration; it does not recommend treatments.

**Live site:** https://lgullon.github.io/Exploring-Type-2-Diabetes-Research/

## Maintenance and contact

- **Last updated:** December 4, 2026 (site and code). Trial data is as of November 17, 2026, the AACT snapshot date.
- **After the course:** the team will keep the site online as a dated archive and will only make changes if they are really necessary, such as correcting an error. The data will not be refreshed on a schedule, so newer or updated ClinicalTrials.gov records will not appear.
- **Contact for questions or issues (also the course staff contact):** Fabrizio Malatesta, famalatesta@ucsd.edu
- **AI disclosure:** Built with AI-assisted development.

## Limitations

What this data and tool cannot tell you:

- **It is not all diabetes research.** It covers only completed, interventional trials with posted results, at least one listed U.S. site, and a condition the investigators labeled as type 2 diabetes, as recorded on ClinicalTrials.gov. Trials without posted results, trials outside ClinicalTrials.gov, and studies whose conditions say only "Diabetes" are missing, so the set is not representative.
- **The data is a dated snapshot** (November 17, 2026). Records may have changed since, and later trials are not included.
- **A U.S. site does not mean U.S. participants.** Many trials also enrolled participants in other countries.
- **Demographics are only as complete as each study's posting.** Race and ethnicity are often not reported (not reported in 351 and 591 of 981 studies). Categories and labels differ between studies and are kept as posted, so they are not always comparable. Some race and ethnicity measures are combined, and about 15% of values have an unknown denominator.
- **"Not reported" is not zero.** It means the study did not post that information, not that no one from that group took part. We do not infer missing or combined (intersectional) demographics.
- **The ranking is not a measure of quality.** Relevance, recency and reporting-completeness scores are a transparent teaching tool with weights the team chose. They do not show that a study is better, more accurate, or right for any patient.
- **This site does not give medical advice.** Do not use it to choose or compare treatments, or to draw conclusions about how well a treatment works.

Full details, counts and data-quality notes are in [docs/methodology.md](docs/methodology.md).

## Run locally

Use **Node 24 LTS** (`.nvmrc`) and npm. Packages require Node 22.12 or newer; Node 24 is the supported development/CI version.

```sh
git clone https://github.com/lgullon/Exploring-Type-2-Diabetes-Research.git
cd Exploring-Type-2-Diabetes-Research
# If using nvm:
nvm use
npm ci
npm run dev
```

Open the Vite URL at `/Exploring-Type-2-Diabetes-Research/`.

```sh
npm run typecheck
npm test -- --run
npm run build
npm run preview
```

The production preview is normally `http://localhost:4173/Exploring-Type-2-Diabetes-Research/`. Preview is local, not public hosting. `npm test` starts Vitest's watch mode. No credentials, database, API key, or extraction step is needed to run the site. On Windows PowerShell, if `npm` is blocked by the script execution policy, use `npm.cmd` (for example `npm.cmd run dev`).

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

The site is kept as a dated archive (see [Maintenance and contact](#maintenance-and-contact)). If a change is ever necessary, follow the refresh steps in `docs/methodology.md`, change the snapshot date only when the data is actually rebuilt from a newer export, run the commands above, and review before merging. Do not imply archived data is current.

## Reproduce the evaluation

Run `npm run evaluate` on Node 24. For full precision scores, top-five IDs, signed rank movements and SHA-256 fingerprints, run `npm run evaluate -- --output /tmp/evaluation.json` (choose an existing output directory on your system). This uses the same search and ranking engine as the website and never refreshes the data. See [evaluation results and feedback protocol](docs/evaluation.md). The fixed query/scenario choices live in `scripts/evaluation/queries.json`. These comparisons describe ranking behavior, not clinical quality or accuracy.
