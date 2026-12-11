
import { createClient } from '@sanity/client'
import { writeFile } from 'node:fs/promises'

const SITE_URL = 'https://alexandrasfloral.com'
const API_URL =
  'https://alexandrasfloral-api.courage02911.workers.dev'

const sanityClient = createClient({
  projectId: '4lpl2sfj',
  dataset: 'production',
  apiVersion: '2026-09-23',
  useCdn: false,
})

const staticPages = [
  '/',
  '/shop',
  '/about',
  '/bridal-lookbook',
  '/faq',
  '/contact',
  '/journal',
]

const journalCategories = [
  'beyond-the-rose',
  'floral-musings',
  'brides-of-alexandra',
]

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function createUrlEntry(path) {
  return `  <url>
    <loc>${escapeXml(`${SITE_URL}${path}`)}</loc>
  </url>`
}

async function getProducts() {
  const response = await fetch(`${API_URL}/api/products`)

  if (!response.ok) {
    throw new Error(
      `Product API request failed: ${response.status}`
    )
  }

  const data = await response.json()

  if (!data.success || !Array.isArray(data.products)) {
    throw new Error('Unable to retrieve published products.')
  }

  return data.products
}

async function getJournalArticles() {
  return sanityClient.fetch(`
    *[
      _type == "journalArticle" &&
      defined(slug.current) &&
      defined(publishedAt) &&
      publishedAt <= now()
    ] {
      "slug": slug.current
    }
  `)
}

async function generateSitemap() {
  console.log('Fetching published products...')
  const products = await getProducts()

  console.log('Fetching published journal articles...')
  const articles = await getJournalArticles()

  const urls = new Set()

  staticPages.forEach(path => urls.add(path))

  journalCategories.forEach(slug => {
    urls.add(`/journal/category/${slug}`)
  })

  products.forEach(product => {
    if (product.slug) {
      urls.add(`/product/${encodeURIComponent(product.slug)}`)
    }
  })

  articles.forEach(article => {
    if (article.slug) {
      urls.add(`/journal/${encodeURIComponent(article.slug)}`)
    }
  })

  const entries = [...urls]
    .map(createUrlEntry)
    .join('\n')

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`

  await writeFile(
    new URL('../public/sitemap.xml', import.meta.url),
    sitemap,
    'utf8'
  )

  console.log(`Sitemap generated successfully: ${urls.size} URLs`)
}

generateSitemap().catch(error => {
  console.error('Sitemap generation failed:', error)
  process.exitCode = 1
})
