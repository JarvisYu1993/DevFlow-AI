import {
  envelope,
  preferences,
  settings,
  dashboard,
  scenario,
  patch,
  type Prefs,
} from '../../shared/contracts/mock'
export function useApi() {
  const request = useRequestFetch()
  return {
    async settings() {
      return envelope(settings).parse(await request<unknown>('/api/v1/settings')).data
    },
    async save(value: Partial<Prefs>) {
      return envelope(preferences).parse(
        await request<unknown>('/api/v1/settings', {
          method: 'PATCH',
          headers: { 'X-DevFlow-Mock': '1' },
          body: patch.parse(value),
        }),
      ).data
    },
    async dashboard(mode: string, signal: AbortSignal) {
      return envelope(dashboard).parse(
        await request<unknown>('/api/v1/dashboard', {
          query: scenario.parse({ scenario: mode }),
          signal,
        }),
      ).data
    },
  }
}
