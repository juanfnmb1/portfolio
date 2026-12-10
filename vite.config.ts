import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // './' makes every built file use relative paths, so the site works on a
  // GitHub Pages project URL (username.github.io/repo-name/) without needing
  // to know the repo name ahead of time.
  base: './',
})
