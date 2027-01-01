/**
 * Cloudflare Pages Function: Edge SSR & Bot Pre-Rendering for Nextpass Posts
 * Route: /post/:slug or /post/:id
 * 
 * Detects search engine and social media crawlers (Googlebot, Bingbot, Twitter, Facebook, Telegram, WhatsApp, etc.).
 * Human users pass straight through to client-side SPA (context.next()).
 * Crawlers receive full semantic server-rendered HTML with metadata, OpenGraph, Twitter cards, and JSON-LD Schema.
 */

interface Env {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  [key: string]: unknown;
}

interface PostRecord {
  id: string;
  slug?: string;
  title: string;
  excerpt?: string;
  content?: string;
  category?: string;
  type?: string;
  image_url?: string;
  author?: string;
  created_at?: string;
  updated_at?: string;
  title_en?: string;
  title_am?: string;
  excerpt_en?: string;
  excerpt_am?: string;
  content_en?: string;
  content_am?: string;
}

const BASE_URL = 'https://nextpass.pages.dev';

const BOT_USER_AGENTS = [
  'googlebot',
  'bingbot',
  'telegrambot',
  'facebookexternalhit',
  'twitterbot',
  'whatsapp',
  'linkedinbot',
  'applebot',
  'yandex',
  'duckduckbot',
  'slurp',
  'baiduspider',
  'discordbot',
  'slackbot',
  'pinterest',
  'skypeuripreview',
  'rogerbot',
  'w3c_validator',
  'embedly',
  'quora link preview',
];

const FALLBACK_POSTS: Record<string, PostRecord> = {
  'nextpass-post-telebirr-superapp': {
    id: 'nextpass-post-telebirr-superapp',
    title: 'Telebirr SuperApp (v3.5.2) Official APK & Digital Mobile Finance Platform',
    excerpt: 'Official verified release of Telebirr SuperApp featuring instant multi-bank settlements, utility billings, and merchant micro-financing.',
    content: '<p>Telebirr SuperApp is Ethiopia\'s premier digital wallet and mobile finance ecosystem, engineered for frictionless, secure economic transactions. Verified and cryptographically audited on Nextpass.</p><h3>Core Financial Capabilities in v3.5.2:</h3><ul><li>Instant real-time fund transfers between major commercial banking institutions</li><li>Zero-fee merchant QR code and contactless payment processing</li><li>Direct integration for utility settlements, telecom services, and airline bookings</li><li>Biometric authentication with hardware-level cryptographic key storage</li></ul>',
    category: 'business_finance',
    type: 'app',
    image_url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&h=675&q=80',
    author: 'Nextpass Editorial',
    created_at: '2026-12-02T10:00:00Z',
  },
  'nextpass-post-ai-future-guide': {
    id: 'nextpass-post-ai-future-guide',
    title: 'AI Transformation Roadmap: How Generative Intelligence is Reshaping Emerging Markets',
    excerpt: 'An executive deep-dive into autonomous agent workflows, multilingual LLM fine-tuning, and scalable enterprise intelligence in 2026.',
    content: '<p>Generative Artificial Intelligence has shifted from speculative experimentation to core operational infrastructure. Across emerging tech economies, companies deploying multimodal reasoning engines are seeing 40% reductions in workflow latency.</p><h3>Key Transformation Pillars:</h3><ul><li>Autonomous agent execution loops for customer support and automated invoicing</li><li>Fine-tuning localized language models on Amharic, Oromo, and regional dialects</li><li>Edge intelligence running securely on mobile hardware without continuous cloud connectivity</li></ul>',
    category: 'tech_business_blog',
    type: 'article',
    image_url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&h=675&q=80',
    author: 'Nextpass Editorial',
    created_at: '2026-12-05T12:00:00Z',
  },
  'nextpass-post-fintech-startup-manual': {
    id: 'nextpass-post-fintech-startup-manual',
    title: 'Digital Payments & Fintech Launch Manual 2026 (PDF & Audio Guide)',
    excerpt: 'Comprehensive architectural guide covering microservice payment rails, PCI-DSS compliance, API gateways, and wallet ledger reconciliation.',
    content: '<p>A definitive blueprint for software architects and technical founders building financial applications in 2026. Includes battle-tested database schemas and regulatory compliance checklists.</p>',
    category: 'startup_guides',
    type: 'pdf',
    image_url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&h=675&q=80',
    author: 'Nextpass Editorial',
    created_at: '2026-12-08T09:00:00Z',
  },
  'nextpass-post-claude-gpt-prompts': {
    id: 'nextpass-post-claude-gpt-prompts',
    title: '50 Enterprise Production Prompts for Claude 3.5 Sonnet & GPT-4o (Cheat Sheet)',
    excerpt: 'Curated collection of deterministic system prompts for automated code audits, financial sentiment analysis, and schema migrations.',
    content: '<p>Stop dealing with non-deterministic LLM hallucinations. This tested prompt library enforces strict JSON schemas, chain-of-thought verification, and boundary condition handling.</p>',
    category: 'ai_prompts',
    type: 'article',
    image_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&h=675&q=80',
    author: 'Nextpass Editorial',
    created_at: '2026-12-10T14:00:00Z',
  },
  'nextpass-post-ethiopian-ai-revolution-blog': {
    id: 'nextpass-post-ethiopian-ai-revolution-blog',
    title: 'Ethiopia’s Tech Ecosystem in 2026: AI Infrastructure, 5G Expansion & Digital Sovereign Cloud',
    excerpt: 'How rapid telecommunications deregulation, data center expansions, and nationwide AI education programs are establishing East Africa’s Silicon Corridor.',
    content: '<p>With over 40 data centers commissioned and nationwide high-speed connectivity expanding, Ethiopia is rapidly transforming into an African technology powerhouse.</p>',
    category: 'tech_business_blog',
    type: 'article',
    image_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&h=675&q=80',
    author: 'Nextpass Editorial',
    created_at: '2026-12-12T16:00:00Z',
  },
};

