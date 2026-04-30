import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0',
    port: 5000,
    strictPort: true,
    allowedHosts: true,
    proxy: {
      '/api/school/torrentialacademy': {
        target: 'http://localhost:8001',
        changeOrigin: false,
        headers: { host: 'torrentialacademy.edubase.replit.app' },
        rewrite: (path: string) => path.replace(/^\/api\/school\/torrentialacademy/, '/api'),
      },
      '/api': {
        target: 'http://localhost:8001',
        changeOrigin: true,
      },
      '/media': {
        target: 'http://localhost:8001',
        changeOrigin: true,
      },
      '/admin': {
        target: 'http://localhost:8001',
        changeOrigin: true,
      },
      '/school-cms': {
        target: 'http://localhost:8001',
        changeOrigin: true,
      },
      '/set-admin-schema': {
        target: 'http://localhost:8001',
        changeOrigin: true,
      },
      '/static': {
        target: 'http://localhost:8001',
        changeOrigin: true,
      },
    },
  },
})
