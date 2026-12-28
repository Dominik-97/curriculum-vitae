// Regenerate the checked-in responsive images when the portrait or header changes.
import sharp from 'sharp'
import en from '../src/i18n/locales/en.json' with { type: 'json' }

const portrait = sharp('src/assets/Me.png')
for (const size of [112, 224, 384]) {
  await portrait.clone().resize(size, size).webp({ quality: 82 })
    .toFile(`public/portrait-${size}.webp`)
}

// Keep the original framing of the circular avatar used on the site.
const mask = Buffer.from('<svg width="360" height="360"><circle cx="180" cy="180" r="180"/></svg>')
const avatar = await portrait.clone().resize(360, 360)
  .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const card = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ink" x2="1" y2="1"><stop stop-color="#18142e"/><stop offset="1" stop-color="#090b17"/></linearGradient>
    <linearGradient id="accent"><stop stop-color="#ad83ff"/><stop offset="1" stop-color="#64acff"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#ink)"/>
  <g fill="none" stroke="url(#accent)">
    <circle cx="931" cy="315" r="185" stroke-width="4"/>
    <circle cx="931" cy="315" r="225" opacity=".48"/>
    <circle cx="931" cy="315" r="290" opacity=".28"/>
    <circle cx="931" cy="315" r="364" opacity=".15"/>
  </g>
  <g font-family="Arial, sans-serif">
    <rect x="76" y="146" width="92" height="8" rx="4" fill="url(#accent)"/>
    <text x="72" y="297" fill="#ffffff" font-size="78" font-weight="bold" letter-spacing="-2">${escape(en.header.name)}</text>
    <text x="76" y="369" fill="#c6ccff" font-size="40">${escape(en.header.title)}</text>
    <text x="76" y="493" fill="#a198cb" font-size="26">cv.dominik-97.cloud</text>
  </g>
</svg>`)
await sharp(card).composite([{ input: avatar, top: 135, left: 751 }])
  .png({ palette: true, colours: 256 }).toFile('public/og-image.png')
