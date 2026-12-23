<script setup lang="ts">
import { useDashboard } from '../features/dashboard/useDashboard'
import { usePrefs } from '../features/settings/store'
const { t } = usePrefs()
const { mode, data, status, retry } = useDashboard()
const events = computed<Record<string, string>>(() => ({
  prd: t('需求文件範例', 'Sample PRD'),
  architecture: t('架構草案', 'Architecture draft'),
  draft: t('建立草稿', 'Draft created'),
}))
const metrics = computed(
  () =>
    [
      [t('全部專案', 'Projects'), data.value?.totalProjects, 'i-lucide-folder'],
      [t('進行中', 'Active'), data.value?.activeProjects, 'i-lucide-activity'],
      [t('生成文件', 'Documents'), data.value?.generatedDocuments, 'i-lucide-files'],
      [t('完成任務', 'Tasks done'), data.value?.completedTasks, 'i-lucide-circle-check'],
      ['AI Tokens', data.value?.usage.inputTokens, 'i-lucide-sparkles'],
    ] as const,
)
</script>
<template>
  <div class="desk">
    <h1>{{ t('儀表板', 'Dashboard') }}</h1>
    <div class="tools">
      <label
        >{{ t('模擬情境', 'Demo scenario') }}
        <select v-model="mode">
          <option value="normal">{{ t('標準', 'Normal') }}</option>
          <option value="empty">{{ t('空白', 'Empty') }}</option>
          <option value="slow">{{ t('延遲', 'Slow') }}</option>
          <option value="error">{{ t('錯誤', 'Error') }}</option>
        </select></label
      >
      <NuxtLink to="/#preview" class="btn small primary"
        >{{ t('探索範例', 'Explore demo') }} <UIcon name="i-lucide-arrow-right"
      /></NuxtLink>
    </div>
    <p>
      {{
        t(
          '僅顯示模擬資料。建立與管理專案將於 Phase 2 開放。',
          'Sample data only. Project management is planned for Phase 2.',
        )
      }}
    </p>
    <div v-if="status === 'pending'" role="status" class="skeleton">{{ t('載入中…', 'Loading…') }}</div>
    <div v-else-if="status === 'error'" role="alert" class="panel">
      {{ t('資料暫時無法載入。', 'Data unavailable.') }}
      <button class="btn small" @click="retry">{{ t('重試', 'Retry') }}</button>
    </div>
    <template v-else-if="data">
      <div class="metrics">
        <div v-for="[name, value, icon] of metrics" :key="name">
          <UIcon :name="icon" />{{ name }}<strong>{{ value }}</strong>
        </div>
      </div>
      <div v-if="!data.recentProjects.length" class="panel">
        {{ t('尚無專案', 'No projects yet') }}
        <button class="btn small" @click="mode = 'normal'">{{ t('載入範例', 'Load sample') }}</button>
      </div>
      <div v-else class="cols">
        <section class="panel">
          <h2>{{ t('最近專案', 'Recent projects') }}</h2>
          <div v-for="p of data.recentProjects" :key="p.id" class="row">
            <UIcon name="i-lucide-folder" />{{ p.name
            }}<span>{{ p.status === 'active' ? t('進行中', 'Active') : t('草稿', 'Draft') }}</span>
          </div>
        </section>
        <section class="panel">
          <h2>{{ t('近期 AI 活動', 'Recent AI activity') }}</h2>
          <div v-for="a of data.activities" :key="a.event" class="row">
            <UIcon name="i-lucide-sparkles" />{{ a.summary }} · {{ events[a.event]
            }}<span>{{ a.createdAt.slice(5, 10) }}</span>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
