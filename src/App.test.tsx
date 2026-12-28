import { readFileSync } from 'node:fs'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { translations } from './i18n'
import { renderPage } from './render'

describe('static CV', () => {
  afterEach(() => vi.unstubAllEnvs())

  it.each(['', 'invalid', '123456789'])('only emits a numeric Facebook app ID (%s)', id => {
    vi.stubEnv('VITE_FACEBOOK_APP_ID', id)
    const html = renderPage('<!--metadata-->', 'en')
    const page = new DOMParser().parseFromString(html, 'text/html')
    const meta = page.querySelector('meta[property="fb:app_id"]')
    expect(meta?.getAttribute('content')).toBe(id === '123456789' ? id : undefined)
  })

  it.each(['en', 'cs'] as const)('renders the complete %s CV without executing scripts', language => {
    const path = language === 'cs' ? '/cs/' : '/'
    const content = translations[language]
    const template = readFileSync(`.${path}index.html`, 'utf8')
    const html = renderPage(template, language)
    const page = new DOMParser().parseFromString(html, 'text/html')
    const url = `https://cv.dominik-97.cloud${path}`

    expect(page.documentElement.lang).toBe(language)
    expect(page.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(url)
    expect(page.querySelector('link[hreflang="en"]')?.getAttribute('href')).toBe('https://cv.dominik-97.cloud/')
    expect(page.querySelector('link[hreflang="cs"]')?.getAttribute('href')).toBe('https://cv.dominik-97.cloud/cs/')
    expect(page.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(url)
    const names = ['first_name', 'last_name'].map(field =>
      page.querySelector(`meta[property="profile:${field}"]`)?.getAttribute('content')
    )
    expect(names.join(' ')).toBe(content.header.name)
    expect(JSON.parse(page.querySelector('script[type="application/ld+json"]')!.textContent!).url).toBe(url)
    expect(page.querySelector('h1')?.textContent).toBe(content.header.name)
    expect(page.querySelector('a[aria-current="page"]')?.getAttribute('href')).toBe(path)
    const main = page.querySelector('main')!.textContent
    for (const paragraph of content.about.description) expect(main).toContain(paragraph)
    for (const job of content.experience.items) {
      expect(main).toContain(job.company)
      for (const bullet of job.description) expect(main).toContain(bullet)
    }
  })
})
