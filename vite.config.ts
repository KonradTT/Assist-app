import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    // The EcoID Test client used for local development has
    // http://localhost:7070/oidc-callback registered as its redirect URI
    // (same port the Assist admin SPA and CLI use).
    port: 7070,
  },
})
