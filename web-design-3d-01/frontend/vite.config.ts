import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// Backend local; se puede apuntar a otro con VITE_DEV_API_TARGET.
const API_LOCAL = process.env.VITE_DEV_API_TARGET || 'http://localhost:5011'

export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    host: 'localhost',
    port: 5180,
    // Mismo origen para /api: sin CORS en local.
    proxy: { '/api': { target: API_LOCAL } },
  },
  build: {
    chunkSizeWarningLimit: 1200,
  },
})
