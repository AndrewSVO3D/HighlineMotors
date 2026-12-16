import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The ASP.NET backend (dotnet run / Rider) listens on http://127.0.0.1:5000.
// Use 127.0.0.1, not localhost: on a Mac, AirPlay Receiver also grabs port 5000 on localhost.
const backend = process.env.HIGHLINE_API ?? 'http://127.0.0.1:5000'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5287,
    // the browser calls /api/... on the Vite server, and Vite passes it to the backend:
    // same origin for the browser, so no CORS setup is needed
    proxy: {
      '/api': backend,
    },
  },
})
