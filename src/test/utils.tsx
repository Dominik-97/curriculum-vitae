import type { ReactElement } from 'react'
import { render, type RenderResult } from '@testing-library/react'
import { LanguageProvider } from '../i18n/LanguageContext.ts'

export function renderWithLanguage(
  ui: ReactElement,
  language: 'en' | 'cs' = 'en'
): RenderResult {
  return render(<LanguageProvider language={language}>{ui}</LanguageProvider>)
}
