import { execFile } from 'node:child_process'
import { mkdir, readFile } from 'node:fs/promises'
import { promisify } from 'node:util'
import { preview } from 'vite'

const output = 'lighthouse-reports'
await mkdir(output, { recursive: true })
const server = await preview({
  preview: { host: '127.0.0.1', port: 4173, open: false },
})
try {
  const { port } = server.httpServer.address()
  for (const [locale, path] of [['en', '/'], ['cs', '/cs/']]) {
    const url = `http://127.0.0.1:${port}${path}`
    const prefix = `${output}/${locale}`
    await promisify(execFile)(process.execPath, [
      'node_modules/lighthouse/cli/index.js', url, '--quiet',
      '--chrome-flags=--headless --disable-extensions',
      '--output=html', '--output=json', `--output-path=${prefix}`,
    ])
    const report = JSON.parse(await readFile(`${prefix}.report.json`, 'utf8'))
    if (report.runtimeError || report.finalDisplayedUrl !== url) {
      throw new Error(report.runtimeError?.message ?? `Unexpected URL: ${report.finalDisplayedUrl}`)
    }
    console.log(`\n${locale} mobile · ${prefix}.report.html`)
    for (const { title, score } of Object.values(report.categories)) {
      const points = Math.round(score * 100)
      console.log(`  ${title}: ${points}`)
      if (points < 90) console.warn(`::warning::${locale} mobile ${title} scored ${points}/100`)
    }
    for (const id of ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'total-byte-weight']) {
      const audit = report.audits[id]
      console.log(`  ${audit.displayValue}${id === 'total-byte-weight' ? '' : ' · ' + audit.title}`)
    }
  }
} finally {
  await new Promise(resolve => server.httpServer.close(resolve))
}
