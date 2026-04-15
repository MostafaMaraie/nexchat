import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,   // Bind to 0.0.0.0 so other devices on the LAN can reach the dev server
    port: 5173,
    proxy: {
      // REST API calls: browser → Vite proxy (server-side) → localhost:5000
      // Using a relative VITE_API_URL ("/api") routes through here regardless of device IP
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Socket.IO WebSocket: same proxy trick for real-time connections
      '/socket.io': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
