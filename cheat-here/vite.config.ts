import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
   server: {
    port: 5173,
    proxy: {
      // Any request from the frontend starting with /api
      // gets forwarded to the Express server during development.
      // In production, you serve them from the same origin (see server/index.ts).
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
