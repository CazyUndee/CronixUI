import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const websiteNodeModules = path.resolve(__dirname, 'node_modules')

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@cronixui/react': path.resolve(__dirname, '../packages/react/src/index.ts'),
      '@cronixui/web': path.resolve(__dirname, '../packages/web/dist'),
      // Pin React to the website's own install so imports from the
      // aliased packages/react source resolve correctly on CI.
      react: path.resolve(websiteNodeModules, 'react'),
      'react-dom': path.resolve(websiteNodeModules, 'react-dom'),
      'react/jsx-runtime': path.resolve(websiteNodeModules, 'react/jsx-runtime.js'),
      'react/jsx-dev-runtime': path.resolve(websiteNodeModules, 'react/jsx-dev-runtime.js'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Vendor chunking (cycle 69): site code and framework code have
        // different change frequencies. Without this, every content tweak
        // re-ships a 228KB bundle and visitors re-download react-dom
        // (181KB) on each deploy. With split chunks, returning visitors
        // keep cached vendor bundles and fetch only app changes.
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom')) return 'vendor-react-dom'
            if (/[/]react[/]|react-/.test(id)) return 'vendor-react'
            if (id.includes('reactrouter') || id.includes('@remix-run')) return 'vendor-router'
          }
        },
      },
    },
  },
})
