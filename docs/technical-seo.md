# Technical SEO and Lighthouse checklist

The English CV at [the site root](https://cv.dominik-97.cloud/) and the
[Czech CV](https://cv.dominik-97.cloud/cs/) are static documents. The audit
covers delivery, indexing, machine-readable metadata and accessibility. The
CV text, employment history, translations and downloadable documents are unchanged.

## Mobile measurements

The baseline is the December 28, 2026 Lighthouse 13.6.0 report for the live English
page. The local measurements use the same Lighthouse version against a Vite
production preview in headless Chrome with extensions disabled and analytics
unconfigured. Each local column shows the median of three runs for each metric.
Differences include the network, server, machine load and browser environment.
These figures do not establish production performance or search rankings.

| Metric | Live English baseline | Local English | Local Czech |
| --- | ---: | ---: | ---: |
| Performance | 79 | 94 | 96 |
| Accessibility | 100 | 100 | 100 |
| Best Practices | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 |
| Agentic Browsing | 100 | 100 | 100 |
| First Contentful Paint | 1.8 s | 1.0 s | 0.8 s |
| Largest Contentful Paint | 5.4 s | 1.0 s | 0.8 s |
| Speed Index | 1.8 s | 1.1 s | 1.0 s |
| Time to Interactive | 5.4 s | 1.6 s | 1.3 s |
| Total Blocking Time | 0 ms | 300 ms | 210 ms |
| Cumulative Layout Shift | 0.002 | 0 | 0 |
| Total transfer | 718 KiB | 153 KiB | 154 KiB |

Performance scores ranged from 92 to 98 in English and 96 to 100 in Czech.
Total blocking time ranged from 170 to 360 ms and from 40 to 230 ms respectively.
One Czech run also flagged main-thread work. The original image, network,
render-blocking and JavaScript findings were clear on all six local audits.

## Lighthouse findings and fixes

- [x] **Largest Contentful Paint.** The original report identified the second
  About paragraph. Its parent now renders immediately. Mobile devices also skip
  the page-sized blur and the simultaneous entrance animations on the cards.
- [x] **Image delivery.** The original portrait was 572,571 bytes and the audit
  estimated 549 KiB of savings. The new square WebP variants are 112, 224 and
  384 pixels wide. The browser selects one using the displayed size and pixel
  density. The audited phone downloaded the 5,028-byte variant. The HTML
  reserves the image's dimensions. [Chrome image delivery guidance](https://developer.chrome.com/docs/performance/insights/image-delivery)
- [x] **Render-blocking requests.** Lighthouse estimated 630 ms of savings.
  Both pages embed Vite's compiled CSS, including the print rules. The About
  text can paint without waiting for a separate stylesheet. [Chrome guidance](https://developer.chrome.com/docs/performance/insights/render-blocking)
- [x] **Network dependencies.** The external Google Fonts stylesheet and
  preconnects are gone. The pages preload local Inter Latin and Latin Extended
  WOFF2 files, use a fallback during download and ship the font license. The
  minified interaction script is embedded. Optional Umami stays separate.
- [x] **JavaScript warnings.** All 20 minification entries and four unused-code
  entries came from Chrome extensions. The reported 144 KiB and 120 KiB
  estimates overlap and are excluded from site savings. Clean audits check the
  actual site code.
- [x] **Follow-up findings.** The back-to-top link waits for scrolling before
  reading the page position. Dates, language proficiency, job details and
  footer text use stronger contrast. Recheck both themes after palette changes.
- [x] **Review responsiveness.** Local blocking time varied across runs.
  The reported live Lighthouse score was 100. Revisit long tasks if repeated
  live audits show a regression or visitors experience delays.

## Search and AI discovery

- [x] Keep each language's full CV in the HTML with native language links,
  matching language attributes, self-canonical URLs, reciprocal alternate
  links and an English default. Each job description is present before scripts run.
- [x] Derive page titles and summaries from the existing name, role, employer
  and location. The current role comes from the first experience entry.
- [x] Describe each translation as a `ProfilePage` with its own URL and language.
  Both point to the same person identifier, with links to GitHub and LinkedIn,
  the current job, employer, skill categories, languages and portrait.
  [Google profile markup](https://developers.google.com/search/docs/appearance/structured-data/profile-page)
- [x] Use the recorded CV revision for the footer and schema. Update
  `src/profile.ts` when revising the CV. The starting date comes from the
  last change to the locale files. Deployments alone leave it unchanged.
- [x] Serve a two-URL XML sitemap and advertise it in `robots.txt`.
  The wildcard allows all crawlers, preserving the previous open access.
  Search and training crawler policies can be changed independently.
  [OpenAI crawler controls](https://developers.openai.com/api/docs/bots)
- [x] Keep structured data grounded in the visible CV. No separate AI copy,
  hidden keywords or speculative AI ranking files were added.
  [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [x] Provide a dedicated 1200×630 sharing card with image descriptions, size,
  locale and alternate locale. Run `npm run images` when changing the portrait
  or header, then commit the outputs. The original photograph stays in the source.
- [x] Replace the five-second GitHub Pages redirect and misspelled fallback
  with an immediate refresh, a canonical link and a working HTML link.
  The Pages workflow uploads only the redirect directory.
  [Google redirect guidance](https://developers.google.com/search/docs/crawling-indexing/301-redirects)
- [x] Reserve immutable caching for fingerprinted assets. Stable image and
  vCard paths expire after one day so a replacement reaches returning visitors.

## Regression checks

- [x] Run `npm run build` and `npm run check:site` to validate both outputs,
  including the job descriptions, metadata, alternate links, schema identity,
  fonts, print CSS, images, sitemap, robots rules and old redirect.
- [x] Run `npm run lighthouse` with Chrome installed to audit the built pages.
  It creates HTML and JSON reports in `lighthouse-reports/`. The shared GitHub
  Actions quality job runs one mobile audit per language and keeps the reports
  for 14 days. Scores under 90 trigger warnings. A broken audit or static site
  check fails the job. CI and the Docker build use Node 24.

## Checks after deployment

- [x] Both canonical pages, [robots.txt](https://cv.dominik-97.cloud/robots.txt),
  [sitemap.xml](https://cv.dominik-97.cloud/sitemap.xml) and the
  [1200×630 sharing image](https://cv.dominik-97.cloud/og-image.png) returned HTTP 200.
- [x] Live Lighthouse check completed with a reported score of 100.
- [x] Sitemap submitted to Google and [Bing Webmaster Tools](https://www.bing.com/webmasters/).
- [ ] After deploying the timestamp fix, repeat the [Rich Results Test](https://search.google.com/test/rich-results)
  for both pages. The original warning concerned a date without a time or offset.
- [ ] Indexing is in progress. Inspect `/` and `/cs/` separately in [Google Search Console](https://search.google.com/search-console)
  and Bing. Confirm both are indexed and that Google selected each page's own URL.
- [x] Sharing previews verified on Facebook and LinkedIn.
- [ ] After deployment, check the first [custom events](../README.md#custom-events)
  in Umami for English and Czech visits.
- [ ] Confirm fonts and portraits load on the live site and a missing URL returns 404.

Review Google and Bing search visibility monthly alongside Umami referrals.
AI citations can occur without a visit. Review contact and download clicks
separately from pageviews.
