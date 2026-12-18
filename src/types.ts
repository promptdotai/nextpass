/**
 * Data structures for Nextpass - Futuristic Tech Blog, App Store & Media Hub
 */

export type Language = 'am' | 'en' | 'om' | 'ti' | 'ar';

export type ActiveTab = 'recent' | 'category' | 'video_pdf' | 'favorite';

export type PostType = 'app' | 'article' | 'video' | 'pdf';

export interface CommentItem {
  id: string;
  author: string;
  text: string;
  date: string;
  avatar?: string;
  // Multilingual comment texts & dates
  text_am?: string;
  text_en?: string;
  text_om?: string;
  text_ti?: string;
  text_ar?: string;
  date_am?: string;
  date_en?: string;
  date_om?: string;
  date_ti?: string;
  date_ar?: string;
}

export interface PostItem {
  id: string;
  // Fallback / default values
  title: string;
  excerpt: string;
  content: string;
  category: string;
  type: PostType;
  image_url: string;
  date: string;
  comments_count: number;
  comments: CommentItem[];

  // 5-Language Multilingual Titles
  title_am?: string;
  title_en?: string;
  title_om?: string;
  title_ti?: string;
  title_ar?: string;

  // 5-Language Multilingual Excerpts
  excerpt_am?: string;
  excerpt_en?: string;
  excerpt_om?: string;
  excerpt_ti?: string;
  excerpt_ar?: string;

  // 5-Language Multilingual Contents
  content_am?: string;
  content_en?: string;
  content_om?: string;
  content_ti?: string;
  content_ar?: string;

  // 5-Language Multilingual Dates
  date_am?: string;
  date_en?: string;
  date_om?: string;
  date_ti?: string;
  date_ar?: string;

  // App-specific fields
  apk_url?: string;
  apk_size?: string;
  apk_version?: string;
  downloads_count?: number;
  rating?: number;
  developer?: string;
  screenshots?: string[];

  // Video-specific fields
  video_url?: string;
  duration?: string;
  views_count?: number;

  // PDF-specific fields
  pdf_url?: string;
  pdf_pages?: number;
  author?: string;
  reads_count?: number;

  // Flags
  is_featured?: boolean;
  is_trending?: boolean;
  created_at?: string;
}

export interface CategoryItem {
  id: string;
  nameKey: string;
  iconName: string;
  amName: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
}

import type { TranslationDictionary } from './services/translations';

/**
 * Universal Category Resolution Helper
 * Dynamically resolves any category string (whether stored as Amharic, English, or ID)
 * to the exact translation in the user's active language dictionary.
 */
export function getLocalizedCategory(category: string | undefined | null, t: TranslationDictionary): string {
  if (!category) return t.allCategories || '';
  const lower = category.toLowerCase().trim();

  // 1. AI Tools
  if (lower.includes('ai_tool') || lower.includes('መሳሪያ') || lower.includes('meeshaa ai') || lower.includes('أدوات الذكاء') || (lower.includes('tool') && lower.includes('ai'))) return t.catAiTools;
  // 2. Business & Finance
  if (lower.includes('bus') || lower.includes('finan') || lower.includes('ቢዝነስ') || lower.includes('ፋይናንስ') || lower.includes('daldala') || lower.includes('faayinaansii') || lower.includes('الأعمال') || lower.includes('المالية')) return t.catBusinessFinance;
  // 3. Productivity
  if (lower.includes('prod') || lower.includes('ምርታማነት') || lower.includes('oomishtummaa') || lower.includes('ፍሪያት') || lower.includes('الإنتاجية')) return t.catProductivity;
  // 4. Startup Guides
  if (lower.includes('start') || lower.includes('ስታርትአፕ') || lower.includes('ijaarsa daldalaa') || lower.includes('ስታርትኣፕ') || lower.includes('الشركات الناشئة') || lower.includes('guide')) return t.catStartupGuides;
  // 5. AI Prompts
  if (lower.includes('prompt') || lower.includes('ጥያቄዎች') || lower.includes('ajajawwan') || lower.includes('ሕቶታት') || lower.includes('أوامر')) return t.catAiPrompts;
  // 6. Tech & Business Blog & News
  if (lower.includes('blog') || lower.includes('ብሎግ') || lower.includes('biloogii') || lower.includes('مدونة') || lower.includes('tech_business_blog')) return t.catTechBusinessBlog || 'Tech & Business Blog';
  if (lower.includes('news') || lower.includes('ዜና') || lower.includes('oduu') || lower.includes('أخبار') || lower.includes('tech') || lower.includes('ቴክኖሎጂ')) return t.catTechNews;
  // 7. E-Books (PDF)
  if (lower.includes('pdf') || lower.includes('መጽሐፍ') || lower.includes('book') || lower.includes('kitaaba') || lower.includes('መጽሓፍ') || lower.includes('الكتب')) return t.catPdfBooks;
  // 8. Video Tutorials
  if (lower.includes('video') || lower.includes('ቪዲዮ') || lower.includes('viidiyoo') || lower.includes('ቪዲዮታት') || lower.includes('دروس الفيديو') || lower.includes('tutorial')) return t.catVideoTutorials;

  // General AI / App fallbacks
  if (lower.includes('ai') || lower.includes('አርቴፊሻል')) return t.catAiTools;
  if (lower.includes('app') || lower.includes('አፖች')) return t.catAiTools;

  return category;
}

