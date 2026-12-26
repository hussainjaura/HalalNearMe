import react from '@vitejs/plugin-react'
// defineConfig comes from vitest/config now so the test block below is understood:
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // jsdom fakes a browser so react components can render in the tests:
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    // fixed api address for the tests so they never depend on what is in the real .env:
    env: { VITE_API_URL: 'http://api.test' },
    css: false,
  },
})
