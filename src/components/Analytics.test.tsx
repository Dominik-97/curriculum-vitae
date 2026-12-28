import { afterEach, describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import Analytics from './Analytics'

describe('<Analytics />', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('omits the tracker unless both settings are present', () => {
    vi.stubEnv('VITE_UMAMI_SRC', 'https://analytics.example.org/script.js')
    vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '')
    expect(renderToStaticMarkup(<Analytics />)).toBe('')
    vi.stubEnv('VITE_UMAMI_WEBSITE_ID', 'website-id')
    expect(renderToStaticMarkup(<Analytics />)).toContain('data-website-id="website-id"')
  })
})
