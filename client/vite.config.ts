import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  envDir: "../",
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
        ws: true,
      }
    },
    hmr: {
      clientPort: 443,
    },
    allowedHosts: ["cholesterol-bytes-specialists-traditions.trycloudflare.com"]
  }
});
