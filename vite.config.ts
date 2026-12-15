import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // נתיבים יחסיים: האתר עובד גם ב-GitHub Pages (תחת /Linka/) וגם ב-Firebase Hosting
  base: './',
  build: {
    // ספריית Firebase גדולה ונטענת רק כשמחברים Firebase
    chunkSizeWarningLimit: 700,
  },
})
