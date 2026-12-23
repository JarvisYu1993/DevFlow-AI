import { preferences, patch } from '../../../shared/contracts/mock'
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  if (
    Object.keys(getQuery(event)).length ||
    getHeader(event, 'x-devflow-mock') !== '1' ||
    getHeader(event, 'content-type')?.split(';')[0] !== 'application/json'
  )
    return mockError(event, 403)
  const raw = await readRawBody(event)
  if (!raw || raw.length > 1024) return mockError(event, raw ? 413 : 400)
  let input: unknown
  try {
    input = JSON.parse(raw)
  } catch {
    return mockError(event, 400)
  }
  const result = patch.safeParse(input)
  if (!result.success) return mockError(event)
  const next = preferences.parse({ ...readPrefs(event), ...result.data })
  setCookie(event, 'df-demo', JSON.stringify(next), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 2592000,
  })
  return mockResult(preferences, next)
})