function escapeHtml(unsafe: unknown): string {
  return String(unsafe ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

interface PagesContext<EnvType = unknown> {
  request: Request;
  env: EnvType;
  params: Record<string, string | string[] | undefined>;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
  waitUntil?: (promise: Promise<unknown>) => void;
}

export const onRequest = async (context: PagesContext<Env>): Promise<Response> => {
  const { request, env, params, next } = context;
  const userAgent = (request.headers.get('user-agent') || '').toLowerCase();

  // 1. Check if crawler / bot
  const isBot = BOT_USER_AGENTS.some((bot) => userAgent.includes(bot));

  // Human user -> pass through to client-side SPA
  if (!isBot) {
    return next();
  }

  // Extract exact bot name
  let botName = 'Bot Crawler';
  const matchedBot = BOT_USER_AGENTS.find((b) => userAgent.includes(b));
  if (matchedBot) {
    if (matchedBot === 'googlebot') botName = 'Googlebot';
    else if (matchedBot === 'bingbot') botName = 'Bingbot';
    else if (matchedBot === 'telegrambot') botName = 'TelegramBot';
    else if (matchedBot === 'twitterbot') botName = 'Twitterbot';
    else if (matchedBot === 'facebookexternalhit') botName = 'FacebookExternalHit';
    else if (matchedBot === 'whatsapp') botName = 'WhatsApp';
    else if (matchedBot === 'linkedinbot') botName = 'LinkedInBot';
    else if (matchedBot === 'applebot') botName = 'Applebot';
    else if (matchedBot === 'yandex') botName = 'YandexBot';
    else if (matchedBot === 'duckduckbot') botName = 'DuckDuckBot';
    else botName = matchedBot.charAt(0).toUpperCase() + matchedBot.slice(1);
  }

  // 2. Extract slug / id from params
  let targetId = '';
  if (Array.isArray(params.slug)) {
    targetId = params.slug.join('/');
  } else if (typeof params.slug === 'string') {
    targetId = params.slug;
  }
  targetId = decodeURIComponent(targetId).trim();

  if (!targetId) {
    return next();
  }

  // 3. Query Supabase for post
  let post: PostRecord | null = null;
  const sbUrl = (env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const sbKey = env.VITE_SUPABASE_ANON_KEY || '';

  if (sbUrl && sbKey) {
    try {
      const endpoint = `${sbUrl}/rest/v1/posts?id=eq.${encodeURIComponent(targetId)}&select=*`;
      const res = await fetch(endpoint, {
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          Accept: 'application/json',
        },
      });
      if (res.ok) {
        const rows = (await res.json()) as PostRecord[];
        if (Array.isArray(rows) && rows.length > 0) {
          post = rows[0];
        }
      }
    } catch (err) {
      console.warn('Bot edge SSR Supabase lookup error:', err);
    }
  }

  // Fallback lookup
  if (!post) {
    post = FALLBACK_POSTS[targetId] || null;
    if (!post) {
      const foundKey = Object.keys(FALLBACK_POSTS).find(
        (k) => k.toLowerCase() === targetId.toLowerCase()
      );
      if (foundKey) {
        post = FALLBACK_POSTS[foundKey];
      }
    }
  }

  // If still not found, let client handle 404
  if (!post) {
    return next();
  }

  // Edge Bot Analytics Ingestion (Non-blocking context.waitUntil)
  if (sbUrl && sbKey) {
    const logBotCrawl = async () => {
      try {
        let pathname = `/post/${targetId}`;
        let referralCode: string | null = null;
        try {
          const reqUrl = new URL(request.url);
          pathname = reqUrl.pathname;
          referralCode = reqUrl.searchParams.get('ref') || reqUrl.searchParams.get('partner');
        } catch {
          // fallback
        }
        const payload = {
          session_id: `bot_${botName.toLowerCase()}_${Date.now()}`,
          path: pathname,
          platform: 'web',
          visitor_type: 'bot',
          bot_name: botName,
          device_type: 'Desktop',
          language: 'en',
          referrer: request.headers.get('referer') || null,
          referral_code: referralCode,
          post_id: post?.id || targetId,
          post_title: post?.title || null,
          category: post?.category || null,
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
      context.waitUntil(logBotCrawl());
    } else {
      logBotCrawl().catch(() => {});
    }
  }

  // 4. Generate Semantic Pre-rendered HTML for Crawlers
  let baseUrl = BASE_URL;
  try {
    if (request?.url) {
      const origin = new URL(request.url).origin;
      if (origin && origin !== 'null') {
        baseUrl = origin;
      }
    }
  } catch {
    baseUrl = BASE_URL;
  }

  const postTitle = post.title_en || post.title || 'Nextpass Article';
  const rawExcerpt = post.excerpt_en || post.excerpt || stripHtml(post.content || '').substring(0, 160);
  const postExcerpt = rawExcerpt || 'Empower your growth with Nextpass AI tools, financial resources, and startup guides.';
  const postContent = post.content_en || post.content || `<p>${postExcerpt}</p>`;
  const postImage = post.image_url || `${baseUrl}/assets/aistudio/nextpass_icon.png`;
  const postUrl = `${baseUrl}/post/${encodeURIComponent(post.id)}`;
  const postCategory = post.category || 'tech_business_blog';
  const postDate = post.created_at || new Date().toISOString();
  const authorName = post.author || 'Nextpass Editorial';

  const categoryLabels: Record<string, string> = {
    tech_business_blog: 'Tech & Business Blog',
    ai_tools: 'AI Tools',
    business_finance: 'Business & Finance',
    productivity: 'Productivity',
    startup_guides: 'Startup Guides',
    ai_prompts: 'AI Prompts',
    tech_news: 'Tech News',
    pdf_books: 'PDF Books & Guides',
    video_tutorials: 'Video Tutorials',
  };
  const categoryName = categoryLabels[postCategory] || 'Technology';

  // Schema.org Article + BreadcrumbList JSON-LD
  const schemaArticle = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    headline: postTitle,
    description: postExcerpt,
    image: [postImage],
    datePublished: postDate,
    dateModified: post.updated_at || postDate,
    author: {
      '@type': 'Organization',
      name: authorName,
      url: baseUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Nextpass',
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/assets/aistudio/nextpass_icon.png`,
      },
    },
    articleSection: categoryName,
    inLanguage: ['en', 'am', 'om', 'ti', 'ar'],
  };

  const schemaBreadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${baseUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: categoryName,
        item: `${baseUrl}/category?cat=${postCategory}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: postTitle,
        item: postUrl,
      },
    ],
  };

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(postTitle)} – Nextpass</title>
  <meta name="description" content="${escapeHtml(postExcerpt)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
  <link rel="canonical" href="${escapeHtml(postUrl)}" />

  <!-- Multilingual Alternates -->
  <link rel="alternate" hreflang="en" href="${escapeHtml(postUrl)}?lang=en" />
  <link rel="alternate" hreflang="am" href="${escapeHtml(postUrl)}?lang=am" />
  <link rel="alternate" hreflang="om" href="${escapeHtml(postUrl)}?lang=om" />
  <link rel="alternate" hreflang="ti" href="${escapeHtml(postUrl)}?lang=ti" />
  <link rel="alternate" hreflang="ar" href="${escapeHtml(postUrl)}?lang=ar" />
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(postUrl)}" />

  <!-- OpenGraph Metadata -->
  <meta property="og:site_name" content="Nextpass" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escapeHtml(postTitle)}" />
  <meta property="og:description" content="${escapeHtml(postExcerpt)}" />
  <meta property="og:url" content="${escapeHtml(postUrl)}" />
  <meta property="og:image" content="${escapeHtml(postImage)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="675" />
  <meta property="article:published_time" content="${escapeHtml(postDate)}" />
  <meta property="article:section" content="${escapeHtml(categoryName)}" />
  <meta property="article:author" content="${escapeHtml(authorName)}" />

  <!-- Twitter / X Cards -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@NextpassAI" />
  <meta name="twitter:title" content="${escapeHtml(postTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(postExcerpt)}" />
  <meta name="twitter:image" content="${escapeHtml(postImage)}" />

  <!-- Structured Data JSON-LD -->
  <script type="application/ld+json">
