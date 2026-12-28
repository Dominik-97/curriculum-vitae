/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import { createServer, type Plugin, type ViteDevServer } from 'vite'
import path from 'node:path'

function staticCV(mode: string): Plugin {
  let renderer: Promise<ViteDevServer> | undefined
  return {
    name: 'static-cv',
    transformIndexHtml: {
      // Render before Vite processes the HTML so it fingerprints the font preloads.
      order: 'pre',
      async handler(html, { path, server }) {
        const vite = server ?? await (renderer ??= createServer({
          configFile: false,
          mode,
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

// Inline the small, minified first-party bundles after Vite fingerprints
// font URLs. Leave independent scripts such as analytics untouched.
function inlinePageAssets(): Plugin {
  return {
    name: 'inline-cv-assets',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const styled = html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/g, (link, file) => {
          const css = bundle?.[file]
          return css?.type === 'asset' ? `<style>${css.source}</style>` : link
        })
        return styled.replace(/<script type="module"[^>]*src="\/([^"]+)"[^>]*><\/script>/g, (tag, file) => {
          const js = bundle?.[file]
          if (js?.type !== 'chunk' || js.imports.length || js.dynamicImports.length) return tag
          return `<script type="module">${js.code.replace(/<\/script/gi, '<\\/script')}</script>`
        })
      },
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [staticCV(mode), inlinePageAssets()],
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
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
}))
