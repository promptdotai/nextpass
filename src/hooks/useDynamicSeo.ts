import { useEffect } from 'react';
import {
  PostItem,
  Language,
  ActiveTab,
  TranslationDictionary,
  getPostTitle,
  getPostExcerpt,
  getLocalizedCategory,
} from '../types';
import { LegalTabType } from '../components/LegalModal';

interface UseDynamicSeoProps {
  selectedPost: PostItem | null;
  readingPdfPost: PostItem | null;
  activeTab: ActiveTab;
  legalModal: { isOpen: boolean; tab: LegalTabType };
  currentLang: Language;
  t: TranslationDictionary;
}

const DEFAULT_TITLE = 'Nextpass – AI Tools, Business & Finance Hub & Startup Guides';
const DEFAULT_DESC =
  'Empower your growth with Nextpass. Discover top AI tools, digital finance resources, startup guides, and verified Android APKs across 5 languages.';
const BASE_URL =
  typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
    ? window.location.origin
    : 'https://nextpass.pages.dev';
const DEFAULT_IMAGE = `${BASE_URL}/assets/aistudio/nextpass_icon.png`;

function updateMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let element = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function updateCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function updateJsonLd(schema: Record<string, unknown>) {
  let script = document.getElementById('nextpass-dynamic-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'nextpass-dynamic-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schema, null, 2);
}

