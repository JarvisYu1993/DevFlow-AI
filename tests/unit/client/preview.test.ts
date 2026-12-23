import { mount } from '@vue/test-utils'
import { it, expect, vi } from 'vitest'
import FlowPreview from '../../../app/features/landing/FlowPreview.vue'
vi.mock('../../../app/features/settings/store', () => ({ usePrefs: () => ({ t: (zh: string) => zh }) }))
it('changes the visible artifact and progress for all six preview roles', async () => {
  const w = mount(FlowPreview, { global: { stubs: { UIcon: true } } })
  const roles = w.findAll('button')
  expect(roles).toHaveLength(6)
  const matches = ['產品需求文件', '系統架構', '前端規劃', '後端規劃', '測試案例', '審查報告']
  for (const [index, role] of roles.entries()) {
    await role.trigger('click')
    expect(w.get('article').text()).toContain(matches[index])
    expect(w.findAll('button[aria-pressed=true]')).toHaveLength(1)
    expect(w.findAll('.step.done')).toHaveLength(index + 1)
  }
  w.unmount()
})
