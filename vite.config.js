import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served by Firebase Hosting at https://souqna-market.web.app/ (root path)
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
  preview: {
    allowedHosts: ['.manus.computer']
  },
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    sourcemap: false
  }
})
