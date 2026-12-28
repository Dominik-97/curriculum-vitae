export default function Analytics() {
  const src = import.meta.env.VITE_UMAMI_SRC
  const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID
  if (!src || !websiteId) return null

  return <script defer src={src} data-website-id={websiteId} />
}
