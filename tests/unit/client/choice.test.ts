import { mount } from '@vue/test-utils'
import { it, expect } from 'vitest'
import ChoiceField from '../../../app/features/settings/ChoiceField.vue'
it('exposes choice state and emits the key rather than translated text', async () => {
  const w = mount(ChoiceField, {
    props: {
      label: 'Theme',
      items: [
        ['light', 'Light'],
        ['dark', 'Dark'],
      ],
      value: 'dark',
    },
  })
  expect(w.get('legend').text()).toBe('Theme')
  expect(w.get('[aria-pressed="true"]').text()).toBe('Dark')
  await w.get('button').trigger('click')
  expect(w.emitted('choose')).toEqual([['light']])
  await w.setProps({ value: 'light' })
  expect(w.get('[aria-pressed="true"]').text()).toBe('Light')
  w.unmount()
})
