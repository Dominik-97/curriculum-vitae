import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithLanguage } from '../test/utils'
import en from '../i18n/locales/en.json'
import PDFDownload from './PDFDownload'

describe('<PDFDownload />', () => {
  it('links to the English and Czech release PDFs', () => {
    renderWithLanguage(<PDFDownload />)
    const enLink = screen.getByRole('link', { name: new RegExp(en.pdfDownload.english, 'i') })
    const czLink = screen.getByRole('link', { name: new RegExp(en.pdfDownload.czech, 'i') })
    expect(enLink.getAttribute('href')).toContain('cv_en.pdf')
    expect(czLink.getAttribute('href')).toContain('cv_cz.pdf')
  })

  it('includes the tooltip text in the static page', () => {
    renderWithLanguage(<PDFDownload />)
    expect(screen.getByRole('tooltip').textContent).toBe(en.pdfDownload.infoText)
    expect(screen.getByRole('button', { name: en.pdfDownload.infoText })).toBeTruthy()
  })
})
