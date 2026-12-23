import { test, expect } from '@playwright/test'
test('preview, navigation and preferences', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('開發藍圖')
  await page.getByRole('button', { name: 'QA Agent' }).click()
  await expect(page.locator('article')).toContainText('409')
  await page.keyboard.press('Meta+k')
  await page.getByRole('dialog').getByText('偏好設定').click()
  await page.getByRole('button', { name: '淺色' }).click()
  await expect(page.locator('html')).toHaveClass(/light/)
  await page.getByText('English', { exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Settings')
  await expect(page.locator('html')).toHaveClass(/light/)
})
test('mobile and recovery', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 })
  await page.goto('/')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.getByText('開始體驗').click()
  const mode = page.locator('select')
  await mode.selectOption('empty')
  await expect(page.getByText('尚無專案', { exact: false }).last()).toBeVisible()
  await mode.selectOption('slow')
  await expect(page.locator('.skeleton')).toBeVisible()
  await mode.selectOption('error')
  await page.getByText('重試').click()
  await expect(page.getByText('RoomBook', { exact: true })).toBeVisible()
})
test('reject invalid input', async ({ request }) => {
  expect((await request.get('/api/v1/dashboard?scenario=x')).status()).toBe(422)
  expect(
    (
      await request.patch('/api/v1/settings', {
        data: { provider: 'anthropic' },
        headers: { 'X-DevFlow-Mock': '1' },
      })
    ).status(),
  ).toBe(422)
})