export function useDynamicSeo({
  selectedPost,
  readingPdfPost,
  activeTab,
  legalModal,
  currentLang,
  t,
}: UseDynamicSeoProps) {
  useEffect(() => {
    // 1. Post Detail or PDF Reader is open
    const activeItem = selectedPost || readingPdfPost;

    // Sync Google Search Console verification token if saved
    const gscToken = typeof window !== 'undefined' ? localStorage.getItem('nextpass_gsc_verification') : null;
    if (gscToken) {
      updateMetaTag('name', 'google-site-verification', gscToken.trim());
    }

    if (activeItem) {
      const title = getPostTitle(activeItem, currentLang);
      const excerpt = getPostExcerpt(activeItem, currentLang) || DEFAULT_DESC;
      const category = getLocalizedCategory(activeItem.category, t);
      const pageTitle = `${title} | Nextpass ${category}`;
      const itemUrl = `${BASE_URL}/post/${encodeURIComponent(activeItem.id)}`;
      const imageUrl = activeItem.image_url || DEFAULT_IMAGE;

      // Update Document Head
      document.title = pageTitle;
      updateMetaTag('name', 'description', excerpt);
      updateMetaTag('name', 'keywords', `${title}, ${category}, ${activeItem.category}, Nextpass, AI, Business, Blog`);
      updateMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
      updateMetaTag('property', 'og:title', pageTitle);
      updateMetaTag('property', 'og:description', excerpt);
      updateMetaTag('property', 'og:image', imageUrl);
      updateMetaTag('property', 'og:url', itemUrl);
      updateMetaTag('property', 'og:type', activeItem.type === 'app' ? 'product' : 'article');
      updateMetaTag('name', 'twitter:title', pageTitle);
      updateMetaTag('name', 'twitter:description', excerpt);
      updateMetaTag('name', 'twitter:image', imageUrl);
      updateCanonical(itemUrl);

      // Schema.org Structured Data
      if (activeItem.type === 'app') {
        updateJsonLd({
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: title,
          headline: title,
          description: excerpt,
          image: imageUrl,
          url: itemUrl,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Android',
          softwareVersion: activeItem.apk_version || '3.5.2',
          fileSize: activeItem.apk_size || '38 MB',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: String(activeItem.rating || 4.9),
            reviewCount: String(activeItem.downloads_count || 1280),
          },
          publisher: {
            '@type': 'Organization',
            name: 'Nextpass AI Hub',
            logo: DEFAULT_IMAGE,
          },
        });
      } else if (activeItem.type === 'pdf') {
        updateJsonLd({
          '@context': 'https://schema.org',
          '@type': 'DigitalDocument',
          name: title,
          headline: title,
          description: excerpt,
          image: imageUrl,
          url: itemUrl,
          numberOfPages: activeItem.pdf_pages || 100,
          author: {
            '@type': 'Person',
            name: activeItem.author || 'Nextpass Business Editorial',
          },
          inLanguage: currentLang,
          publisher: {
            '@type': 'Organization',
            name: 'Nextpass AI Hub',
            logo: DEFAULT_IMAGE,
          },
        });
      } else {
        updateJsonLd({
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          description: excerpt,
          image: imageUrl,
          url: itemUrl,
          mainEntityOfPage: itemUrl,
          articleSection: category,
          datePublished: activeItem.created_at || '2026-12-01T08:00:00Z',
          dateModified: '2026-12-16T08:00:00Z',
          author: {
            '@type': 'Organization',
            name: activeItem.author || 'Nextpass Editorial',
            url: BASE_URL,
          },
          publisher: {
            '@type': 'Organization',
            name: 'Nextpass AI Hub',
            logo: {
              '@type': 'ImageObject',
              url: DEFAULT_IMAGE,
            },
          },
          inLanguage: currentLang,
        });
      }
      return;
    }

    // 2. Legal Modals
    if (legalModal.isOpen) {
      const legalTitles: Record<LegalTabType, string> = {
        privacy: `Privacy Policy | ${t.brandName}`,
        terms: `Terms of Service | ${t.brandName}`,
        dmca: `Disclaimer & DMCA Policy | ${t.brandName}`,
        about_contact: `About Us & Contact Support | ${t.brandName}`,
      };
      const title = legalTitles[legalModal.tab] || `${t.brandName} Legal`;
      const desc = `Official legal compliance, privacy policies, terms, and transparency documentation for ${t.brandName}.`;
      const url = `${BASE_URL}/${legalModal.tab === 'about_contact' ? 'contact' : legalModal.tab}`;

      document.title = title;
      updateMetaTag('name', 'description', desc);
      updateMetaTag('property', 'og:title', title);
      updateMetaTag('property', 'og:description', desc);
      updateMetaTag('property', 'og:url', url);
      updateMetaTag('property', 'og:image', DEFAULT_IMAGE);
      updateCanonical(url);
      return;
    }

    // 3. Tab Views & Main Home Feed
    let tabTitle = DEFAULT_TITLE;
    let tabDesc = DEFAULT_DESC;
    let tabUrl = BASE_URL;

    if (activeTab === 'category') {
      tabTitle = `${t.exploreByCategory} | ${t.brandName} Business & AI Hub`;
      tabDesc = `Browse all 8 Business & AI categories: AI Tools, Finance, Productivity, Startup Guides, AI Prompts, and E-Books on Nextpass.`;
      tabUrl = `${BASE_URL}/category`;
    } else if (activeTab === 'video_pdf') {
      tabTitle = `${t.tabVideoPdf} – Tutorials & Business Books | ${t.brandName}`;
      tabDesc = `Watch top AI and tech video tutorials and read in-depth startup PDF playbooks directly inside Nextpass.`;
      tabUrl = `${BASE_URL}/video`;
    } else if (activeTab === 'favorite') {
      tabTitle = `${t.tabFavorite} – Your Saved AI Apps & Books | ${t.brandName}`;
      tabDesc = `Access your bookmarked AI tools, verified APKs, and business playbooks for fast offline reference.`;
      tabUrl = `${BASE_URL}/favorite`;
    }

    document.title = tabTitle;
    updateMetaTag('name', 'description', tabDesc);
    updateMetaTag('property', 'og:title', tabTitle);
    updateMetaTag('property', 'og:description', tabDesc);
    updateMetaTag('property', 'og:image', DEFAULT_IMAGE);
    updateMetaTag('property', 'og:url', tabUrl);
    updateMetaTag('property', 'og:type', 'website');
    updateMetaTag('name', 'twitter:title', tabTitle);
    updateMetaTag('name', 'twitter:description', tabDesc);
    updateMetaTag('name', 'twitter:image', DEFAULT_IMAGE);
    updateCanonical(tabUrl);

    // Default WebApplication & WebSite JSON-LD
    updateJsonLd({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Nextpass',
      alternateName: 'نكست باس',
      url: BASE_URL,
      description: DEFAULT_DESC,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Android, Web, iOS',
      inLanguage: ['en', 'am', 'om', 'ti', 'ar'],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    });
  }, [selectedPost, readingPdfPost, activeTab, legalModal, currentLang, t]);
}