/**
 * Multi-Language Resolution Helpers with strict language matching
 */
export function getPostTitle(post: PostItem, lang: Language): string {
  const langKey = `title_${lang}` as keyof PostItem;
  const val = post[langKey] as string | undefined;
  if (val && val.trim()) return val;

  // Language prioritized fallbacks
  if (lang === 'en') return post.title_en || post.title || post.title_am || '';
  if (lang === 'om') return post.title_om || post.title_en || post.title_am || post.title || '';
  if (lang === 'ti') return post.title_ti || post.title_am || post.title_en || post.title || '';
  if (lang === 'ar') return post.title_ar || post.title_en || post.title || '';
  return post.title_am || post.title || '';
}

export function getPostExcerpt(post: PostItem, lang: Language): string {
  const langKey = `excerpt_${lang}` as keyof PostItem;
  const val = post[langKey] as string | undefined;
  if (val && val.trim()) return val;

  if (lang === 'en') return post.excerpt_en || post.excerpt || post.excerpt_am || '';
  if (lang === 'om') return post.excerpt_om || post.excerpt_en || post.excerpt_am || post.excerpt || '';
  if (lang === 'ti') return post.excerpt_ti || post.excerpt_am || post.excerpt_en || post.excerpt || '';
  if (lang === 'ar') return post.excerpt_ar || post.excerpt_en || post.excerpt || '';
  return post.excerpt_am || post.excerpt || '';
}

export function getPostContent(post: PostItem, lang: Language): string {
  const langKey = `content_${lang}` as keyof PostItem;
  const val = post[langKey] as string | undefined;
  if (val && val.trim()) return val;

  if (lang === 'en') return post.content_en || post.content || post.content_am || '';
  if (lang === 'om') return post.content_om || post.content_en || post.content_am || post.content || '';
  if (lang === 'ti') return post.content_ti || post.content_am || post.content_en || post.content || '';
  if (lang === 'ar') return post.content_ar || post.content_en || post.content || '';
  return post.content_am || post.content || '';
}

export function getPostDate(post: PostItem, lang: Language): string {
  const langKey = `date_${lang}` as keyof PostItem;
  const val = post[langKey] as string | undefined;
  if (val && val.trim()) return val;

  if (lang === 'en') return post.date_en || 'Dec 2, 2026';
  if (lang === 'om') return post.date_om || 'Muddee 2, 2026';
  if (lang === 'ti') return post.date_ti || 'ታሕሳስ 2, 2026';
  if (lang === 'ar') return post.date_ar || '2 ديسمبر 2026';
  return post.date_am || post.date || 'ህዳር 29, 2026';
}

export function getCommentText(comment: CommentItem, lang: Language): string {
  const langKey = `text_${lang}` as keyof CommentItem;
  const val = comment[langKey] as string | undefined;
  if (val && val.trim()) return val;

  if (lang === 'en') return comment.text_en || comment.text || comment.text_am || '';
  if (lang === 'om') return comment.text_om || comment.text_en || comment.text || '';
  if (lang === 'ti') return comment.text_ti || comment.text_am || comment.text_en || comment.text || '';
  if (lang === 'ar') return comment.text_ar || comment.text_en || comment.text || '';
  return comment.text_am || comment.text || '';
}

export function getCommentDate(comment: CommentItem, lang: Language): string {
  const langKey = `date_${lang}` as keyof CommentItem;
  const val = comment[langKey] as string | undefined;
  if (val && val.trim()) return val;

  if (lang === 'en') return comment.date_en || comment.date || 'Just now';
  if (lang === 'om') return comment.date_om || comment.date_en || 'Amma';
  if (lang === 'ti') return comment.date_ti || comment.date_am || 'ሕጂ';
  if (lang === 'ar') return comment.date_ar || comment.date_en || 'الآن';
  return comment.date_am || comment.date || 'አሁን';
}

export type { TranslationDictionary } from './services/translations';

