import { z } from 'zod'
const count = z.int().nonnegative()
const stamp = z.iso.datetime()
const id = z.uuid()
export const preferences = z.strictObject({
  provider: z.literal('mock'),
  model: z.literal('fixture-v1'),
  locale: z.enum(['zh-TW', 'en']),
  theme: z.enum(['dark', 'light']),
  detail: z.enum(['brief', 'standard', 'detailed']),
})
export type Prefs = z.infer<typeof preferences>
export const defaults: Prefs = {
  provider: 'mock',
  model: 'fixture-v1',
  locale: 'zh-TW',
  theme: 'dark',
  detail: 'standard',
}
export const patch = preferences.partial().refine((v) => Object.keys(v).length > 0)
export const settings = preferences.extend({
  availableModels: z.array(z.literal('fixture-v1')).length(1),
})
const label = (n: number) => z.string().trim().min(1).max(n)
export const project = z.strictObject({
  id,
  ownerId: id,
  requirementId: id,
  createdAt: stamp,
  updatedAt: stamp,
  revision: z.int().positive(),
  role: z.enum(['owner', 'editor', 'viewer']),
  name: label(100),
  status: z.enum(['active', 'draft', 'completed', 'archived']),
  requirement: z.strictObject({
    description: label(8000),
    audience: label(200),
    productType: z.enum(['web', 'mobile', 'api', 'internal', 'other']),
    complexity: z.enum(['low', 'medium', 'high']),
    stack: z.array(label(60)).max(20),
    extra: label(4000).optional(),
  }),
})
export const scenario = z.strictObject({
  scenario: z.enum(['normal', 'empty', 'slow', 'error']).default('normal'),
})
export const dashboard = z
  .strictObject({
    totalProjects: count,
    activeProjects: count,
    generatedDocuments: count,
    completedTasks: count,
    usage: z.strictObject({
      inputTokens: z.literal(0),
      outputTokens: z.literal(0),
      costUsd: z.literal('0'),
      settlement: z.literal('mock'),
    }),
    recentProjects: z.array(project).max(5),
    activities: z
      .array(
        z.strictObject({
          event: label(80),
          summary: label(250),
          createdAt: stamp,
          runId: id.optional(),
        }),
      )
      .max(5),
  })
  .refine((d) => d.activeProjects <= d.totalProjects && d.recentProjects.length <= d.totalProjects)
export const meta = z.strictObject({ requestId: id })
export const envelope = <S extends z.ZodType>(schema: S) => z.strictObject({ data: schema, meta })
export const failure = z.strictObject({
  error: z.strictObject({
    code: z.string(),
    message: z.string(),
    fields: z.strictObject({}),
    retryable: z.boolean(),
  }),
  meta,
})
