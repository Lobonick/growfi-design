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
    // Dos páginas: el recorrido (index) y la sala con modelos reales (sala)
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        sala: fileURLToPath(new URL('./sala.html', import.meta.url)),
      },
    },
  },
})
