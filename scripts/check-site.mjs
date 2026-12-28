import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM, VirtualConsole } from 'jsdom'
import postcss from 'postcss'
import sharp from 'sharp'

const read = file => readFile(`dist/${file}`, 'utf8')
const root = 'https://cv.dominik-97.cloud/'
const pages = { en: root, cs: root + 'cs/' }
const sitemap = new JSDOM(await read('sitemap.xml'), { contentType: 'application/xml' }).window.document
assert.deepEqual([...sitemap.querySelectorAll('loc')].map(loc => loc.textContent).sort(), Object.values(pages))
const robots = await read('robots.txt')
assert.ok(robots.includes(`Sitemap: ${root}sitemap.xml`))
assert.match(robots, /^User-agent: \*\s+Allow: \/$/m)

for (const [language, url] of Object.entries(pages)) {
  const file = new URL(url).pathname.slice(1) + 'index.html'
  // jsdom does not execute scripts or fetch subresources by default.
  // jsdom's CSS parser does not support @page margin boxes. Parse the
  // production stylesheet with PostCSS below, including those print rules.
  const virtualConsole = new VirtualConsole()
  virtualConsole.on('jsdomError', error => {
    if (error.type !== 'css parsing') throw error
  })
  const doc = new JSDOM(await read(file), { url, virtualConsole }).window.document
  const cv = JSON.parse(await readFile(`src/i18n/locales/${language}.json`, 'utf8'))
  assert.equal(doc.documentElement.lang, language)
  assert.equal(doc.querySelector('link[rel="canonical"]').href, url)
  for (const [lang, href] of Object.entries({ ...pages, 'x-default': root })) {
    assert.equal(doc.querySelector(`link[rel="alternate"][hreflang="${lang}"]`).href, href)
  }
  assert.equal(doc.querySelector('h1').textContent, cv.header.name)
  for (const job of cv.experience.items) {
    assert.ok(doc.getElementById(`experience-panel-${job.id}`).textContent.includes(job.description[0]))
  }
  const profile = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)
  assert.equal(profile['@type'], 'ProfilePage')
  assert.equal(profile.url, url)
  assert.equal(profile.inLanguage, language)
  assert.match(profile.dateModified, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/)
  assert.ok(Number.isFinite(Date.parse(profile.dateModified)), 'Invalid ProfilePage dateModified')
  assert.equal(profile.dateModified, doc.querySelector('footer time').dateTime)
  assert.equal(profile.mainEntity['@id'], root + '#person')
  assert.equal(profile.mainEntity.name, cv.header.name)
  assert.equal(profile.author['@id'], profile.mainEntity['@id'])
  assert.equal(doc.querySelector('meta[name="author"]').content, cv.header.name)
  assert.equal(profile.mainEntity.worksFor.name, cv.experience.items[0].company)
  assert.equal(profile.name, doc.title)
  assert.equal(profile.description, doc.querySelector('meta[name="description"]').content)
  assert.ok(profile.description.length >= 100, 'LinkedIn expects at least 100 characters')
  assert.equal(doc.querySelector('meta[property="og:description"]').content, profile.description)
  assert.equal(doc.querySelector('meta[name="twitter:description"]').content, profile.description)
  assert.equal(doc.querySelector('meta[property="og:url"]').content, url)
  assert.equal(doc.querySelector('meta[property="og:image"]').content, root + 'og-image.png')

  assert.equal(doc.querySelector('link[rel="stylesheet"]'), null)
  assert.ok(doc.querySelector('script[type="module"]').textContent.includes('theme-toggle'))
  const css = doc.querySelector('style').textContent
  assert.ok(postcss.parse(css).nodes.some(node => node.name === 'media' && node.params === 'print'))
  assert.ok(!css.includes('fonts.googleapis.com'))
  const fonts = doc.querySelectorAll('link[rel="preload"][as="font"]')
  assert.equal(fonts.length, 2)
  for (const font of fonts) {
    const path = font.getAttribute('href')
    assert.ok(css.includes(path))
    assert.ok((await readFile('dist' + path)).length > 0)
  }
  const image = doc.querySelector('.portrait img')
  assert.equal(image.alt, cv.header.name)
  for (const candidate of image.srcset.split(',')) {
    const [path, width] = candidate.trim().split(/\s+/)
    const info = await sharp('dist' + path).metadata()
    assert.equal(info.format, 'webp')
    assert.equal(`${info.width}w`, width)
    assert.equal(info.width, info.height)
  }
  console.log(`Verified ${file} without JavaScript`)
}
const card = await sharp('dist/og-image.png').metadata()
assert.deepEqual([card.width, card.height], [1200, 630])
const redirect = new JSDOM(await readFile('static-redirect.html', 'utf8')).window.document
assert.equal(redirect.querySelector('meta[http-equiv="refresh"]').content, `0; url=${root}`)
assert.equal(redirect.querySelector('link[rel="canonical"]').href, root)
