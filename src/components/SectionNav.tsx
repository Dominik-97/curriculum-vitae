import React from 'react'
import { useLanguage } from '../i18n/LanguageContext.ts'

const SECTIONS = [
  { id: 'about', labelKey: 'about.title' },
  { id: 'experience', labelKey: 'experience.title' },
  { id: 'education', labelKey: 'education.title' },
  { id: 'skills', labelKey: 'skills.title' },
  { id: 'languages', labelKey: 'languages.title' },
] as const

const SectionNav: React.FC = () => {
  const { t } = useLanguage()

  return (
    <>
      <nav
        id="section-nav"
        aria-label={t('a11y.sectionNav')}
        className="no-print hidden lg:flex flex-col gap-3 fixed left-6 top-1/2 -translate-y-1/2 z-40"
      >
        {SECTIONS.map((s) => {
          const label = t(s.labelKey)
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-label={label}
              title={label}
              className="group flex items-center gap-3"
            >
              <span className="w-3 h-3 rounded-full border border-white/30 dark:border-slate-400 group-hover:border-hermes-400 group-aria-[current=true]:bg-hermes-500 group-aria-[current=true]:scale-125 transition-all duration-300" />
              <span className="text-xs text-transparent group-hover:text-white/70 dark:group-hover:text-slate-600 transition-colors duration-300 whitespace-nowrap">
                {label}
              </span>
            </a>
          )
        })}
      </nav>

      <a
        id="back-to-top"
        hidden
        href="#top"
        aria-label={t('a11y.backToTop')}
        className="no-print fixed bottom-6 left-6 z-50 w-12 h-12 bg-white/10 dark:bg-slate-200/80 backdrop-blur-xl rounded-xl border border-white/20 dark:border-slate-300 flex items-center justify-center hover:bg-white/20 dark:hover:bg-slate-300 transition-all duration-300 shadow-hermes"
      >
        <svg className="w-5 h-5 text-white/70 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </a>
    </>
  )
}

export default SectionNav
