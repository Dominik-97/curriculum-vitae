import { renderToStaticMarkup } from 'react-dom/server'
import App from './App'
import Analytics from './components/Analytics'
import { translations, type Language } from './i18n'
import { origin, profileUpdated } from './profile'
import latin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'
import latinExt from '@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2?url'

function renderMetadata(language: Language) {
  const { header, experience, skills, languages } = translations[language]
  const current = experience.items[0]
  const title = `${header.name} | ${header.title} | ${language === 'cs' ? 'Životopis' : 'CV'}`
  const description = language === 'cs'
    ? `${header.name} pracuje jako ${current.position} ve společnosti ${current.company}. Vyvíjí backendové služby a datové pipeline pro řízení rizik.`
    : `${header.name} is a ${current.position} at ${current.company}. He builds backend services and data pipelines for risk management.`
  const [firstName, ...lastName] = header.name.split(' ')
  const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID?.trim()
  const url = language === 'cs' ? `${origin}/cs/` : `${origin}/`
  const image = `${origin}/og-image.png`
  const profile = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${url}#profile`,
    name: title,
    description,
    url,
    inLanguage: language,
    dateModified: profileUpdated,
    author: { '@id': `${origin}/#person` },
    mainEntity: {
      '@type': 'Person',
      '@id': `${origin}/#person`,
      name: header.name,
      jobTitle: current.position,
      url: `${origin}/`,
      image: `${origin}/portrait-384.webp`,
      email: 'mailto:dominikbalint@email.cz',
      worksFor: { '@type': 'Organization', name: current.company },
      knowsAbout: skills.categories.map(category => category.title),
      knowsLanguage: Object.values(languages.names),
      sameAs: ['https://github.com/Dominik-97', 'https://www.linkedin.com/in/dominik-bálint/'],
    },
  }

  return renderToStaticMarkup(
    <>
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="theme-color" content="#0A0A0F" />
      <title>{title}</title>
      <meta name="author" content={header.name} />
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <link rel="alternate" hrefLang="en" href={`${origin}/`} />
      <link rel="alternate" hrefLang="cs" href={`${origin}/cs/`} />
      <link rel="alternate" hrefLang="x-default" href={`${origin}/`} />
      <link rel="preload" href={latin} as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href={latinExt} as="font" type="font/woff2" crossOrigin="anonymous" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="profile" />
      <meta property="profile:first_name" content={firstName} />
      <meta property="profile:last_name" content={lastName.join(' ')} />
      {facebookAppId && /^\d+$/.test(facebookAppId) && <meta property="fb:app_id" content={facebookAppId} />}
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={`${header.name} — ${header.title}`} />
      <meta property="og:locale:alternate" content={language === 'cs' ? 'en_GB' : 'cs_CZ'} />
      <meta property="og:locale" content={language === 'cs' ? 'cs_CZ' : 'en_GB'} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={`${header.name} — ${header.title}`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(profile).replace(/</g, '\\u003c'),
      }} />
      <Analytics />
    </>
  )
}

export function renderPage(template: string, language: Language) {
  return template
    .replace('<!--metadata-->', () => renderMetadata(language))
    .replace('<!--cv-->', () => renderToStaticMarkup(<App language={language} />))
}
