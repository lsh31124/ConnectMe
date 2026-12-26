import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import devProxy from './devProxy.js'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: devProxy,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    globals: true,
  },
})