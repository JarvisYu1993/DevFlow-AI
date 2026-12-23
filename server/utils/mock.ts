import { defaults, preferences, envelope, failure, dashboard } from '../../shared/contracts/mock'
import type { H3Event } from 'h3'
import type { z } from 'zod'
export function mockResult<T extends z.ZodType>(schema: T, data: unknown) {
  return envelope(schema).parse({ data, meta: { requestId: crypto.randomUUID() } })
}
export function mockError(event: H3Event, status = 422) {
  setResponseStatus(event, status)
  const retryable = status === 503
  return failure.parse({
    meta: { requestId: crypto.randomUUID() },
    error: {
      code: retryable ? 'MOCK_UNAVAILABLE' : 'INVALID_REQUEST',
      message: retryable ? 'Demo unavailable' : 'Invalid request',
      fields: {},
      retryable,
    },
  })
}
export function readPrefs(event: H3Event) {
  try {
    return preferences.parse(JSON.parse(getCookie(event, 'df-demo') || '{}'))
  } catch {
    return { ...defaults }
  }
}
export function fixture(empty: boolean) {
  const rows = empty ? [] : ['RoomBook', 'Incident Desk', 'ReadLater']
  const uuid = (i: number) => '31b82142-5b0a-48c3-90ae-' + String(i).padStart(12, '0')
  const date = (i: number) => new Date(Date.UTC(2026, 11, 22 - i, 6, 30)).toISOString()
  return dashboard.parse({
    totalProjects: rows.length,
    activeProjects: empty ? 0 : 2,
    generatedDocuments: empty ? 0 : 12,
    completedTasks: empty ? 0 : 18,
    usage: { settlement: 'mock', inputTokens: 0, outputTokens: 0, costUsd: '0' },
    recentProjects: rows.map((name, i) => ({
      name,
      id: uuid(i),
      ownerId: uuid(9),
      requirementId: uuid(i + 4),
      role: 'owner',
      revision: 1,
      status: i === 2 ? 'draft' : 'active',
      createdAt: date(i),
      updatedAt: date(i),
      requirement: {
        description: ['Schedule rooms', 'Manage incidents', 'Save reading lists'][i],
        audience: 'Developers',
        productType: 'web',
        complexity: 'medium',
        stack: ['Nuxt', 'Vue'],
      },
    })),
    activities: rows.map((summary, i) => ({
      event: ['prd', 'architecture', 'draft'][i],
      summary,
      createdAt: date(i),
    })),
  })
}
