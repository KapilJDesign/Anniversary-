import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // "/" for the dev server and Cloudflare. The GitHub Pages build sets VITE_BASE=./ so the site works from any folder.
  base: process.env.VITE_BASE ?? '/',
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // `host: true` lets you open the dev server on your phone via the Network URL.
  server: { host: true },
})
