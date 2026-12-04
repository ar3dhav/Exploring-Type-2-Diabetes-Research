import { describe, expect, it } from 'vitest'
import type { RankingResult } from '../../src/ranking.ts'
import { compareRankings } from './metrics.ts'
const row = (id: string, c: number | null = 0.5) => ({ study: { nctId: id }, score: 1,
  components: { relevance: 1, recency: 0.25, completeness: c } }) as RankingResult

describe('evaluation metrics', () => {
  it('skips division when there are no candidates', () => {
    expect(compareRankings([], [])).toMatchObject({ status: 'no candidates', k: 0, overlap: null, weightedMeans: null })
  })
  it('caps k, reports membership overlap and signed movement', () => {
    const rows = ['a','b','c','d','e','f'].map(id => row(id))
    const result = compareRankings(rows, [...rows].reverse())
    expect(result.k).toBe(5)
    expect(result.overlap).toBe(0.8)
    expect(result.top[0]).toMatchObject({ nctId: 'f', baselineRank: 6, rank: 1, movement: 5 })
  })
  it('uses the actual small candidate count and preserves unavailable reporting', () => {
    const rows = [row('a', null), row('b', null)]
    expect(compareRankings(rows, rows)).toMatchObject({ k: 2, overlap: 1, weightedMeans: { completeness: null } })
  })
  it('rejects changed candidates and duplicates', () => {
    expect(() => compareRankings([row('a')], [row('b')])).toThrow()
    expect(() => compareRankings([row('a'),row('b')], [row('a'),row('a')])).toThrow()
  })
})
