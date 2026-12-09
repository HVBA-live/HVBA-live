import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    proxy: {
      "/just-api": {
        target: "https://dossier.just.fgov.be",
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(/^\/just-api/, "/cgi-main/ajax-request-json.pl"),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "application/json, text/javascript, */*; q=0.01",
          "Accept-Language": "nl-BE,nl;q=0.9,en;q=0.8",
          Referer: "https://dossier.just.fgov.be/",
          "X-Requested-With": "XMLHttpRequest",
        },
      },
    },
  },
})
