import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // ספריית Firebase גדולה ונטענת רק כשמחברים Firebase
    chunkSizeWarningLimit: 700,
  },
})
