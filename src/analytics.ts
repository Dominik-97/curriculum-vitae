declare global {
  interface Window {
    umami?: { track(name: string, data: Record<string, string>): Promise<unknown> | void }
  }
}

export async function track(name: string, data: Record<string, string> = {}) {
  try {
    await window.umami?.track(name, { page_language: document.documentElement.lang, ...data })
  } catch {
    // A blocked or unavailable tracker must never interrupt a CV interaction.
  }
}

export function setupAnalytics() {
  // Umami's automatic link handler can replace the native download action.
  // Observe activations without cancelling or delaying them.
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-cv-event]')) {
    link.addEventListener('click', () => {
      const event = link.dataset.cvEvent!
      void track(event, event === 'switch-language' ? { target_language: link.hreflang } : {})
    })
  }

  for (const job of document.querySelectorAll<HTMLDetailsElement>('details[data-company]')) {
    job.addEventListener('toggle', () => {
      // Printing removes the accordion group before opening every entry.
      if (job.open && job.getAttribute('name') === 'experience') {
        void track('expand-experience', { company: job.dataset.company! })
      }
    })
  }
}
