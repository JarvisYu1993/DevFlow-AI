<script setup lang="ts">
import { usePrefs } from '../features/settings/store'
import FlowPreview from '../features/landing/FlowPreview.vue'
const { t } = usePrefs()
const sections = computed(() => [
  [
    'features',
    t('核心功能', 'Features'),
    t('從需求追溯到測試', 'Trace requirements to tests'),
    t(
      '把使用者故事、驗收條件與測試案例連在一起。透過文件版本，保留每次決策的依據。',
      'Connect stories to acceptance criteria and tests. Document versions preserve the reasoning behind each decision.',
    ),
  ],
  [
    'workflow',
    t('運作流程', 'Workflow'),
    t('在兩個關鍵點做決定', 'Two human checkpoints'),
    t(
      '輸入構想，確認需求後再展開架構與前後端規劃。完成測試設計與審查後，由你決定是否匯出。',
      'Describe your idea and approve requirements before technical planning. Review the test plan and findings before export.',
    ),
  ],
  [
    'agents',
    t('AI 代理', 'AI Agents'),
    t('六個角色，共用一份規格', 'Six roles, one specification'),
    t(
      'PM 定義範圍，架構師設計系統，前後端平行拆解任務，QA 設計測試，Reviewer 檢查缺口。',
      'PM defines scope, Architect designs the system, Frontend and Backend plan in parallel, QA designs tests and Reviewer checks for gaps.',
    ),
  ],
])
</script>
<template>
  <div class="landing">
    <section class="hero">
      <svg
        v-for="side in ['left', 'right']"
        :key="side"
        class="wires"
        :class="side"
        viewBox="0 0 380 350"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="currentColor" stroke-width="1.3">
          <path
            d="M0 40H85L150 105H240L280 145H330M0 80H80L150 150H210L245 185H298M0 110H50L150 210H260M0 267H80L112 235H186L216 265H305L365 325M0 302H82L124 260H166L196 290H266L325 349M0 191H74L95 212"
          />
        </g>
        <g fill="currentColor">
          <circle cx="330" cy="145" r="4" />
          <circle cx="298" cy="185" r="3" />
          <circle cx="260" cy="210" r="4" />
          <circle cx="95" cy="212" r="3" />
          <circle cx="240" cy="105" r="4" />
          <circle cx="305" cy="265" r="4" />
        </g>
      </svg>
      <div class="eyebrow">
        <UIcon name="i-lucide-sparkles" />{{ t('多代理 AI 開發工作區', 'Multi-agent AI workspace') }}
      </div>
      <h1>
        {{ t('從產品構想，', 'From idea to ') }}<span>{{ t('到開發藍圖', 'dev plan') }}</span>
      </h1>
      <p>
        {{
          t(
            '讓 6 位 AI Agent 協作分析需求、設計架構、拆解任務。',
            'Explore how six AI agents turn requirements into architecture and tasks.',
          )
        }}<br />{{ t('每個關鍵決策，都由你掌握。', 'You decide what moves forward.') }}
      </p>
      <div class="cta">
        <NuxtLink class="btn primary" to="/dashboard"
          >{{ t('開始體驗', 'Get started') }} <UIcon name="i-lucide-arrow-right" /></NuxtLink
        ><a href="#preview" class="btn"
          ><UIcon name="i-lucide-circle-play" />{{ t('互動預覽', 'Live preview') }}</a
        >
      </div>
    </section>
    <FlowPreview />
    <div class="explain">
      <section v-for="s of sections" :id="s[0]" :key="s[0]">
        <b>{{ s[1] }}</b>
        <div>
          <h2>{{ s[2] }}</h2>
          <p>{{ s[3] }}</p>
        </div>
      </section>
      <section id="faq">
        <b>{{ t('常見問題', 'FAQ') }}</b>
        <div>
          <details>
            <summary>{{ t('現在可以使用真實 AI 嗎？', 'Is live AI enabled?') }}</summary>
            <p>
              {{
                t(
                  '目前是互動展示，所有輸出均為預設範例，不會呼叫模型或計費。',
                  'This demo uses predefined examples. No model calls or charges.',
                )
              }}
            </p>
          </details>
          <details>
            <summary>{{ t('如何體驗不同角色？', 'How do I explore the agents?') }}</summary>
            <p>
              {{
                t(
                  '在預覽中點選角色，檢視 RoomBook 各階段產物。建立自己的專案將於 Phase 2 開放。',
                  'Select a role to preview RoomBook artifacts. Project creation is planned for Phase 2.',
                )
              }}
            </p>
          </details>
        </div>
      </section>
    </div>
  </div>
</template>
