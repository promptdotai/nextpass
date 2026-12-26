/**
 * Dynamic Sitemap XML Generator & Exporter for Google Search Console
 * Compliant with Sitemaps.org 0.9 protocol and Google hreflang multilingual specifications.
 */

import { PostItem } from '../types';

export const BASE_CANONICAL_URL = 'https://nextpass.pages.dev';

const LANGUAGES = ['en', 'am', 'om', 'ti', 'ar'] as const;

export function generateSitemapXml(
  posts: PostItem[] = [],
  baseUrl = (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
    ? window.location.origin
    : BASE_CANONICAL_URL)
): string {
  const currentDate = new Date().toISOString().split('T')[0];

  const escapeXml = (unsafe: unknown): string => {
    return String(unsafe ?? '').replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
        default: return c;
      }
    });
  };

  const renderHreflangs = (pagePath: string): string => {
    const separator = pagePath.includes('?') ? '&amp;' : '?';
    return LANGUAGES.map(
      (lang) =>
        `    <xhtml:link rel="alternate" hreflang="${lang}" href="${baseUrl}${pagePath}${separator}lang=${lang}" />`
    ).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${pagePath}" />`;
  };

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">

  <!-- 1. Homepage & Primary Feed -->
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
${renderHreflangs('')}
  </url>

  <!-- 2. Tech & Business Blog Hub -->
  <url>
    <loc>${baseUrl}/category?cat=tech_business_blog</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.95</priority>
${renderHreflangs('/category?cat=tech_business_blog')}
  </url>

  <!-- 3. Primary Categories -->
  <url>
    <loc>${baseUrl}/category?cat=ai_tools</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
${renderHreflangs('/category?cat=ai_tools')}
  </url>
  <url>
    <loc>${baseUrl}/category?cat=business_finance</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
${renderHreflangs('/category?cat=business_finance')}
  </url>
  <url>
    <loc>${baseUrl}/category?cat=startup_guides</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
${renderHreflangs('/category?cat=startup_guides')}
  </url>
  <url>
    <loc>${baseUrl}/category?cat=productivity</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
${renderHreflangs('/category?cat=productivity')}
  </url>
  <url>
    <loc>${baseUrl}/category?cat=ai_prompts</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.80</priority>
${renderHreflangs('/category?cat=ai_prompts')}
  </url>
  <url>
    <loc>${baseUrl}/category?cat=pdf_books</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
${renderHreflangs('/category?cat=pdf_books')}
  </url>
  <url>
    <loc>${baseUrl}/category?cat=video_tutorials</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
${renderHreflangs('/category?cat=video_tutorials')}
  </url>

  <!-- 4. Media & Video Hub -->
  <url>
    <loc>${baseUrl}/video</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
${renderHreflangs('/video')}
  </url>

  <!-- 5. Legal & Compliance Pages -->
  <url>
    <loc>${baseUrl}/privacy</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.50</priority>
${renderHreflangs('/privacy')}
  </url>
  <url>
    <loc>${baseUrl}/terms</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.50</priority>
${renderHreflangs('/terms')}
  </url>
  <url>
    <loc>${baseUrl}/disclaimer</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.50</priority>
${renderHreflangs('/disclaimer')}
  </url>
  <url>
    <loc>${baseUrl}/contact</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.50</priority>
${renderHreflangs('/contact')}
  </url>

  <!-- 6. Published Articles, Apps, Guides & Media Posts -->
`;

  (posts || []).filter((p) => Boolean(p && p.id)).forEach((post) => {
    const postDate = post.created_at || currentDate;
    const postPriority = post.is_featured ? '0.90' : post.is_trending ? '0.85' : '0.80';
    const postPath = `/post/${encodeURIComponent(String(post.id))}`;

    xml += `  <url>
    <loc>${baseUrl}${escapeXml(postPath)}</loc>
    <lastmod>${escapeXml(postDate)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${postPriority}</priority>
${renderHreflangs(postPath)}
  </url>\n`;
  });

  xml += `</urlset>\n`;
  return xml;
}

export function downloadSitemapFile(xmlContent: string, filename = 'sitemap.xml'): void {
  const blob = new Blob([xmlContent], { type: 'application/xml;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function getSitemapUrlCount(posts: PostItem[] = []): number {
  // 1 (home) + 8 (categories) + 1 (video) + 4 (legal) + posts count
  return 14 + posts.length;
}
