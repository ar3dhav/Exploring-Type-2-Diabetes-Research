import type { RankingResult } from '../../src/ranking.ts'

/** Positive movement means the study moved toward rank 1. */
export function compareRankings(baseline: RankingResult[], ranked: RankingResult[]) {
  const baselineRanks = new Map(baseline.map((r, i) => [r.study.nctId, i + 1]))
  if (baselineRanks.size !== baseline.length || ranked.length !== baseline.length ||
      new Set(ranked.map(r => r.study.nctId)).size !== ranked.length ||
      ranked.some(r => !baselineRanks.has(r.study.nctId))) throw new Error('Candidate sets differ or contain duplicate IDs')
  const k = Math.min(5, baseline.length)
  if (!k) return { status: 'no candidates' as const, k: 0, overlap: null, baselineMeans: null, weightedMeans: null, top: [] }
  const baselineTop = new Set(baseline.slice(0, k).map(r => r.study.nctId))
  const means = (rows: RankingResult[]) => ({
    relevance: rows.reduce((s, r) => s + r.components.relevance, 0) / rows.length,
    recency: rows.reduce((s, r) => s + r.components.recency, 0) / rows.length,
    completeness: rows.some(r => r.components.completeness === null) ? null :
      rows.reduce((s, r) => s + r.components.completeness!, 0) / rows.length,
  })
  return {
    status: 'measured' as const, k,
    overlap: ranked.slice(0, k).filter(r => baselineTop.has(r.study.nctId)).length / k,
    baselineMeans: means(baseline.slice(0, k)), weightedMeans: means(ranked.slice(0, k)),
    top: ranked.slice(0, k).map((r, i) => ({ nctId: r.study.nctId, rank: i + 1,
      baselineRank: baselineRanks.get(r.study.nctId)!, movement: baselineRanks.get(r.study.nctId)! - i - 1,
      score: r.score, components: r.components })),
  }
}
