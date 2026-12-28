/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import { createServer, type Plugin, type ViteDevServer } from 'vite'
import path from 'node:path'

const define = { __BUILD_DATE__: JSON.stringify(new Date().toISOString()) }

function staticCV(mode: string): Plugin {
  let renderer: Promise<ViteDevServer> | undefined
  return {
    name: 'static-cv',
    transformIndexHtml: {
      // Render before Vite processes the HTML so it also fingerprints the portrait.
      order: 'pre',
      async handler(html, { path, server }) {
        const vite = server ?? await (renderer ??= createServer({
          configFile: false,
          mode,
          define,
          appType: 'custom',
          server: { middlewareMode: true, ws: false, watch: null },
          optimizeDeps: { noDiscovery: true },
        }))
        const { renderPage } = await vite.ssrLoadModule('/src/render.tsx')
        return renderPage(html, path === '/cs/index.html' ? 'cs' : 'en')
      },
    },
    async closeBundle() {
      await (await renderer)?.close()
    },
    handleHotUpdate({ file, modules, server }) {
      if (!file.startsWith(server.config.root + '/src/') || !modules.length) return
      if (!/\.(tsx?|json)$/.test(file)) return
      // Reload the whole React tree together so providers and consumers share a context.
      server.moduleGraph.invalidateAll()
      server.ws.send({ type: 'full-reload' })
      return []
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [staticCV(mode)],
  // React only runs on the server. The browser entry has no dependencies to prebundle.
  esbuild: { jsx: 'automatic' },
  optimizeDeps: { noDiscovery: true },
  server: {
    // macOS cloud storage can emit file events on reads without changing the source.
    watch: process.platform === 'darwin' ? { usePolling: true, interval: 400 } : {},
  },
  appType: 'mpa',
  build: {
    rollupOptions: { input: ['index.html', 'cs/index.html'] },
    modulePreload: { polyfill: false },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: '/',
  define,
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
}))
