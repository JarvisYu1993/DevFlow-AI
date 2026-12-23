import { dashboard, scenario } from '../../../shared/contracts/mock'
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const result = scenario.safeParse(getQuery(event))
  if (!result.success) return mockError(event)
  const mode = result.data.scenario
  if (mode === 'error') return mockError(event, 503)
  if (mode === 'slow') await new Promise((resolve) => setTimeout(resolve, 1200))
  return mockResult(dashboard, fixture(mode === 'empty'))
})
