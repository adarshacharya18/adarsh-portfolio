const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../src/data');
const publicDir = path.join(__dirname, '../public');

function readJson(filename) {
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`${filename} not found at ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(dateValue) {
  if (!dateValue) return null;
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return null;
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const articles = readJson('articles.json');
const projects = readJson('projects.json');
const profile = readJson('profile.json');
const seo = readJson('seo.json');

const siteUrl = (
  process.env.VITE_SITE_URL ||
  seo.siteUrl ||
  'https://mriga.adarshacharya.workers.dev'
).replace(/\/+$/, '');

// 1. Generate RSS Feed
let rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Adarsh | Technical Articles &amp; Logs</title>
  <link>${escapeXml(siteUrl)}/articles</link>
  <description>Technical essays, architectural reviews, and tutorials on systems design.</description>
  <language>en-us</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <atom:link href="${escapeXml(siteUrl)}/rss.xml" rel="self" type="application/rss+xml" />
`;

articles.forEach((art) => {
  const pubDate = new Date(art.date);
  rss += `  <item>
    <title>${escapeXml(art.title)}</title>
    <link>${escapeXml(siteUrl)}/articles/${escapeXml(art.slug)}</link>
    <guid>${escapeXml(siteUrl)}/articles/${escapeXml(art.slug)}</guid>
    <pubDate>${Number.isNaN(pubDate.getTime()) ? new Date().toUTCString() : pubDate.toUTCString()}</pubDate>
    <description>${escapeXml(art.excerpt)}</description>
    <category>${escapeXml(art.category || 'Technology')}</category>
  </item>
`;
});

rss += `</channel>
</rss>`;

fs.writeFileSync(path.join(publicDir, 'rss.xml'), rss);
console.log('Successfully generated public/rss.xml');

// 2. Generate Sitemap XML
const buildDate = toIsoDate(new Date());
const sitemapEntries = new Map();

function addUrl(urlPath, { priority = '0.5', changefreq = 'monthly', lastmod = buildDate } = {}) {
  const normalizedPath = urlPath === '/' ? '/' : `/${urlPath.replace(/^\/+/, '')}`;
  const loc = `${siteUrl}${normalizedPath}`;
  if (sitemapEntries.has(loc)) return;
  sitemapEntries.set(loc, { loc, priority, changefreq, lastmod });
}

// Primary routes
addUrl('/', { priority: '1.0', changefreq: 'weekly' });
addUrl('/projects', { priority: '0.9', changefreq: 'weekly' });
addUrl('/experience', { priority: '0.8', changefreq: 'monthly' });
addUrl('/articles', { priority: '0.8', changefreq: 'weekly' });
addUrl('/timeline', { priority: '0.6', changefreq: 'monthly' });
addUrl('/certificates', { priority: '0.6', changefreq: 'monthly' });
addUrl('/contact', { priority: '0.7', changefreq: 'yearly' });
addUrl('/resume', { priority: '0.8', changefreq: 'monthly' });
addUrl('/sitemap', { priority: '0.4', changefreq: 'monthly' });

// Persona-specific resume routes
Object.keys(profile.personaContent || {})
  .filter((persona) => persona !== 'overall')
  .forEach((persona) => {
    addUrl(`/resume/${persona}`, { priority: '0.7', changefreq: 'monthly' });
  });

// Dynamic project case study routes
projects.forEach((project) => {
  if (project.slug) {
    addUrl(`/case-studies/${project.slug}`, { priority: '0.8', changefreq: 'monthly' });
  }
});

// Dynamic article routes
articles.forEach((art) => {
  if (art.slug) {
    addUrl(`/articles/${art.slug}`, {
      priority: '0.7',
      changefreq: 'monthly',
      lastmod: toIsoDate(art.date) || buildDate,
    });
  }
});

let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

for (const entry of sitemapEntries.values()) {
  sitemap += `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
`;
  if (entry.lastmod) {
    sitemap += `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
`;
  }
  if (entry.changefreq) {
    sitemap += `    <changefreq>${escapeXml(entry.changefreq)}</changefreq>
`;
  }
  sitemap += `    <priority>${escapeXml(entry.priority)}</priority>
  </url>
`;
}

sitemap += `</urlset>`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
console.log(`Successfully generated public/sitemap.xml (${sitemapEntries.size} URLs)`);

// 3. Generate robots.txt pointing to canonical sitemap
const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots);
console.log('Successfully updated public/robots.txt');

// Also update dist if it exists
const distDir = path.join(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  fs.writeFileSync(path.join(distDir, 'rss.xml'), rss);
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robots);
}
