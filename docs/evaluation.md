# Ranking evaluation and explanation-clarity protocol

Evaluation prepared December 2, 2026. We tested how priorities change the studies a visitor sees. We did not test treatment usefulness or establish that one order is more accurate.

## Version and design

Accepted predecessor: PR #6, merged at `413ff199c368e9e5e4a5a98ed6fb9c25ecaecf77`. Evaluation uses its unchanged scoring formula and the November 17, 2026 snapshot of 981 studies. The only ranking-module edit makes the shared search import explicit (`./search.ts`) so Node 24 can run it directly. No scoring or candidate logic was copied.

The seven queries and three scenarios in `scripts/evaluation/queries.json` were fixed before the first run. They cover browsing, a drug, lifestyle, complications, normalization/prefix matching, a narrow topic and no matches. This is a purposive behavior check, not a representative search benchmark. Requested weights (relevance, recency, reporting) are default (0.6, 0.2, 0.2), recent (0.2, 0.7, 0.1), and reporting (0.2, 0.1, 0.7). All components are available in this snapshot, so these are also the effective weights.

The baseline uses the existing ranker with weights (1, 0, 0). It has the exact same candidates, prefix normalization, four search fields and ID tie breaker. Empty search uses neutral ID order. We set k=min(5, candidate count); overlap is the intersection of the two top-k ID sets divided by k. A positive rank movement means baseline rank minus weighted rank. Top-k component means average study scores, without enrollment weighting or pooling demographic values. Reporting scores refer to four reporting domains, not participant diversity. Recency scores use the frozen snapshot and a ten-year scoring window, not today's date or mean completion year.

## Measured results

All component means are on a 0–1 scale. R/C/D means relevance/recency/demographic-reporting score. Zero overlap means different top-five membership; it does not mean poor quality.

| Query | Candidates | Scenario | k | Overlap | Baseline R/C/D | Weighted R/C/D |
| --- | ---: | --- | ---: | ---: | --- | --- |
| (empty) | 981 | default | 5 | 0 | 0.000/0.000/0.650 | 0.000/0.922/1.000 |
| (empty) | 981 | recent | 5 | 0 | 0.000/0.000/0.650 | 0.000/0.941/0.900 |
| (empty) | 981 | reporting | 5 | 0 | 0.000/0.000/0.650 | 0.000/0.922/1.000 |
| metformin | 252 | default | 5 | 0 | 1.000/0.000/0.650 | 1.000/0.861/1.000 |
| metformin | 252 | recent | 5 | 0 | 1.000/0.000/0.650 | 1.000/0.897/0.900 |
| metformin | 252 | reporting | 5 | 0 | 1.000/0.000/0.650 | 1.000/0.861/1.000 |
| exercise diet | 114 | default | 5 | 0 | 1.000/0.000/0.700 | 1.000/0.700/1.000 |
| exercise diet | 114 | recent | 5 | 0 | 1.000/0.000/0.700 | 0.700/0.884/0.900 |
| exercise diet | 114 | reporting | 5 | 0 | 1.000/0.000/0.700 | 1.000/0.700/1.000 |
| cardiovascular kidney | 109 | default | 5 | 0.6 | 1.000/0.218/0.800 | 1.000/0.381/0.950 |
| cardiovascular kidney | 109 | recent | 5 | 0 | 1.000/0.218/0.800 | 0.500/0.878/0.900 |
| cardiovascular kidney | 109 | reporting | 5 | 0.4 | 1.000/0.218/0.800 | 0.900/0.499/1.000 |
| METFORMI! | 252 | default | 5 | 0 | 1.000/0.000/0.650 | 1.000/0.861/1.000 |
| METFORMI! | 252 | recent | 5 | 0 | 1.000/0.000/0.650 | 1.000/0.897/0.900 |
| METFORMI! | 252 | reporting | 5 | 0 | 1.000/0.000/0.650 | 1.000/0.861/1.000 |
| bariatric | 5 | default | 5 | 1 | 1.000/0.023/0.650 | 1.000/0.023/0.650 |
| bariatric | 5 | recent | 5 | 1 | 1.000/0.023/0.650 | 1.000/0.023/0.650 |
| bariatric | 5 | reporting | 5 | 1 | 1.000/0.023/0.650 | 1.000/0.023/0.650 |
| zzzxqvnotatrial | 0 | default | 0 | NA: no candidates | NA | NA |
| zzzxqvnotatrial | 0 | recent | 0 | NA: no candidates | NA | NA |
| zzzxqvnotatrial | 0 | reporting | 0 | NA: no candidates | NA | NA |

For “exercise diet,” default weights retained full term coverage in the top five. Recency-heavy weights increased mean recency from 0.700 to 0.884 but reduced mean relevance from 1.000 to 0.700. Reporting also fell from 1.000 to 0.900. This makes the tradeoff visible: recent matches can rise even when they cover fewer search terms.

For “cardiovascular kidney,” reporting-heavy weights increased mean reporting from 0.800 in the baseline to 1.000, while relevance fell from 1.000 to 0.900. Recency-heavy weights gave mean relevance 0.500, meaning each top-five study matched one of the two query terms. The any-match candidate rule permits this; the slider does not require every term to match.

For “bariatric,” only five studies match, so top-five overlap is necessarily 1.000 even though the order changes. NCT02762708 moves from baseline rank 5 to weighted rank 1 (+4 places) in all three scenarios. NCT00432809 moves from 1 to 2, and NCT01073020, NCT01117311 and NCT01213940 each move down one place. This example shows why overlap alone misses reorderings.

