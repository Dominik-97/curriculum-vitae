import { describe, it, expect } from 'vitest'
import { fireEvent } from '@testing-library/react'
import { renderWithLanguage } from '../test/utils'
import en from '../i18n/locales/en.json'
import Experience from './Experience'

describe('<Experience />', () => {
  it('includes descriptions in each collapsed entry', () => {
    const { container } = renderWithLanguage(<Experience />)
    const jobs = container.querySelectorAll('details')
    expect(jobs).toHaveLength(en.experience.items.length)
    jobs.forEach((job, i) => {
      const item = en.experience.items[i]
      expect(job.open).toBe(false)
      expect(job.querySelector('summary')?.textContent).toContain(item.company)
      for (const bullet of item.description) expect(job.textContent).toContain(bullet)
    })
  })

  it('expands and collapses natively without JavaScript handlers', () => {
    const { container } = renderWithLanguage(<Experience />)
    const job = container.querySelector('details')!
    const summary = job.querySelector('summary')!
    fireEvent.click(summary)
    expect(job.open).toBe(true)
    fireEvent.click(summary)
    expect(job.open).toBe(false)
  })
})
