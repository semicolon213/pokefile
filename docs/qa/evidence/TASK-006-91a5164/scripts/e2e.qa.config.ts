import { defineConfig } from '@playwright/test'
import original from './playwright.config'
export default defineConfig({
  ...original,
  use: { ...original.use, baseURL: 'http://127.0.0.1:4187/pokefile/' },
  webServer: {
    command: 'npm run build && npx vite preview --host 127.0.0.1 --port 4187 --strictPort',
    url: 'http://127.0.0.1:4187/pokefile/',
    reuseExistingServer: false,
    timeout: 120000,
  },
})
