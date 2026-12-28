# curriculum-vitae

My personal curriculum vitae website, built as a static site with periodic updates. This repository contains both a React-based web application and LaTeX source files for PDF distribution.

You can find the React-based web version [here](https://cv.dominik-97.cloud), alternatively you can download the PDF distributing from the repository [releases](https://github.com/Dominik-97/curriculum-vitae/releases).

## About

This repository contains the source code for my professional CV/portfolio, available in two formats:

1. **Web Application**: A React-based static website with interactive features
2. **PDF Distribution**: LaTeX source files that can be compiled to PDF documents

The web application is built using modern technologies and deployed automatically via CI/CD, while the LaTeX files allow for generating printable PDF versions of the CV and cover letters.

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Containerization**: Docker (multi-stage build with Nginx)
- **CI/CD**: GitHub Actions
- **Deployment**: Hostinger VPS with Docker Compose and Traefik (for HTTPS)
- **Document Generation**: LaTeX (for PDF exports)

## Project Structure

```
curriculum-vitae/
├── src/                  # React source code
│   ├── App.tsx           # Main application component
│   ├── render.tsx        # Static HTML and localized metadata
│   ├── main.ts           # Browser entry point
│   ├── interactions.ts   # Theme, print, clipboard and navigation
│   ├── components/       # React components
│   ├── pages/            # Page-level components (CVPage)
│   ├── i18n/             # Localization + CV content
│   │   └── locales/      # en.json / cs.json (UI labels + CV data)
│   └── styles/           # Global styles
├── public/               # Static assets
├── tex-source/           # LaTeX source files
│   ├── cv_cz.tex         # CV - Czech version
│   ├── cv_en.tex         # CV - English version
│   ├── cv_information_cz.tex
│   ├── cv_information_en.tex
│   ├── Cover_Letter_cz.tex
│   └── Cover_Letter_en.tex
├── Dockerfile            # Multi-stage Docker build
├── docker-compose.hostinger.yml  # Production deployment config
├── .github/workflows/    # GitHub Actions CI/CD
│   ├── deploy.yml        # Build & deploy to Hostinger
│   └── deploy-redirect.yml
├── nginx.conf            # Nginx server configuration
├── package.json          # Dependencies & npm scripts
├── vite.config.ts        # Vite configuration
└── Makefile              # Convenience commands
```

## Static HTML

Use Node.js 24 as in CI and Docker. Run `npm ci`, then `npm run build`. Vite renders the React components with
`renderToStaticMarkup` and writes both language versions to `dist/`.

| URL | Generated file | Language |
| --- | --- | --- |
| `/` | `dist/index.html` | English |
| `/cs/` | `dist/cs/index.html` | Czech |

The URL determines the language. Each page links to the other version and has
its own canonical URL. The HTML includes all job descriptions, even when their
native `<details>` sections are closed. Reading, switching languages and expanding
jobs work without JavaScript. A small browser script handles theme preferences,
printing, copying the email address and highlighting the current section.

Use `npm run preview` to serve the production build. With the default port, you
can check the HTML directly from another terminal.

```sh
curl -fsS http://localhost:4173/ | grep -o 'Work Experience'
curl -fsS http://localhost:4173/cs/ | grep -o 'Pracovní zkušenosti'
```

Serve the entire `dist/` directory at the site root with directory indexes
enabled. The production server only needs to serve files. During development,
`npm run dev` uses the same renderer when you request either page.

## Available Scripts

### React Application

| Command | Description |
|---------|-------------|
| `make dev` / `npm run dev` | Start development server (Vite) |
| `make build` / `npm run build` | Build for production |
| `make preview` / `npm run preview` | Preview production build |
| `make lint` / `npm run lint` | Run ESLint |

### TeX/LaTeX (PDF Generation)

| Command | Description |
|---------|-------------|
| `make tex` / `make build-tex` | Build all TeX files to PDF |
| `make build-cv` | Build CV files (Czech + English) |
| `make build-cover-letter` | Build cover letter files (Czech + English) |
| `make clean-tex` | Remove TeX build artifacts |

### Combined

| Command | Description |
|---------|-------------|
| `make build-all` | Build both React app and all TeX files |
| `make clean` | Clean TeX artifacts and run npm clean |
| `make help` | Display all available commands |

## Deployment

The site is automatically built and deployed on push to the `main` branch via GitHub Actions:

1. Docker image is built and pushed to GitHub Container Registry (GHCR)
2. Image is pulled and deployed to Hostinger VPS
3. Traefik handles HTTPS with Let's Encrypt certificates

The build job publishes with `packages: write`. The deploy job sends its own
short-lived `GITHUB_TOKEN` over SSH to pull the image with `packages: read`.
It removes the temporary Docker configuration on exit. Neither job needs a
personal access token or a saved Docker login on the VPS.

For the initial setup, grant this repository **Write** under the GHCR package's
**Package settings → Manage Actions access**. Configure the repository's Actions
secrets `HOSTINGER_HOST`, `HOSTINGER_USER` and `HOSTINGER_SSH_KEY`.

To verify the server before sending the token, run this in the trusted Hostinger
VPS console and copy the output into the Actions repository variable
`HOSTINGER_SSH_HOST_KEY` under **Settings → Secrets and variables → Actions →
Variables**. Use only the public key from the `.pub` file.

```sh
cut -d ' ' -f 1,2 /etc/ssh/ssh_host_ed25519_key.pub
```

If the VPS is rebuilt and its SSH host key changes, verify the new key in the
console and update the variable.

## Analytics (optional)

Analytics are opt-in and privacy-friendly via self-hosted **Umami** (chosen over
Plausible because a single database + small Node app is far lighter on a VPS than
Plausible's Postgres + ClickHouse). If the env vars are unset, **no tracking
script is loaded at all** — see [`src/components/Analytics.tsx`](src/components/Analytics.tsx).

Provide your instance details in **two** places:

- **Local dev:** copy `.env.example` to `.env.local` and set:
  - `VITE_UMAMI_SRC` — full URL to your tracker script, e.g. `https://umami.example.com/script.js`
  - `VITE_UMAMI_WEBSITE_ID` — the website ID from Umami → Settings → Websites
- **Production build (CI):** add the same two as GitHub **repository Variables**
  (Settings → Secrets and variables → Actions → **Variables**). They're passed to
  the Docker build as build-args in `.github/workflows/deploy.yml` and inlined by Vite.

### Custom events

The existing Umami tracker receives the following events automatically after
deployment. No event registration or extra environment variables are needed.
Each event includes `page_language` (`en` or `cs`), the language of the current
CV. See [Umami event tracking](https://docs.umami.is/docs/track-events).

| Event | When it fires |
| --- | --- |
| `download-cv-en`, `download-cv-cs` | Click on the English or Czech PDF link |
| `download-vcard` | Click on the vCard download |
| `click-email` | Click on the email link |
| `copy-email` | Successful clipboard write |
| `click-linkedin`, `click-github` | Click on a profile link in the header or footer |
| `print-cv` | Browser starts printing or opens print preview, including keyboard shortcuts |
| `expand-experience` | Job opens outside printing, with the stable job ID in `company` |
| `switch-language` | Click on the other language, with `target_language` |

Link clicks measure intent. They do not confirm a completed download, sent
email or finished print. Custom properties contain no email address or
clipboard contents. The controls work even if Umami is blocked.

## Social previews

The English and Czech pages use profile metadata and localized descriptions.
For Facebook Insights, optionally set `VITE_FACEBOOK_APP_ID` in GitHub Actions
repository variables or `.env.local` and rebuild. Use only a public numeric Meta
app ID. Leave it empty to omit `fb:app_id`. The app secret is private and must
never be used in a Vite variable.

Run `npm run images` after replacing `src/assets/Me.png` or changing the English
header. Commit the regenerated WebP portraits and the 1200×630 social preview
in `public/`. The profile schema uses the portrait, while Open Graph and Twitter
use the larger sharing card.

Update `profileUpdated` in `src/profile.ts` when revising the CV. The footer and
structured data use this date so a deployment alone never changes it.

## Technical SEO and Lighthouse

See [the audit and deployment checklist](docs/technical-seo.md) for results,
crawler settings and verification steps. With Chrome installed, run the following
after `npm ci`. Lighthouse needs Node.js 22.19 or newer.

```sh
npm run build
npm run check:site
npm run lighthouse
```

The last command serves `dist/` locally and writes English and Czech mobile
reports to `lighthouse-reports/` in HTML and JSON. CI retains them for 14 days.
Scores below 90 produce a warning. Failed audits that prevent a report from
being generated and failed HTML checks stop the job.

## Quality & CI

- `npm run lint` — ESLint · `npm run build` — TypeScript checks and static generation · `npm run test` — Vitest + Testing Library (incl. automated `axe` accessibility checks)
- These run on every PR/branch (`.github/workflows/ci.yml`) and gate the deploy
  (`.github/workflows/deploy.yml`). LaTeX sources are linted with `chktex`.

## PDF Distribution

To generate PDF versions of the CV and cover letters:

```bash
# Build all PDFs
make tex

# Or build specific documents
make build-cv           # Build CV files
make build-cover-letter # Build cover letters
```

The generated PDF files will be placed in the `tex-source/` directory.

To clean up LaTeX build artifacts:
```bash
make clean-tex
```

## History

Previously, this repository contained:
- A Markdown version rendered as a static HTML page via Jekyll (hosted on GitHub Pages)
- A LaTeX version exported to PDF

The current iteration combines a React-based static site with maintained LaTeX source files, offering both an interactive web experience and the ability to generate printable PDF documents.
