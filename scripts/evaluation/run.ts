import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { rankDataset } from '../../src/ranking.ts'
import { validateDataset, validateSources } from '../../src/data/validate.ts'
import { compareRankings } from './metrics.ts'

const root = fileURLToPath(new URL('../../', import.meta.url))
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')
const sha = (text: string) => createHash('sha256').update(text).digest('hex')
const trialBytes = read('public/data/trials.json')
const sourceBytes = read('public/data/sources.json')
const registry = validateSources(JSON.parse(sourceBytes))
const dataset = validateDataset(JSON.parse(trialBytes), registry)
const fixtureBytes = read('scripts/evaluation/queries.json')
const fixture = JSON.parse(fixtureBytes)
const tracked = ['src/ranking.ts', 'src/search.ts', 'scripts/evaluation/run.ts', 'scripts/evaluation/metrics.ts']
const hashes = Object.fromEntries(tracked.map(path => [path, sha(read(path))]))
const results = fixture.queries.flatMap((q: { id: string; query: string; purpose: string }) => {
  const baseline = rankDataset(dataset, q.query, { relevance: 1, recency: 0, completeness: 0 })
  return fixture.scenarios.map((s: { id: string; weights: { relevance: number; recency: number; completeness: number } }) => {
    const ranked = rankDataset(dataset, q.query, s.weights)
    return { queryId: q.id, query: q.query, scenario: s.id, requestedWeights: s.weights,
      effectiveWeights: ranked[0]?.normalizedWeights ?? null, candidates: baseline.length,
      ...compareRankings(baseline, ranked) }
  })
})
const report = {
  baselineCommit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  note: 'Commit identifies checkout HEAD, including any local edits separately fingerprinted below. No human feedback or accuracy labels.',
  snapshotDate: dataset.snapshotDate, studies: dataset.studies.length,
  sha256: { trials: sha(trialBytes), sources: sha(sourceBytes), queries: sha(fixtureBytes), ...hashes },
  design: fixture.design, results,
}
const outputFlag = process.argv.indexOf('--output')
if (outputFlag >= 0) {
  const path = process.argv[outputFlag + 1]
  if (!path) throw new Error('--output requires an existing-directory destination')
  writeFileSync(resolve(path), JSON.stringify(report, null, 2) + '\n')
}
console.log(`Snapshot ${report.snapshotDate}; ${report.studies} studies; HEAD ${report.baselineCommit}`)
console.log('query | scenario | candidates | k | overlap | mean relevance | mean recency | mean reporting')
for (const r of results) {
  const f = (v: number | null | undefined) => v == null ? 'NA' : v.toFixed(3)
  console.log(`${r.queryId} | ${r.scenario} | ${r.candidates} | ${r.k} | ${f(r.overlap)} | ${f(r.weightedMeans?.relevance)} | ${f(r.weightedMeans?.recency)} | ${f(r.weightedMeans?.completeness)}`)
}
