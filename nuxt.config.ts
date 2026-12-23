export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxt/ui', '@pinia/nuxt', '@nuxt/eslint'],
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  ui: { fonts: false, colorMode: false },
  icon: { provider: 'none', clientBundle: { scan: true } },
  typescript: { strict: true },
  app: { head: { title: 'DevFlow AI' } },
})
