import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Deployed to https://<user>.github.io/souqna-marketplace/
export default defineConfig({
  plugins: [react()],
  base: '/souqna-marketplace/',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: ['index.html', 'admin/index.html']
    }
  }
})
