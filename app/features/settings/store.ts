import { defineStore } from 'pinia'
import { defaults, type Prefs } from '../../../shared/contracts/mock'
import { useApi } from '../../lib/api'
export const usePrefs = defineStore('prefs', () => {
  const prefs = ref({ ...defaults })
  const models = ref<string[]>([])
  const busy = ref(false)
  const api = useApi()
  const toast = useToast()
  function t(zh: string, en: string) {
    return prefs.value.locale === 'en' ? en : zh
  }
  async function load() {
    const { availableModels, ...value } = await api.settings()
    models.value = availableModels
    prefs.value = value
    return true
  }
  async function save(input: Partial<Prefs>) {
    if (busy.value) return
    busy.value = true
    try {
      prefs.value = await api.save(input)
      toast.add({ title: t('偏好設定已儲存', 'Preferences saved'), duration: 1800 })
    } catch {
      toast.add({ title: t('儲存失敗，請重試', 'Save failed. Try again.'), color: 'error' })
    } finally {
      busy.value = false
    }
  }
  function theme() {
    return save({ theme: prefs.value.theme === 'dark' ? 'light' : 'dark' })
  }
  function language() {
    return save({ locale: prefs.value.locale === 'en' ? 'zh-TW' : 'en' })
  }
  return { prefs, models, busy, t, theme, language, load, save }
})