/* ------------------- UNIVERSAL AD SETTINGS TYPES ------------------- */

export type AdNetworkMode = 'google_admob' | 'google_adsense' | 'third_party_web' | 'custom_direct';

export interface MobileAppAdConfig {
  appId: string;
  bannerAdUnitId: string;
  interstitialAdUnitId: string;
  nativeAdUnitId: string;
  rewardedAdUnitId: string;
}

export interface WebScriptAdConfig {
  topStickyBannerScript: string;
  inFeedNativeScript: string;
  postDetailTopScript: string;
  postDetailBottomScript: string;
  downloadCountdownScript: string;
}

export interface CustomSponsorAdConfig {
  bannerImageUrl: string;
  title: string;
  description: string;
  ctaText: string;
  targetUrl: string;
  badgeText: string;
}

export interface AdSlotToggles {
  topStickyBanner: boolean;
  inFeedNative: boolean;
  postDetailTop: boolean;
  postDetailBottom: boolean;
  downloadCountdown: boolean;
  interstitialOnDownload: boolean;
  interstitialOnPdf: boolean;
}

export interface AdPolicyGuard {
  inFeedFrequency: number; // e.g. 1 ad every 4 posts
  interstitialCooldownSeconds: number; // min seconds between interstitials (e.g. 60s)
  interstitialClickCooldown: number; // action click frequency (e.g. 2 actions)
}

export interface UniversalAdSettings {
  enabled: boolean;
  networkMode: AdNetworkMode;
  mobileAds: MobileAppAdConfig;
  webScripts: WebScriptAdConfig;
  customSponsor: CustomSponsorAdConfig;
  slots: AdSlotToggles;
  guard: AdPolicyGuard;
  updatedAt?: string;
}

export const DEFAULT_AD_SETTINGS: UniversalAdSettings = {
  enabled: true,
  networkMode: 'google_adsense',
  mobileAds: {
    appId: 'ca-app-pub-3940256099942544~3347511713',
    bannerAdUnitId: 'ca-app-pub-3940256099942544/6300978111',
    interstitialAdUnitId: 'ca-app-pub-3940256099942544/1033173712',
    nativeAdUnitId: 'ca-app-pub-3940256099942544/2247696110',
    rewardedAdUnitId: 'ca-app-pub-3940256099942544/5224354917',
  },
  webScripts: {
    topStickyBannerScript: '',
    inFeedNativeScript: '',
    postDetailTopScript: '',
    postDetailBottomScript: '',
    downloadCountdownScript: '',
  },
  customSponsor: {
    bannerImageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    title: 'Nextpass AI Cloud & Superapps',
    description: 'Get verified high-speed mobile apps, business playbooks, and AI tools built for high performance.',
    ctaText: 'Explore More',
    targetUrl: 'https://play.google.com',
    badgeText: 'Sponsored',
  },
  slots: {
    topStickyBanner: false,
    inFeedNative: true,
    postDetailTop: true,
    postDetailBottom: true,
    downloadCountdown: true,
    interstitialOnDownload: true,
    interstitialOnPdf: true,
  },
  guard: {
    inFeedFrequency: 4,
    interstitialCooldownSeconds: 60,
    interstitialClickCooldown: 2,
  },
  updatedAt: new Date().toISOString(),
};

/**
 * Deep normalization for UniversalAdSettings. Guarantees that every nested object
 * (mobileAds, webScripts, customSponsor, slots, guard) is defined and fully populated
 * even when loaded from legacy database records, localStorage, or partial updates.
 */
