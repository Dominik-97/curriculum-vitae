import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { translations } from './i18n'
import { renderPage } from './render'

describe('static CV', () => {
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
