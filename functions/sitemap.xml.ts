/**
 * Cloudflare Pages Function: Dynamic Database-Driven XML Sitemap
 * Route: /sitemap.xml
 * 
 * Compliant with Sitemaps.org 0.9 and Google hreflang multilingual specifications.
 * Queries Supabase for live published posts and returns valid application/xml.
 */

interface Env {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  [key: string]: unknown;
}

interface PostRow {
  id: string;
  slug?: string;
  title?: string;
  created_at?: string;
  updated_at?: string;
  is_featured?: boolean;
  is_trending?: boolean;
}

const BASE_URL = 'https://nextpass.pages.dev';
const LANGUAGES = ['en', 'am', 'om', 'ti', 'ar'] as const;

const CATEGORIES = [
  'tech_business_blog',
  'ai_tools',
  'business_finance',
  'productivity',
  'startup_guides',
  'ai_prompts',
  'tech_news',
  'pdf_books',
  'video_tutorials',
] as const;

const LEGAL_PAGES = ['privacy', 'terms', 'disclaimer', 'contact', 'about'] as const;

const FALLBACK_POSTS: PostRow[] = [
  {
    id: 'nextpass-post-telebirr-superapp',
    created_at: '2026-12-02',
    is_featured: true,
  },
  {
    id: 'nextpass-post-ai-future-guide',
    created_at: '2026-12-05',
    is_trending: true,
  },
  {
    id: 'nextpass-post-fintech-startup-manual',
    created_at: '2026-12-08',
    is_featured: true,
  },
  {
    id: 'nextpass-post-claude-gpt-prompts',
    created_at: '2026-12-10',
    is_trending: true,
  },
  {
    id: 'nextpass-post-ethiopian-ai-revolution-blog',
    created_at: '2026-12-12',
    is_featured: true,
  },
];

function escapeXml(unsafe: unknown): string {
  return String(unsafe ?? '').replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

function renderHreflangs(pagePath: string, baseUrl: string): string {
  const separator = pagePath.includes('?') ? '&amp;' : '?';
  const links = LANGUAGES.map(
    (lang) =>
      `    <xhtml:link rel="alternate" hreflang="${lang}" href="${baseUrl}${pagePath}${separator}lang=${lang}" />`
  );
  links.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${pagePath}" />`);
  return links.join('\n');
}

function formatDate(isoOrDateString?: string): string {
  if (!isoOrDateString) return new Date().toISOString().split('T')[0];
  try {
    const d = new Date(isoOrDateString);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split('T')[0];
    }
  } catch {
    // fallback
  }
  return new Date().toISOString().split('T')[0];
}

export const onRequestGet = async (context: {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
  waitUntil?: (promise: Promise<unknown>) => void;
}): Promise<Response> => {
  let baseUrl = BASE_URL;
  try {
    if (context.request?.url) {
      const origin = new URL(context.request.url).origin;
      if (origin && origin !== 'null') {
        baseUrl = origin;
      }
    }
  } catch {
    baseUrl = BASE_URL;
  }

  const currentDate = new Date().toISOString().split('T')[0];
  const userAgent = (context.request.headers.get('user-agent') || '').toLowerCase();
  const sbUrl = (context.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const sbKey = context.env.VITE_SUPABASE_ANON_KEY || '';

  // Edge Bot Crawler Logging for /sitemap.xml
  const botPatterns = [
    { name: 'Googlebot', regex: /googlebot/i },
    { name: 'Bingbot', regex: /bingbot/i },
    { name: 'TelegramBot', regex: /telegrambot/i },
    { name: 'YandexBot', regex: /yandex/i },
    { name: 'DuckDuckBot', regex: /duckduckbot/i },
    { name: 'Applebot', regex: /applebot/i },
    { name: 'Twitterbot', regex: /twitterbot/i },
    { name: 'FacebookExternalHit', regex: /facebookexternalhit/i },
    { name: 'Bot Crawler', regex: /crawler|spider|bot|crawl/i },
  ];

  const matched = botPatterns.find((b) => b.regex.test(userAgent));
  if (matched && sbUrl && sbKey) {
    const logSitemapCrawl = async () => {
      try {
        const payload = {
          session_id: `bot_sitemap_${matched.name.toLowerCase()}_${Date.now()}`,
          path: '/sitemap.xml',
          platform: 'web',
          visitor_type: 'bot',
          bot_name: matched.name,
          device_type: 'Desktop',
          language: 'en',
          referrer: context.request.headers.get('referer') || null,
          referral_code: null,
          post_id: null,
          post_title: 'Sitemap XML Index',
          category: 'seo',
          read_duration_sec: 1,
          ad_impressions: 0,
          ad_clicks: 0,
        };
        await fetch(`${sbUrl}/rest/v1/page_analytics`, {
          method: 'POST',
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sbKey}`,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          },
          body: JSON.stringify(payload),
        });
      } catch {
        // quiet non-blocking fail
      }
    };

    if (typeof context.waitUntil === 'function') {
      context.waitUntil(logSitemapCrawl());
    } else {
      logSitemapCrawl().catch(() => {});
    }
  }

  // 1. Fetch live posts from Supabase REST API
  let posts: PostRow[] = [];

  if (sbUrl && sbKey) {
    try {
      const endpoint = `${sbUrl}/rest/v1/posts?select=id,title,created_at,is_featured,is_trending&order=created_at.desc&limit=500`;
      const res = await fetch(endpoint, {
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          Accept: 'application/json',
        },
      });
      if (res.ok) {
        const data = (await res.json()) as PostRow[];
        if (Array.isArray(data) && data.length > 0) {
          posts = data;
        }
      }
    } catch (err) {
      console.warn('Sitemap Supabase fetch error, using fallback:', err);
    }
  }

  if (posts.length === 0) {
    posts = FALLBACK_POSTS;
  }

  // 2. Build XML
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">

  <!-- 1. Homepage & Primary Feed -->
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
${renderHreflangs('', baseUrl)}
  </url>

  <!-- 2. Main Categories -->
`;

  for (const cat of CATEGORIES) {
    const catPath = `/category?cat=${cat}`;
    const priority = cat === 'tech_business_blog' ? '0.95' : '0.85';
    xml += `  <url>
    <loc>${baseUrl}${catPath}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${priority}</priority>
${renderHreflangs(catPath, baseUrl)}
  </url>\n`;
  }

  // 3. Media & Video Hub
  xml += `
  <!-- 3. Video & PDF Media Hub -->
  <url>
    <loc>${baseUrl}/video</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
${renderHreflangs('/video', baseUrl)}
  </url>

  <!-- 4. Legal & Compliance Pages -->
`;

  for (const page of LEGAL_PAGES) {
    const legalPath = `/${page}`;
    xml += `  <url>
    <loc>${baseUrl}${legalPath}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.50</priority>
${renderHreflangs(legalPath, baseUrl)}
  </url>\n`;
  }

  xml += `\n  <!-- 5. Published Posts & Articles (${posts.length} entries) -->\n`;

  for (const post of posts) {
    if (!post || !post.id) continue;
    const postDate = formatDate(post.updated_at || post.created_at);
    const postPriority = '0.9';
    const postSlug = post.slug || post.id;
    const postPath = `/post/${encodeURIComponent(postSlug)}`;

    xml += `  <url>
    <loc>${baseUrl}${escapeXml(postPath)}</loc>
    <lastmod>${escapeXml(postDate)}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${postPriority}</priority>
${renderHreflangs(postPath, baseUrl)}
  </url>\n`;
  }

  xml += `</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=14400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
