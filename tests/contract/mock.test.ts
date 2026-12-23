import { describe, it, expect } from 'vitest'
import { dashboard, defaults, envelope, preferences, patch, scenario } from '../../shared/contracts/mock'
import { fixture, mockResult } from '../../server/utils/mock'
describe('Phase 1 contracts', () => {
  it('keeps sample data and real usage separate', () => {
    const sample = fixture(false)
    expect(sample.activeProjects).toBe(sample.recentProjects.filter((p) => p.status === 'active').length)
    expect(sample.usage).toEqual({ inputTokens: 0, outputTokens: 0, costUsd: '0', settlement: 'mock' })
    expect(() => dashboard.parse({ ...sample, usage: { ...sample.usage, inputTokens: 1 } })).toThrow()
  })
  it('does not mutate fixtures across requests', () => {
    const a = fixture(false)
    a.recentProjects.pop()
    expect(fixture(true).recentProjects).toEqual([])
    expect(fixture(false).recentProjects).toHaveLength(3)
  })
  it('rejects impossible dashboard totals', () => {
    expect(() => dashboard.parse({ ...fixture(false), totalProjects: 0 })).toThrow()
  })
  it('requires valid metadata and rejects unexpected fields', () => {
    const response = mockResult(preferences, defaults)
    expect(envelope(preferences).parse(response).data).toEqual(defaults)
    expect(() => envelope(preferences).parse({ ...response, secret: 'x' })).toThrow()
    expect(() => envelope(preferences).parse({ ...response, meta: {} })).toThrow()
  })
  it.each([
    {},
    { locale: 'de' },
    { provider: 'anthropic' },
    { model: 'live' },
    { apiKey: 'bad' },
    { theme: 'gray' },
  ])('rejects patch %j', (input) => {
    expect(patch.safeParse(input).success).toBe(false)
  })
  it('accepts supported partial settings', () => {
    expect(patch.parse({ theme: 'light' })).toEqual({ theme: 'light' })
  })
  it('restricts mock scenarios', () => {
    expect(scenario.parse({}).scenario).toBe('normal')
    expect(scenario.safeParse({ scenario: 'oops' }).success).toBe(false)
  })
})
