import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithLanguage } from '../test/utils'
import en from '../i18n/locales/en.json'
import { setupNavigation } from '../interactions'
import CVPage from '../pages/CVPage'
import SectionNav from './SectionNav'

describe('<SectionNav />', () => {
  it('renders a labelled nav with a link per section and a back-to-top link', () => {
    const { container } = renderWithLanguage(<SectionNav />)

    expect(screen.getByRole('navigation', { name: en.a11y.sectionNav })).toBeTruthy()

    for (const title of [
      en.about.title,
      en.experience.title,
      en.education.title,
      en.skills.title,
      en.languages.title,
    ]) {
      expect(screen.getByRole('link', { name: title })).toBeTruthy()
    }

    expect(container.querySelector('a[href="#top"]')?.getAttribute('aria-label')).toBe(en.a11y.backToTop)
  })

  it('reveals the back-to-top link after scrolling', () => {
    renderWithLanguage(<CVPage />)
    setupNavigation()
    const link = document.getElementById('back-to-top')!
    expect(link.hidden).toBe(true)
    window.scrollY = 600
    window.dispatchEvent(new Event('scroll'))
    expect(link.hidden).toBe(false)
    window.scrollY = 0
    window.dispatchEvent(new Event('scroll'))
    expect(link.hidden).toBe(true)
  })
})
