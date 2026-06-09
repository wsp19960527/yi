import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

const repoRoot = fileURLToPath(new URL('../..', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // 开发/构建直接走源码，避免 interpretation 未 build 时 dist/index.js 不存在
      '@ziweidoushu/interpretation': `${repoRoot}/packages/ziwei-interpretation/src/index.ts`,
    },
  },
  server: {
    port: 3000
  }
})
