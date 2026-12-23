import { settings } from '../../../shared/contracts/mock'
export default defineEventHandler((event) => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  if (Object.keys(getQuery(event)).length) return mockError(event)
  return mockResult(settings, { ...readPrefs(event), availableModels: ['fixture-v1'] })
})
