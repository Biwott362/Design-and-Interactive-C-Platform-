import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendUrl = env.VITE_BACKEND_URL || 'http://127.0.0.1:5000'

  return {
    plugins: [react()],
    server: {
      port: 5173,
      // Forward /api requests to Flask during development so no CORS setup is needed.
      proxy: {
        '/api': { target: backendUrl, changeOrigin: true },
      },
    },
  }
})
