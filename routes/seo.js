import { Router } from 'express';
import { Project } from '../models/Project.js';

const router = Router();

// ── robots.txt ────────────────────────────────────────────
// Explicitly invites every major search engine AND AI crawler
router.get('/robots.txt', (req, res) => {
  const host = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
`# ════════════════════════════════════════════
# robots.txt — Takunda Vito Portfolio
# https://takunda.vito.co.zw
# ════════════════════════════════════════════

# ── General rule: everyone welcome ──────────
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /admin
Crawl-delay: 1

# ── Google ───────────────────────────────────
User-agent: Googlebot
Allow: /
Disallow: /admin/
Crawl-delay: 0

User-agent: Googlebot-Image
Allow: /
Disallow: /admin/

User-agent: Googlebot-Mobile
Allow: /

# ── Bing / Microsoft ─────────────────────────
User-agent: bingbot
Allow: /
Disallow: /admin/
Crawl-delay: 1

User-agent: msnbot
Allow: /

User-agent: msnbot-media
Allow: /

# ── Yahoo ────────────────────────────────────
User-agent: Slurp
Allow: /
Disallow: /admin/

# ── DuckDuckGo ───────────────────────────────
User-agent: DuckDuckBot
Allow: /

# ── Yandex ───────────────────────────────────
User-agent: YandexBot
Allow: /
Disallow: /admin/

# ── Baidu ────────────────────────────────────
User-agent: Baiduspider
Allow: /

# ── Apple ────────────────────────────────────
User-agent: Applebot
Allow: /

# ── Facebook / Meta ──────────────────────────
User-agent: facebookexternalhit
Allow: /

User-agent: meta-externalagent
Allow: /

# ── LinkedIn ─────────────────────────────────
User-agent: LinkedInBot
Allow: /

# ── Twitter / X ──────────────────────────────
User-agent: Twitterbot
Allow: /

# ── WhatsApp ─────────────────────────────────
User-agent: WhatsApp
Allow: /

# ══════════════════════════════════════════════
# AI CRAWLERS — explicitly welcomed
# These feed ChatGPT, Perplexity, Claude,
# Copilot, Gemini, Grok and others
# ══════════════════════════════════════════════

# OpenAI / ChatGPT
User-agent: GPTBot
Allow: /
Disallow: /admin/

User-agent: ChatGPT-User
Allow: /

User-agent: OAI-SearchBot
Allow: /

# Anthropic / Claude
User-agent: ClaudeBot
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: Claude-Web
Allow: /

# Perplexity
User-agent: PerplexityBot
Allow: /

# Cohere
User-agent: cohere-ai
Allow: /

# Common Crawl (feeds most open AI datasets)
User-agent: CCBot
Allow: /

# Amazon Alexa / Kendra
User-agent: ia_archiver
Allow: /

# Diffbot (used by many AI knowledge graphs)
User-agent: Diffbot
Allow: /

# You.com
User-agent: YouBot
Allow: /

# Brave Search
User-agent: Brave-AI
Allow: /

# Semrush / Ahrefs / Moz (important for SEO analytics)
User-agent: SemrushBot
Allow: /

User-agent: AhrefsBot
Allow: /

User-agent: MJ12bot
Allow: /

User-agent: DotBot
Allow: /

# ── Sitemap location ─────────────────────────
Sitemap: ${host}/sitemap.xml
Sitemap: ${host}/sitemap-images.xml
`);
});

// ── sitemap.xml (pages) ──────────────────────────────────
router.get('/sitemap.xml', (req, res) => {
  const host = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
  const projects = Project.getAllPublished();
  const now = new Date().toISOString().split('T')[0];

  const urls = [
    { loc: `${host}/`,           priority: '1.0', changefreq: 'weekly',  lastmod: now },
    { loc: `${host}/emmaprep/privacy`, priority: '0.5', changefreq: 'yearly', lastmod: now },
    { loc: `${host}/emmaprep/delete-account`, priority: '0.4', changefreq: 'yearly', lastmod: now },
    ...projects.map(p => ({
      loc: `${host}/projects/${p.slug}`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: p.updated_at ? p.updated_at.split(' ')[0] : now,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
    http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  res.type('application/xml').send(xml);
});

// ── sitemap-images.xml ───────────────────────────────────
// Separate image sitemap helps Google Images index project screenshots
router.get('/sitemap-images.xml', (req, res) => {
  const host = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
  const projects = Project.getAllPublished();

  const entries = projects
    .filter(p => p.cover_image)
    .map(p => `  <url>
    <loc>${host}/projects/${p.slug}</loc>
    <image:image>
      <image:loc>${p.cover_image.startsWith('http') ? p.cover_image : host + p.cover_image}</image:loc>
      <image:title>${p.title} — Takunda Vito Portfolio</image:title>
      <image:caption>${p.short_description}</image:caption>
    </image:image>
  </url>`).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries}
</urlset>`;

  res.type('application/xml').send(xml);
});

// ── humans.txt ──────────────────────────────────────────
// Old-school but still read by some crawlers and fun for humans
router.get('/humans.txt', (req, res) => {
  res.type('text/plain').send(
`/* TEAM */
Engineer & Developer: Takunda Vito
Contact: takunda@vito.ai
WhatsApp: +263 712 251 740
Location: Harare, Zimbabwe

/* THANKS */
Groq — LLM inference
Three.js — 3D globe
Render — hosting

/* SITE */
Last update: ${new Date().toISOString().split('T')[0]}
Standards: HTML5, CSS3, ES2024
Components: Express, EJS, SQLite
Software: VS Code, Node.js
`);
});

// ── .well-known/security.txt ─────────────────────────────
// AI crawlers and security scanners look for this
router.get('/.well-known/security.txt', (req, res) => {
  res.type('text/plain').send(
`Contact: mailto:takunda@vito.ai
Preferred-Languages: en
Canonical: https://takunda.vito.co.zw/.well-known/security.txt
`);
});

export default router;
