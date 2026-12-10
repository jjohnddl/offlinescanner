import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    host: true,
    // Allow the Arena preview host (and any *.e2b.app subdomain)
    allowedHosts: ['.e2b.app'],
  },
  preview: {
    host: true,
    allowedHosts: ['.e2b.app'],
  },
})