export function normalizeAdSettings(raw: unknown): UniversalAdSettings {
  const base = DEFAULT_AD_SETTINGS;
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const mobileAds = (obj.mobileAds || obj.appAds || {}) as Record<string, unknown>;
  const webScripts = (obj.webScripts || obj.webAds || {}) as Record<string, unknown>;
  const customSponsor = (obj.customSponsor || obj.directAds || {}) as Record<string, unknown>;
  const slots = (obj.slots || {}) as Record<string, unknown>;
  const guard = (obj.guard || {}) as Record<string, unknown>;

  return {
    enabled: obj.enabled !== undefined ? Boolean(obj.enabled) : base.enabled,
    networkMode: (obj.networkMode as AdNetworkMode) || base.networkMode,
    mobileAds: {
      appId: typeof mobileAds.appId === 'string' ? mobileAds.appId : base.mobileAds.appId,
      bannerAdUnitId: typeof mobileAds.bannerAdUnitId === 'string' ? mobileAds.bannerAdUnitId : base.mobileAds.bannerAdUnitId,
      interstitialAdUnitId: typeof mobileAds.interstitialAdUnitId === 'string' ? mobileAds.interstitialAdUnitId : base.mobileAds.interstitialAdUnitId,
      nativeAdUnitId: typeof mobileAds.nativeAdUnitId === 'string' ? mobileAds.nativeAdUnitId : base.mobileAds.nativeAdUnitId,
      rewardedAdUnitId: typeof mobileAds.rewardedAdUnitId === 'string' ? mobileAds.rewardedAdUnitId : base.mobileAds.rewardedAdUnitId,
    },
    webScripts: {
      topStickyBannerScript: typeof webScripts.topStickyBannerScript === 'string' ? webScripts.topStickyBannerScript : (typeof webScripts.topStickyBanner === 'string' ? webScripts.topStickyBanner : base.webScripts.topStickyBannerScript),
      inFeedNativeScript: typeof webScripts.inFeedNativeScript === 'string' ? webScripts.inFeedNativeScript : (typeof webScripts.inFeedNative === 'string' ? webScripts.inFeedNative : base.webScripts.inFeedNativeScript),
      postDetailTopScript: typeof webScripts.postDetailTopScript === 'string' ? webScripts.postDetailTopScript : (typeof webScripts.postDetailTop === 'string' ? webScripts.postDetailTop : base.webScripts.postDetailTopScript),
      postDetailBottomScript: typeof webScripts.postDetailBottomScript === 'string' ? webScripts.postDetailBottomScript : (typeof webScripts.postDetailBottom === 'string' ? webScripts.postDetailBottom : base.webScripts.postDetailBottomScript),
      downloadCountdownScript: typeof webScripts.downloadCountdownScript === 'string' ? webScripts.downloadCountdownScript : (typeof webScripts.downloadPageScript === 'string' ? webScripts.downloadPageScript : base.webScripts.downloadCountdownScript),
    },
    customSponsor: {
      bannerImageUrl: typeof customSponsor.bannerImageUrl === 'string' ? customSponsor.bannerImageUrl : base.customSponsor.bannerImageUrl,
      title: typeof customSponsor.title === 'string' ? customSponsor.title : base.customSponsor.title,
      description: typeof customSponsor.description === 'string' ? customSponsor.description : (typeof customSponsor.altText === 'string' ? customSponsor.altText : base.customSponsor.description),
      ctaText: typeof customSponsor.ctaText === 'string' ? customSponsor.ctaText : base.customSponsor.ctaText,
      targetUrl: typeof customSponsor.targetUrl === 'string' ? customSponsor.targetUrl : base.customSponsor.targetUrl,
      badgeText: typeof customSponsor.badgeText === 'string' ? customSponsor.badgeText : base.customSponsor.badgeText,
    },
    slots: {
      topStickyBanner: slots.topStickyBanner !== undefined ? Boolean(slots.topStickyBanner) : base.slots.topStickyBanner,
      inFeedNative: slots.inFeedNative !== undefined ? Boolean(slots.inFeedNative) : base.slots.inFeedNative,
      postDetailTop: slots.postDetailTop !== undefined ? Boolean(slots.postDetailTop) : base.slots.postDetailTop,
      postDetailBottom: slots.postDetailBottom !== undefined ? Boolean(slots.postDetailBottom) : base.slots.postDetailBottom,
      downloadCountdown: slots.downloadCountdown !== undefined ? Boolean(slots.downloadCountdown) : (slots.downloadInterstitial !== undefined ? Boolean(slots.downloadInterstitial) : base.slots.downloadCountdown),
      interstitialOnDownload: slots.interstitialOnDownload !== undefined ? Boolean(slots.interstitialOnDownload) : (slots.downloadInterstitial !== undefined ? Boolean(slots.downloadInterstitial) : base.slots.interstitialOnDownload),
      interstitialOnPdf: slots.interstitialOnPdf !== undefined ? Boolean(slots.interstitialOnPdf) : (slots.pdfReaderBanner !== undefined ? Boolean(slots.pdfReaderBanner) : base.slots.interstitialOnPdf),
    },
    guard: {
      inFeedFrequency: typeof guard.inFeedFrequency === 'number' ? guard.inFeedFrequency : base.guard.inFeedFrequency,
      interstitialCooldownSeconds: typeof guard.interstitialCooldownSeconds === 'number' ? guard.interstitialCooldownSeconds : base.guard.interstitialCooldownSeconds,
      interstitialClickCooldown: typeof guard.interstitialClickCooldown === 'number' ? guard.interstitialClickCooldown : base.guard.interstitialClickCooldown,
    },
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : (typeof obj.updated_at === 'string' ? obj.updated_at : base.updatedAt),
  };
}

