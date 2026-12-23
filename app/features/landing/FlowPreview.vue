<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePrefs } from '../settings/store'
const { t } = usePrefs()
const selected = ref(0)
const agents = computed(() => [
  [
    'PM',
    'i-lucide-file-text',
    t('產品需求文件', 'Product requirements'),
    t(
      '打造一套會議室預約系統，讓團隊快速找到可用空間，避免重複預約。',
      'Help teams find available rooms and avoid double bookings.',
    ),
    t('核心需求', 'Core requirements'),
    t('依日期、人數篩選可用會議室', 'Filter rooms by date and capacity'),
    t('即時檢查預約時段衝突', 'Check for scheduling conflicts'),
    t('支援預約取消與通知', 'Notify attendees on cancellation'),
  ],
  [
    'Architect',
    'i-lucide-layers',
    t('系統架構', 'System architecture'),
    t(
      '由伺服器統一檢查時間區間，避免不同裝置同時預約。',
      'Validate time intervals on the server to handle concurrent bookings.',
    ),
    t('技術選型', 'Technology'),
    'Nuxt 4 · Vue 3',
    'Nitro REST API',
    'PostgreSQL · Prisma',
  ],
  [
    'Frontend',
    'i-lucide-panels-top-left',
    t('前端規劃', 'Frontend plan'),
    t(
      '以週曆呈現空檔，衝突時保留使用者輸入。',
      'Show weekly availability and preserve input on conflict.',
    ),
    t('共用元件', 'Components'),
    'RoomFilter',
    'AvailabilityGrid',
    'BookingDialog',
  ],
  [
    'Backend',
    'i-lucide-database',
    t('後端規劃', 'Backend plan'),
    t(
      '檢查權限，使用交易建立預約，衝突時回傳 409。',
      'Authorize each request and return 409 on conflict.',
    ),
    'REST API',
    'GET /rooms',
    'POST /bookings',
    'DELETE /bookings/{id}',
  ],
  [
    'QA',
    'i-lucide-flask-conical',
    t('測試案例', 'Test cases'),
    t(
      '以同一間會議室已有 09:00–10:00 預約為前提。',
      'Given a booking from 09:00 to 10:00 in the same room.',
    ),
    t('驗收條件', 'Acceptance criteria'),
    '09:30–10:30 → 409',
    '10:00–11:00 → 201',
    '08:00–09:00 → 201',
  ],
  [
    'Reviewer',
    'i-lucide-shield-check',
    t('審查報告', 'Review report'),
    t(
      '上線前，核對權限、時間區間與併發案例。',
      'Review permissions, time boundaries and concurrency before release.',
    ),
    t('待確認', 'Checklist'),
    t('跨時區顯示', 'Timezone display'),
    t('取消權限', 'Cancellation policies'),
    t('同時送出兩筆預約', 'Simultaneous requests'),
  ],
])
const doc = computed(() => agents.value[selected.value]!)
</script>
<template>
  <section id="preview" class="preview">
    <div class="chrome">
      <div class="dots"><i /><i /><i /></div>
      <UIcon name="i-lucide-folder-closed" />RoomBook <span>/</span> {{ t('專案工作區', 'Workspace')
      }}<small class="badge">{{ t('模擬預覽', 'Mock preview') }}</small>
    </div>
    <div class="panes">
      <div class="agents">
        <h4>AI Agents</h4>
        <button
          v-for="(a, i) in agents"
          :key="a[0]"
          :aria-pressed="i === selected"
          @click="selected = i"
        >
          <UIcon :name="a[1]!" />{{ a[0] }} Agent<UIcon
            v-if="i <= selected"
            name="i-lucide-circle-check"
          />
        </button>
      </div>
      <article aria-live="polite">
        <div class="meta"><UIcon :name="doc[1]!" />{{ doc[0] }} Agent <span>·</span> v1.0</div>
        <h2>{{ doc[2] }}{{ selected === 0 ? ' (PRD)' : '' }}</h2>
        <p>{{ doc[3] }}</p>
        <h3>{{ doc[4] }}</h3>
        <div v-for="line in doc.slice(5)" :key="line" class="line">
          <UIcon name="i-lucide-check" />{{ line }}
        </div>
      </article>
      <div class="timeline">
        <h4>
          <UIcon name="i-lucide-activity" />{{ t('執行進度', 'Run progress') }}
          <span>{{ selected + 1 }}/6</span>
        </h4>
        <div class="track"><div :style="{ width: ((selected + 1) / 6) * 100 + '%' }" /></div>
        <div v-for="(a, i) in agents" :key="a[0]" class="step" :class="{ done: i <= selected }">
          <UIcon :name="i <= selected ? 'i-lucide-circle-check' : 'i-lucide-circle-dashed'" />{{ a[0] }}
          <span>{{ i <= selected ? t('已完成', 'Done') : t('等待中', 'Queued') }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
