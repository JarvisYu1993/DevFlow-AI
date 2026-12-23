<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'
import { usePrefs } from './features/settings/store'
const store = usePrefs()
const { t } = store
const route = useRoute()
const home = computed(() => route.path === '/')
const collapsed = ref(false)
const modal = ref<HTMLDialogElement>()
const query = ref('')
const nav = computed(() => [
  { to: '/dashboard', icon: 'i-lucide-layout-dashboard', name: t('儀表板', 'Dashboard') },
  { to: '/settings', icon: 'i-lucide-settings', name: t('偏好設定', 'Settings') },
  { to: '/', icon: 'i-lucide-house', name: t('產品首頁', 'Home') },
])
const results = computed(() =>
  nav.value.filter((item) => item.name.toLowerCase().includes(query.value.trim().toLowerCase())),
)
function open() {
  query.value = ''
  modal.value?.showModal()
}
onKeyStroke(['k', 'K'], (e) => {
  if (e.metaKey || e.ctrlKey) {
    e.preventDefault()
    open()
  }
})
useHead(() => ({ htmlAttrs: { lang: store.prefs.locale, class: store.prefs.theme } }))
const { status, refresh } = await useAsyncData('preferences', () => store.load(), { deep: false })
</script>
<template>
  <UApp>
    <div class="shell" :class="{ inside: !home, collapsed }">
      <header>
        <div class="bar">
          <BrandMark />
          <nav v-if="home">
            <a href="#features">{{ t('核心功能', 'Features') }}</a>
            <a href="#workflow">{{ t('運作流程', 'Workflow') }}</a>
            <a href="#agents">{{ t('AI 代理', 'Agents') }}</a>
            <a href="#faq">{{ t('常見問題', 'FAQ') }}</a>
          </nav>
          <div class="actions">
            <button class="icon command" :aria-label="t('命令面板', 'Commands')" @click="open">
              <UIcon name="i-lucide-search" /><kbd>⌘ K</kbd>
            </button>
            <button
              class="icon"
              :disabled="store.busy"
              :aria-label="t('切換語言', 'Switch language')"
              @click="store.language"
            >
              <UIcon name="i-lucide-languages" />
            </button>
            <button
              class="icon"
              :disabled="store.busy"
              :aria-label="t('切換主題', 'Switch theme')"
              @click="store.theme"
            >
              <UIcon :name="store.prefs.theme === 'dark' ? 'i-lucide-sun' : 'i-lucide-moon'" />
            </button>
            <NuxtLink v-if="home" to="/dashboard" class="btn primary small"
              >{{ t('進入工作區', 'Workspace') }} <UIcon name="i-lucide-arrow-up-right"
            /></NuxtLink>
            <span v-else class="badge">Mock</span>
          </div>
        </div>
      </header>
      <div v-if="status === 'error'" role="alert" class="notice">
        {{ t('偏好載入失敗', 'Preferences unavailable') }}
        <button @click="refresh()">{{ t('重試', 'Retry') }}</button>
      </div>
      <div v-if="status === 'pending'" class="skeleton" />
      <div class="layout">
        <aside v-if="!home">
          <button
            class="icon collapse"
            :aria-label="t('收合側欄', 'Toggle sidebar')"
            :aria-expanded="!collapsed"
            @click="collapsed = !collapsed"
          >
            <UIcon name="i-lucide-panel-left" />
          </button>
          <NuxtLink v-for="n of nav" :key="n.to" :aria-label="n.name" :to="n.to"
            ><UIcon :name="n.icon" /><span>{{ n.name }}</span></NuxtLink
          >
        </aside>
        <main>
          <div v-if="!home" class="crumb">
            <NuxtLink to="/">DevFlow AI</NuxtLink> / {{ nav.find((n) => n.to === route.path)?.name }}
          </div>
          <NuxtPage />
        </main>
      </div>
      <dialog ref="modal" :aria-label="t('命令面板', 'Commands')" @click.self="modal?.close()">
        <div class="palette">
          <input
            v-model="query"
            autofocus
            :placeholder="t('搜尋頁面…', 'Search pages…')"
            :aria-label="t('搜尋', 'Search')"
            @keydown.enter="results[0] && (modal?.close(), navigateTo(results[0].to))"
          />
          <NuxtLink v-for="n of results" :key="n.to" :to="n.to" @click="modal?.close()"
            ><UIcon :name="n.icon" />{{ n.name }}</NuxtLink
          >
          <p v-if="!results.length">{{ t('找不到頁面', 'No matching pages') }}</p>
          <button @click="modal?.close()">{{ t('關閉', 'Close') }} · Esc</button>
        </div>
      </dialog>
    </div>
  </UApp>
</template>
