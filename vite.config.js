import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react-swc'
import localRecordings from './scripts/recordings-vite.js'

export default defineConfig({
  plugins: [react(), tailwindcss(), localRecordings()],
  publicDir: 'public',
})
