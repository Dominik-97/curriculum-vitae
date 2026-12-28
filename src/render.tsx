import { renderToStaticMarkup } from 'react-dom/server'
import App from './App'
import Analytics from './components/Analytics'
import { translations, type Language } from './i18n'

const origin = 'https://cv.dominik-97.cloud'

function renderMetadata(language: Language) {
  const { header, about } = translations[language]
  const title = `${header.name} | ${language === 'cs' ? 'Životopis' : 'Curriculum Vitae'}`
  const description = about.description[0]
  const url = language === 'cs' ? `${origin}/cs/` : `${origin}/`
  const image = `${origin}/og-image.png`
  const profile = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: header.name,
    jobTitle: header.title,
    url,
    image,
    email: 'mailto:dominikbalint@email.cz',
    worksFor: { '@type': 'Organization', name: 'Powertica Commodities AG' },
    knowsLanguage: ['Czech', 'English', 'Italian'],
    sameAs: ['https://github.com/Dominik-97', 'https://www.linkedin.com/in/dominik-bálint/'],
  }

  return renderToStaticMarkup(
    <>
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="theme-color" content="#0A0A0F" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <link rel="alternate" hrefLang="en" href={`${origin}/`} />
      <link rel="alternate" hrefLang="cs" href={`${origin}/cs/`} />
      <link rel="alternate" hrefLang="x-default" href={`${origin}/`} />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="profile" />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content={language === 'cs' ? 'cs_CZ' : 'en_GB'} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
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
