import { track } from './analytics'

export function setupTheme() {
  const button = document.getElementById('theme-toggle')!
  const root = document.documentElement
  const apply = (theme: 'light' | 'dark') => {
    root.dataset.theme = theme
    button.setAttribute('aria-pressed', String(theme === 'dark'))
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // Storage can be blocked even when the page itself is accessible.
    }
  }

  let saved
  try {
    saved = localStorage.getItem('theme')
  } catch {
    // Fall back to the system preference.
  }
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  apply(saved === 'dark' || saved === 'light' ? saved : systemTheme)

  button.hidden = false
  button.addEventListener('click', () => {
    const toggle = () => apply(root.dataset.theme === 'dark' ? 'light' : 'dark')
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      toggle()
      return
    }

    document.startViewTransition(toggle).ready.then(() => {
      const radius = Math.hypot(window.innerWidth, window.innerHeight)
      root.animate(
        { clipPath: ['circle(0px at 100% 100%)', `circle(${radius}px at 100% 100%)`] },
        { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
      )
    }).catch(() => { /* The browser skipped the animation. */ })
  })
}

export function setupPrint() {
  const button = document.getElementById('print-cv')!
  button.hidden = false
  button.addEventListener('click', () => window.print())

  // Native print events also cover the browser menu and Ctrl/Cmd+P.
  const jobs = document.querySelectorAll<HTMLDetailsElement>('details[name="experience"]')
  const closed = new Set<HTMLDetailsElement>()
  window.addEventListener('beforeprint', () => {
    void track('print-cv')
    for (const job of jobs) {
      job.removeAttribute('name')
      if (!job.open) closed.add(job)
      job.open = true
    }
  })
  window.addEventListener('afterprint', () => {
    for (const job of closed) job.open = false
    closed.clear()
    for (const job of jobs) job.setAttribute('name', 'experience')
  })
}

export function setupClipboard() {
  const button = document.querySelector<HTMLButtonElement>('[data-copy-email]')!
  if (!navigator.clipboard?.writeText) return

  const confirmation = button.querySelector<HTMLElement>('[data-confirmation]')!
  const icon = button.querySelector('svg[data-copy-icon]')!
  let timer: number
  button.hidden = false
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copyEmail!)
      void track('copy-email')
      confirmation.hidden = false
      icon.setAttribute('hidden', '')
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        confirmation.hidden = true
        icon.removeAttribute('hidden')
      }, 2000)
    } catch {
      // The mailto link remains available when clipboard access is denied.
    }
  })
}

export function setupNavigation() {
  const top = document.getElementById('back-to-top')!
  const onScroll = () => { top.hidden = window.scrollY <= 500 }
  // The link starts hidden. Wait for a scroll (including browser restoration)
  // to avoid forcing layout while the theme and controls are being set up.
  window.addEventListener('scroll', onScroll, { passive: true })

  if (!window.IntersectionObserver) return
  const links = document.querySelectorAll<HTMLAnchorElement>('#section-nav a')
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      for (const link of links) {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'true')
        else link.removeAttribute('aria-current')
      }
    }
  }, { rootMargin: '-40% 0px -55% 0px' })
  for (const link of links) observer.observe(document.querySelector(link.hash)!)
}
