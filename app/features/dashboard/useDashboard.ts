import { useApi } from '../../lib/api'
export function useDashboard() {
  const mode = ref('normal')
  const api = useApi()
  const { data, status, refresh } = useAsyncData(
    'dashboard',
    (_app, { signal }) => api.dashboard(mode.value, signal),
    { watch: [mode] },
  )
  function retry() {
    if (mode.value === 'error') mode.value = 'normal'
    else return refresh()
  }
  return { mode, data, status, retry }
}
