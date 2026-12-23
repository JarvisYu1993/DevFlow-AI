// Run against the Nitro node preset without opening a TCP listener.
import assert from 'node:assert/strict'
import '../../.output/server/index.mjs'
const raw = (url, opts = {}) => globalThis.$fetch.raw(url, { ignoreResponseError: true, ...opts })
for (const [path, content] of [
  ['/', '開發藍圖'],
  ['/dashboard', 'RoomBook'],
  ['/settings', 'fixture-v1'],
]) {
  const r = await raw(path)
  assert.equal(r.status, 200)
  assert.ok(r._data.includes(content), path)
  console.log(path, 'SSR OK')
}
for (const [mode, status, count] of [
  ['normal', 200, 3],
  ['empty', 200, 0],
  ['error', 503],
  ['slow', 200, 3],
  ['other', 422],
]) {
  const r = await raw('/api/v1/dashboard?scenario=' + mode)
  assert.equal(r.status, status)
  if (status === 200) assert.equal(r._data.data.totalProjects, count)
  else assert.ok(r._data.error.code)
}
const url = '/api/v1/settings'
const headers = { 'X-DevFlow-Mock': '1', 'content-type': 'application/json' }
const save = (body) => raw(url, { method: 'PATCH', headers, body })
assert.equal((await raw(url, { method: 'PATCH', body: { locale: 'en' } })).status, 403)
assert.equal((await save({ provider: 'anthropic' })).status, 422)
assert.equal((await save({ extra: 'x' })).status, 422)
const response = await save({ locale: 'en', theme: 'light', detail: 'brief' })
assert.equal(response.status, 200)
const cookie = response.headers.get('set-cookie').split(';')[0]
const opts = { headers: { cookie } }
assert.equal((await raw(url, opts))._data.data.detail, 'brief')
assert.equal((await raw(url))._data.data.locale, 'zh-TW')
assert.match((await raw('/settings', opts))._data, /<h1>Settings<\/h1>/)
console.log('dashboard scenarios and isolated preferences OK')