The metformin and METFORMI! runs produced the same candidates and top-five IDs in each scenario, consistent with the shared prefix/case/punctuation rule. The unmatched query returns no candidates; overlap and means are unavailable rather than zero.

## Reproduce and inspect

Run `npm ci`, then `npm run evaluate`. Run `npm run evaluate -- --output /tmp/evaluation.json` to inspect full precision scores, each top-five ID, baseline/weighted rank, signed movement, effective weights, checkout HEAD, and SHA-256 hashes of the data, source registry, query fixture, evaluator and scoring/search modules. Choose an existing output directory for other platforms. Output omits timestamps to make repeated runs on the same checkout byte-identical. HEAD is the checkout reference; file fingerprints identify local edits and must be retained when archiving a run. A later merged version or data refresh needs a new evaluation.

The four metric tests check empty/small sets, overlap, movement direction, unavailable reporting and mismatched candidates. Existing ranking tests cover scoring behavior; these checks do not replace UI testing.

## Explanation-clarity feedback — pending

No participant feedback has been collected or analyzed for this deliverable (n=0). The following protocol is ready for the human team to run with approximately 3–5 voluntary adult peers. Recruit as a convenience sample and describe it that way. The goal is to find confusion, not estimate population-level usability. Do not collect names, emails, diagnoses, demographic identities, or health histories. Keep any voluntary consent record and raw notes outside the public repository; share only de-identified aggregate findings.

Opening: “We are testing the website, not you. Participation is optional, you can skip a task or stop, and you do not need to share anything about your health. Please describe what you think the page is showing.” Ask permission before beginning; do not record audio/video by default.

1. Search for exercise diet. Open a score explanation and describe why a study appears where it does. Ask: “What does this score tell you? What does it leave out?”
2. Record the leading study, then change the priorities to emphasize recency. Ask: “What changed? What on the page helps you explain the change?” Do not give the explanation first.
3. Select two studies and inspect their demographic tables. Ask: “What can you compare here? Is there anything that makes comparison difficult?” Then ask what “not reported” means. It must not be interpreted as zero participants or proof of exclusion.
4. Find the snapshot date and an original trial record. Ask: “How would you check whether the information has changed?”

After each task, record completed independently / completed with help / not completed, a short de-identified paraphrase, and clarity from 1 (very unclear) to 5 (very clear), allowing skip. Do not coach until the first attempt is recorded. Understanding rubric: distinguishes ordering from quality, links changed contributions to changed order, interprets missingness without inferring absence, and identifies the dated source. After scoring the first attempt, clarify misconceptions respectfully. Alternate the order of the two weight settings across participants to reduce simple order effects.

Analysis plan: report actual n, per-task counts in all three completion categories plus skips, median and range of non-skipped ratings with their denominator, and recurring misunderstandings with counts. Report disagreements and assistance. Avoid percentages alone with small n, significance tests, accuracy claims and invented quotations. Feed specific observed problems back to the relevant module owner.

This protocol adapts explanation meaningfulness/accuracy/limits from [phillips-2021-explainability](https://doi.org/10.6028/NIST.IR.8312) and task observation/neutral facilitation from [moran-rosala-2026-usability](https://www.nngroup.com/articles/usability-testing-101/). The site runs a fixed scoring rule; citing explainability principles does not imply a deployed AI model or validated explanation quality.

## Source coverage and limitations

The reference list now contains 11 registry entries representing 10 distinct substantive works/URLs: AACT (two entries counted once), Tasneem, Turner, Heidari, Robertson/Zaragoza, Tintarev/Masthoff, GRADE baseline, Zhang et al., Phillips et al., and Moran/Rosala. These cover provenance, reporting/representation, retrieval/explanation and usability. The 981 trial-record citations are additional and excluded from this count. Both new references are in the public registry and the data-build reference list so refreshing data retains them. They become visible on the public site only after review, merge and deployment.

Limitations: no independent relevance judgments, observed users or clinical validation; a hand-selected query set; coarse token-prefix relevance with frequent ties; ID order resolving ties rather than independent relevance evidence; arbitrary team-chosen weights and ten-year recency window; top-five overlap ignoring within-list order and the full tail; reporting presence not quality, demographic balance or intersectional representation. Different demographic labels and denominators remain incompatible for pooling. A complete rule-based registry extract is not representative of all research or people with diabetes.

## Release verification boundary

The public site and both JSON endpoints returned HTTP 200. The deployed trials JSON matches the evaluated checkout byte-for-byte. The deployed sources registry still contains 990 entries; the local revision contains 992 with the two new references. Public browser checks without a team login covered loaded data, a five-study search, ranking explanations, selecting three studies, a disabled fourth selection, persistence into an unmatched search, removal, restoring all results and keyboard adjustment of recency (effective weights updated). Separate demographic tables and missing/denominator labels were visible. This is a focused desktop smoke check, not a full accessibility or mobile audit. Existing handoff reports earlier narrow-screen checks; those were not independently repeated here.

Leena still owns the missing automated comparison interaction tests. Their absence remains a testing gap even though the manual flows above worked. The public site includes limitations, a dated-archive plan and the existing AI-assisted-development disclosure. A team-designated maintenance/grading contact and final disclosure approval remain unverified. No release-ready, human-reviewed, recorded, outreach-complete or submitted claim is made. GitHub CLI has no authenticated account in this environment, so the branch is prepared locally; opening a PR remains a publication step.

Fresh local clone verification: `npm ci`, typecheck, all 63 tests (six files), production build and `npm run evaluate` passed. Production preview and both base-path JSON endpoints returned HTTP 200. This verifies the committed source in an isolated local checkout; it is not evidence of a pushed branch or updated public deployment.
