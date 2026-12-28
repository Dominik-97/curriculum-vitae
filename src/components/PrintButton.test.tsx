import { describe, it, expect, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { renderWithLanguage } from '../test/utils'
import { setupPrint } from '../interactions'
import PrintButton from './PrintButton'
import Experience from './Experience'

describe('<PrintButton />', () => {
  it('prints all jobs and restores the selected job after printing', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    const { container } = renderWithLanguage(<><PrintButton /><Experience /></>)
    const jobs = [...container.querySelectorAll('details')]
    jobs[1].open = true
    setupPrint()

    fireEvent.click(screen.getByRole('button', { name: 'Print CV' }))
    expect(print).toHaveBeenCalledOnce()
    window.dispatchEvent(new Event('beforeprint'))
    expect(jobs.every(job => job.open && !job.hasAttribute('name'))).toBe(true)
    window.dispatchEvent(new Event('afterprint'))
    expect(jobs.every(job => job.getAttribute('name') === 'experience')).toBe(true)
    expect(jobs.filter(job => job.open)).toEqual([jobs[1]])
    print.mockRestore()
  })
})
