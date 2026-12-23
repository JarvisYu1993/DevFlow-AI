<script setup lang="ts">
import { usePrefs } from '../features/settings/store'
import ChoiceField from '../features/settings/ChoiceField.vue'
import { preferences } from '../../shared/contracts/mock'
const s = usePrefs()
const { t } = s
</script>
<template>
  <div class="desk settings">
    <h1>{{ t('偏好設定', 'Settings') }}</h1>
    <p>{{ t('變更會自動儲存在此瀏覽器。', 'Changes are saved in this browser.') }}</p>
    <div v-if="s.models.length" :aria-busy="s.busy">
      <section class="panel">
        <h2>{{ t('工作區外觀', 'Workspace appearance') }}</h2>
        <ChoiceField
          :disabled="s.busy"
          :label="t('主題', 'Theme')"
          :value="s.prefs.theme"
          :items="[
            ['dark', t('深色', 'Dark')],
            ['light', t('淺色', 'Light')],
          ]"
          @choose="s.save({ theme: preferences.shape.theme.parse($event) })"
        />
        <ChoiceField
          :disabled="s.busy"
          :label="t('語言', 'Language')"
          :value="s.prefs.locale"
          :items="[
            ['zh-TW', '繁體中文'],
            ['en', 'English'],
          ]"
          @choose="s.save({ locale: preferences.shape.locale.parse($event) })"
        />
      </section>
      <section class="panel">
        <h2>{{ t('生成偏好', 'Generation preferences') }}</h2>
        <div class="row">
          {{ t('供應商與模型', 'Provider & model') }}<span>Mock · {{ s.prefs.model }}</span>
        </div>
        <p>
          {{
            t(
              '目前僅提供模擬模型。Anthropic 預計於 Phase 4 串接。',
              'Only mock data is available. Anthropic is planned for Phase 4.',
            )
          }}
        </p>
        <ChoiceField
          :disabled="s.busy"
          :label="t('詳細程度（僅儲存偏好）', 'Detail level (preference only)')"
          :value="s.prefs.detail"
          :items="[
            ['brief', t('精簡', 'Brief')],
            ['standard', t('標準', 'Standard')],
            ['detailed', t('詳細', 'Detailed')],
          ]"
          @choose="s.save({ detail: preferences.shape.detail.parse($event) })"
        />
        <div class="row">{{ t('本月模擬用量', 'Monthly mock usage') }}<span>0 tokens · $0.00</span></div>
      </section>
    </div>
  </div>
</template>
