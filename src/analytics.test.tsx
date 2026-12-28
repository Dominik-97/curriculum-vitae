import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, waitFor } from '@testing-library/react'
import { renderWithLanguage } from './test/utils'
import { setupAnalytics } from './analytics'
import { setupClipboard, setupPrint } from './interactions'
import CVPage from './pages/CVPage'
import { translations } from './i18n'

function setup(language: 'en' | 'cs' = 'en') {
  document.documentElement.lang = language
  const { container } = renderWithLanguage(<CVPage />, language)
  const track = vi.fn()
  window.umami = { track }
  setupAnalytics()
  return { container, track }
}

afterEach(() => {
  delete window.umami
  document.documentElement.removeAttribute('lang')
  vi.restoreAllMocks()
})

describe('CV analytics', () => {
  it.each(['en', 'cs'] as const)('tracks links once without taking over navigation on %s', language => {
    const { container, track } = setup(language)
    const target = language === 'en' ? 'cs' : 'en'
    const links = [
      ['a[href$="cv_en.pdf"]', 'download-cv-en'],
      ['a[href$="cv_cz.pdf"]', 'download-cv-cs'],
      ['a[download][href$=".vcf"]', 'download-vcard'],
      ['a[href^="mailto:"]', 'click-email'],
      ['header a[href*="github.com"]', 'click-github'],
      ['footer a[href*="github.com"]', 'click-github'],
      ['footer a[href*="linkedin.com"]', 'click-linkedin'],
      [`a[hreflang="${target}"]`, 'switch-language'],
      [`a[hreflang="${language}"]`, ''],
    ]
    for (const [selector, name] of links) {
      const link = container.querySelector(selector)!
      // Stop jsdom navigating after the application's click handler ran.
      const clicked = new MouseEvent('click', { bubbles: true, cancelable: true })
      const prevent = vi.spyOn(clicked, 'preventDefault')
      container.addEventListener('click', event => event.preventDefault(), { once: true })
      const element = link.querySelector('svg') ?? link
      element.dispatchEvent(clicked)
      expect(prevent).toHaveBeenCalledOnce()
      const data = name === 'switch-language' ? { target_language: target } : {}
      expect(track.mock.calls).toEqual(name ? [[name, { page_language: language, ...data }]] : [])
      track.mockClear()
    }
  })

  it('counts manual expansions and print requests without counting print-only openings', async () => {
    const { container, track } = setup()
    const first = container.querySelector('details')!
    const summary = first.querySelector('summary')!
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      window.dispatchEvent(new Event('beforeprint'))
    })
    setupPrint()
    fireEvent.click(summary)
    await waitFor(() => expect(track).toHaveBeenCalledOnce())
    expect(track).toHaveBeenCalledWith('expand-experience', { page_language: 'en', company: translations.en.experience.items[0].id })
    fireEvent.click(summary)
    await new Promise(resolve => first.addEventListener('toggle', resolve, { once: true }))
    fireEvent.click(container.querySelector('#print-cv')!)
    expect(print).toHaveBeenCalledOnce()
    await new Promise(resolve => first.addEventListener('toggle', resolve, { once: true }))
    window.dispatchEvent(new Event('afterprint'))
    await new Promise(resolve => first.addEventListener('toggle', resolve, { once: true }))
    expect(track.mock.calls.slice(1)).toEqual([['print-cv', { page_language: 'en' }]])
  })

  it('records only a successful copy without sending the email address', async () => {
    const { container, track } = setup('cs')
    const writeText = vi.fn().mockRejectedValueOnce(new Error('Denied')).mockResolvedValueOnce(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    setupClipboard()
    const button = container.querySelector('[data-copy-email]')!
    fireEvent.click(button)
    await Promise.resolve()
    expect(track).not.toHaveBeenCalled()
    fireEvent.click(button)
    await waitFor(() => expect(track.mock.calls).toEqual([['copy-email', { page_language: 'cs' }]]))
  })

  it('keeps links usable when Umami is unavailable or rejects an event', () => {
    const { container, track } = setup()
    const link = container.querySelector('a[download]')!
    container.addEventListener('click', event => event.preventDefault())
    delete window.umami
    fireEvent.click(link)
    expect(track).not.toHaveBeenCalled()
    window.umami = { track: track.mockRejectedValueOnce(new Error('Offline')) }
    fireEvent.click(link)
    expect(track).toHaveBeenCalledOnce()
  })
})