${JSON.stringify(schemaArticle, null, 2)}
  </script>
  <script type="application/ld+json">
${JSON.stringify(schemaBreadcrumb, null, 2)}
  </script>
  <style>
    body { font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.65; color: #1A1918; max-width: 800px; margin: 0 auto; padding: 20px; background: #F5F4EF; }
    header { padding: 16px 0; border-bottom: 1px solid #E0DDD5; margin-bottom: 24px; }
    header a { font-family: "Lora", Georgia, serif; font-size: 22px; font-weight: 700; color: #D97757; text-decoration: none; letter-spacing: -0.02em; }
    nav ol { list-style: none; padding: 0; display: flex; gap: 8px; font-size: 13px; color: #5C5A55; margin-bottom: 24px; flex-wrap: wrap; }
    nav a { color: #D97757; text-decoration: none; }
    h1, h2, h3 { font-family: "Lora", Georgia, serif; color: #1A1918; }
    h1 { font-size: 28px; line-height: 1.3; margin-bottom: 12px; }
    .meta { font-size: 13px; color: #5C5A55; margin-bottom: 20px; }
    .hero-img { width: 100%; height: auto; border-radius: 12px; border: 1px solid #E0DDD5; margin: 20px 0; aspect-ratio: 16/9; object-fit: cover; }
    .content { font-size: 16px; color: #1A1918; line-height: 1.7; }
    footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid #E0DDD5; font-size: 13px; color: #5C5A55; text-align: center; }
  </style>
</head>
<body>
  <header>
    <a href="${baseUrl}/">Nextpass</a>
  </header>
  <nav aria-label="Breadcrumb">
    <ol>
      <li><a href="${baseUrl}/">Home</a> &gt; </li>
      <li><a href="${baseUrl}/category?cat=${escapeHtml(postCategory)}">${escapeHtml(categoryName)}</a> &gt; </li>
      <li aria-current="page">${escapeHtml(postTitle)}</li>
    </ol>
  </nav>
  <main>
    <article>
      <h1>${escapeHtml(postTitle)}</h1>
      <div class="meta">
        <time datetime="${escapeHtml(postDate)}">${escapeHtml(postDate.split('T')[0])}</time> ·
        <span>${escapeHtml(authorName)}</span> ·
        <span>${escapeHtml(categoryName)}</span>
      </div>
      <img src="${escapeHtml(postImage)}" alt="${escapeHtml(postTitle)}" class="hero-img" loading="eager" />
      <div class="content">
        ${postContent}
      </div>
    </article>
  </main>
  <footer>
    <p>&copy; ${new Date().getFullYear()} Nextpass. Official AI Tools &amp; Business Intelligence Platform.</p>
  </footer>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'X-Robots-Tag': 'index, follow',
    },
  });
};
