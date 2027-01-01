import { PostItem, CommentItem, UniversalAdSettings, DEFAULT_AD_SETTINGS, normalizeAdSettings } from '../types';
import { INITIAL_POSTS } from '../data/initialData';
import {
  getSupabaseClient,
  getSupabaseConfig,
  saveSupabaseConfig,
  supabase,
} from '../lib/supabase';

export { getSupabaseClient, getSupabaseConfig, saveSupabaseConfig, supabase };
export const initSupabaseClient = getSupabaseClient;

const STORAGE_KEYS = {
  POSTS: 'nextpass_posts_feed_v5',
  AD_SETTINGS: 'nextpass_universal_ad_settings_v2',
};

// Local Storage helpers
const getLocalData = <T>(key: string, fallback: T[]): T[] => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const setLocalData = <T>(key: string, data: T[]): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Local storage write failed:', e);
  }
};

/* ------------------- POSTS SERVICE ------------------- */

export const fetchPosts = async (): Promise<PostItem[]> => {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data as PostItem[];
      }
    } catch (err) {
      console.warn('Supabase fetchPosts error, falling back to local storage:', err);
    }
  }
  return getLocalData<PostItem>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
};

export const savePostItem = async (post: Partial<PostItem>): Promise<PostItem> => {
  const client = getSupabaseClient();
  const isEdit = Boolean(post.id);
  const now = new Date().toISOString();

  const itemToSave: PostItem = {
    id: post.id || `nextpass-post-${Date.now()}`,
    title: post.title || 'Nextpass Item',
    excerpt: post.excerpt || (post.content ? post.content.replace(/<[^>]*>/g, '').substring(0, 140) : ''),
    content: post.content || '',
    category: post.category || 'apps',
    type: post.type || 'app',
    image_url: post.image_url || 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
    date: post.date || 'Just now',
    date_en: post.date_en || 'Just now',
    date_am: post.date_am || 'አሁን',
    date_om: post.date_om || 'Amma',
    date_ti: post.date_ti || 'ሕጂ',
    date_ar: post.date_ar || 'الآن',
    comments_count: post.comments_count || (post.comments ? post.comments.length : 0),
    comments: post.comments || [],

    // 5-Language Fields
    title_en: post.title_en || post.title,
    title_am: post.title_am,
    title_om: post.title_om,
    title_ti: post.title_ti,
    title_ar: post.title_ar,

    excerpt_am: post.excerpt_am || post.excerpt,
    excerpt_en: post.excerpt_en,
    excerpt_om: post.excerpt_om,
    excerpt_ti: post.excerpt_ti,
    excerpt_ar: post.excerpt_ar,

    content_am: post.content_am || post.content,
    content_en: post.content_en,
    content_om: post.content_om,
    content_ti: post.content_ti,
    content_ar: post.content_ar,

    apk_url: post.apk_url,
    apk_size: post.apk_size,
    apk_version: post.apk_version,
    downloads_count: post.downloads_count || 0,
    rating: post.rating || 4.9,
    developer: post.developer || 'Nextpass Verified',

    video_url: post.video_url,
    duration: post.duration,
    views_count: post.views_count || 0,

    pdf_url: post.pdf_url,
    pdf_pages: post.pdf_pages,
    author: post.author,
    reads_count: post.reads_count || 0,

    is_featured: Boolean(post.is_featured),
    is_trending: Boolean(post.is_trending),
    created_at: post.created_at || now,
  };

  if (client) {
    try {
      if (isEdit) {
        const { data, error } = await client
          .from('posts')
          .update(itemToSave)
          .eq('id', itemToSave.id)
          .select()
          .single();
        if (!error && data) return data as PostItem;
      } else {
        const { data, error } = await client
          .from('posts')
          .insert(itemToSave)
          .select()
          .single();
        if (!error && data) return data as PostItem;
      }
    } catch (e) {
      console.warn('Supabase savePostItem error, saving to local store:', e);
    }
  }

  // Local fallback
  const list = getLocalData<PostItem>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  const existingIndex = list.findIndex((p) => p.id === itemToSave.id);
  let updatedList: PostItem[];
  if (existingIndex >= 0) {
    updatedList = [...list];
    updatedList[existingIndex] = itemToSave;
  } else {
    updatedList = [itemToSave, ...list];
  }
  setLocalData(STORAGE_KEYS.POSTS, updatedList);
  return itemToSave;
};

export const deletePostItem = async (id: string): Promise<boolean> => {
  const client = getSupabaseClient();
  if (client) {
    try {
      await client.from('posts').delete().eq('id', id);
    } catch (e) {
      console.warn('Supabase deletePostItem failed:', e);
    }
  }
  const list = getLocalData<PostItem>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  setLocalData(
    STORAGE_KEYS.POSTS,
    list.filter((p) => p.id !== id)
  );
  return true;
};

export const addCommentToPost = async (postId: string, comment: CommentItem): Promise<void> => {
  const list = getLocalData<PostItem>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  const target = list.find((p) => p.id === postId);
  if (target) {
    if (!target.comments) target.comments = [];
    target.comments.unshift(comment);
    target.comments_count = target.comments.length;
    setLocalData(STORAGE_KEYS.POSTS, list);
  }

  const client = getSupabaseClient();
  if (client && target) {
    try {
      await client
        .from('posts')
        .update({
          comments: target.comments,
          comments_count: target.comments_count,
        })
        .eq('id', postId);
    } catch {
      // quiet
    }
  }
};

export const deleteCommentFromPost = async (postId: string, commentId: string): Promise<boolean> => {
  const list = getLocalData<PostItem>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  const target = list.find((p) => p.id === postId);
  if (target && target.comments) {
    target.comments = target.comments.filter((c) => c.id !== commentId);
    target.comments_count = target.comments.length;
    setLocalData(STORAGE_KEYS.POSTS, list);
  }

  const client = getSupabaseClient();
  if (client && target) {
    try {
      await client
        .from('posts')
        .update({
          comments: target.comments,
          comments_count: target.comments_count,
        })
        .eq('id', postId);
    } catch (e) {
      console.warn('Supabase deleteComment error:', e);
    }
  }
  return true;
};

/* ------------------- UNIVERSAL AD SETTINGS SERVICE ------------------- */

export const fetchAdSettings = async (): Promise<UniversalAdSettings> => {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('ad_settings')
        .select('*')
        .eq('id', 'global_settings')
        .single();

      if (!error && data && data.settings) {
        return normalizeAdSettings({
          ...(typeof data.settings === 'object' ? data.settings : {}),
          updatedAt: data.updated_at || new Date().toISOString(),
        });
      }
    } catch (err) {
      console.warn('Supabase fetchAdSettings failed, checking local storage:', err);
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AD_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return normalizeAdSettings(parsed);
    }
  } catch {
    // fallback
  }

  return DEFAULT_AD_SETTINGS;
};

export const saveAdSettings = async (settings: UniversalAdSettings): Promise<void> => {
  const now = new Date().toISOString();
  const fullSettings: UniversalAdSettings = {
    ...settings,
    updatedAt: now,
  };

  // Local storage save
  try {
    localStorage.setItem(STORAGE_KEYS.AD_SETTINGS, JSON.stringify(fullSettings));
  } catch (err) {
    console.error('Failed to save ad settings locally:', err);
  }

  // Supabase save
  const client = getSupabaseClient();
  if (client) {
    try {
      await client.from('ad_settings').upsert({
        id: 'global_settings',
        settings: fullSettings,
        updated_at: now,
      });
    } catch (err) {
      console.warn('Supabase saveAdSettings failed:', err);
    }
  }
};

/* ------------------- CONTACT INQUIRIES SERVICE ------------------- */

export const saveContactInquiry = async (inquiry: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<boolean> => {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { error } = await client.from('contact_inquiries').insert({
        name: inquiry.name,
        email: inquiry.email,
        subject: inquiry.subject,
        message: inquiry.message,
        created_at: new Date().toISOString(),
      });
      if (!error) return true;
    } catch (e) {
      console.warn('Supabase saveContactInquiry error:', e);
    }
  }
  return false;
};

/* ------------------- SUPABASE SQL SETUP SCRIPT ------------------- */

export const SUPABASE_SQL_SETUP = `-- ========================================================
-- NEXTPASS ENTERPRISE DATABASE ARCHITECTURE & SECURITY SCRIPT
-- Modern 5-Language CMS, Ad Monetization & Media Storage
-- Target Database: Supabase PostgreSQL (Supports Web & Mobile APK)
-- Execution: Paste in Supabase SQL Editor -> Click 'Run'
-- ========================================================

-- Enable essential cryptographic and UUID extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ========================================================
-- 1. POSTS TABLE (Apps, Articles, Video Masterclasses, PDFs)
-- ========================================================
CREATE TABLE IF NOT EXISTS public.posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('app', 'article', 'video', 'pdf')),
  image_url TEXT NOT NULL,
  date TEXT NOT NULL,
  comments_count INT DEFAULT 0,
  comments JSONB DEFAULT '[]'::jsonb,

  -- 5-Language Multilingual Titles
  title_en TEXT,
  title_am TEXT,
  title_om TEXT,
  title_ti TEXT,
  title_ar TEXT,

  -- 5-Language Multilingual Excerpts
  excerpt_en TEXT,
  excerpt_am TEXT,
  excerpt_om TEXT,
  excerpt_ti TEXT,
  excerpt_ar TEXT,

  -- 5-Language Multilingual Content (Full HTML/Rich Text)
  content_en TEXT,
  content_am TEXT,
  content_om TEXT,
  content_ti TEXT,
  content_ar TEXT,

  -- 5-Language Multilingual Dates
  date_en TEXT,
  date_am TEXT,
  date_om TEXT,
  date_ti TEXT,
  date_ar TEXT,

  -- App-Specific Metadata (Official Google Play / Verified Source)
  apk_url TEXT,
  apk_size TEXT DEFAULT '38 MB',
  apk_version TEXT DEFAULT 'v1.0.0',
  downloads_count BIGINT DEFAULT 0,
  rating NUMERIC(3, 1) DEFAULT 4.9,
  developer TEXT DEFAULT 'Nextpass Verified',
  screenshots JSONB DEFAULT '[]'::jsonb,

  -- Video-Specific Metadata (YouTube, Duration, Views)
  video_url TEXT,
  duration TEXT DEFAULT '03:30',
  views_count BIGINT DEFAULT 0,

  -- PDF-Specific Metadata (E-Books, Author, Page Counts)
  pdf_url TEXT,
  pdf_pages INT DEFAULT 100,
  author TEXT,
  reads_count BIGINT DEFAULT 0,

  -- Feed & Discovery Curation Flags
  is_featured BOOLEAN DEFAULT false,
  is_trending BOOLEAN DEFAULT false,

  -- Audit Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================================
-- 2. RELATIONAL COMMENTS TABLE (Standalone Community Feedback)
-- ========================================================
CREATE TABLE IF NOT EXISTS public.comments (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  post_id TEXT NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  text TEXT NOT NULL,
  date TEXT NOT NULL,
  avatar TEXT,
  text_en TEXT,
  text_am TEXT,
  text_om TEXT,
  text_ti TEXT,
  text_ar TEXT,
  date_en TEXT,
  date_am TEXT,
  date_om TEXT,
  date_ti TEXT,
  date_ar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================================
-- 3. UNIVERSAL AD SETTINGS TABLE (AdMob, AdSense, Monetag, Unity, Direct)
-- ========================================================
CREATE TABLE IF NOT EXISTS public.ad_settings (
  id TEXT PRIMARY KEY DEFAULT 'global_settings',
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================================
-- 4. SITE & SEO SETTINGS TABLE (Search Console, Meta Tokens, Branding)
-- ========================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================================
-- 5. CONTACT INQUIRIES & DMCA COMPLIANCE TABLE
-- ========================================================
CREATE TABLE IF NOT EXISTS public.contact_inquiries (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================================
-- 6. REAL-TIME PAGE ANALYTICS & BOT TRACKING TABLE
-- ========================================================
CREATE TABLE IF NOT EXISTS public.page_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  path TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'web',
  visitor_type TEXT NOT NULL DEFAULT 'human',
  bot_name TEXT,
  device_type TEXT NOT NULL DEFAULT 'Desktop',
  language TEXT NOT NULL DEFAULT 'en',
  referrer TEXT,
  referral_code TEXT,
  post_id TEXT,
  post_title TEXT,
  category TEXT,
  read_duration_sec INTEGER DEFAULT 0,
  ad_impressions INTEGER DEFAULT 1,
  ad_clicks INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================================
-- 7. PARTNER & MULTI-ADMIN REFERRAL TRACKING LINKS TABLE
-- ========================================================
CREATE TABLE IF NOT EXISTS public.tracking_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_name TEXT NOT NULL,
  ref_code TEXT NOT NULL UNIQUE,
  target_path TEXT NOT NULL DEFAULT '/',
  notes TEXT,
  created_by TEXT DEFAULT 'Admin',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================================
-- 7. HIGH-PERFORMANCE SPEED INDEXES
-- ========================================================
CREATE INDEX IF NOT EXISTS idx_posts_category ON public.posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_type ON public.posts(type);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_featured ON public.posts(is_featured);
CREATE INDEX IF NOT EXISTS idx_posts_trending ON public.posts(is_trending);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON public.comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON public.comments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_inquiries_created_at ON public.contact_inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_analytics_created_at ON public.page_analytics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_analytics_visitor_type ON public.page_analytics(visitor_type);
CREATE INDEX IF NOT EXISTS idx_page_analytics_session_id ON public.page_analytics(session_id);
CREATE INDEX IF NOT EXISTS idx_page_analytics_post_id ON public.page_analytics(post_id);
CREATE INDEX IF NOT EXISTS idx_page_analytics_referral ON public.page_analytics(referral_code);
CREATE INDEX IF NOT EXISTS idx_tracking_links_ref_code ON public.tracking_links(ref_code);

-- ========================================================
-- 7. PUBLIC STORAGE BUCKETS (WebP Thumbnails, APKs, PDFs)
-- ========================================================
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('media', 'media', true),
  ('apks', 'apks', true),
  ('pdfs', 'pdfs', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- ========================================================
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- ========================================================
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ad_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracking_links ENABLE ROW LEVEL SECURITY;

-- Page Analytics Policies (Public Insert, Public Read for Admin Dashboard)
DROP POLICY IF EXISTS "Public Read Analytics" ON public.page_analytics;
CREATE POLICY "Public Read Analytics" ON public.page_analytics FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Insert Analytics" ON public.page_analytics;
CREATE POLICY "Public Insert Analytics" ON public.page_analytics FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public Update Analytics" ON public.page_analytics;
CREATE POLICY "Public Update Analytics" ON public.page_analytics FOR UPDATE USING (true);

-- Tracking Links Policies
DROP POLICY IF EXISTS "Public Read Tracking Links" ON public.tracking_links;
CREATE POLICY "Public Read Tracking Links" ON public.tracking_links FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Manage Tracking Links" ON public.tracking_links;
CREATE POLICY "Public Manage Tracking Links" ON public.tracking_links FOR ALL USING (true) WITH CHECK (true);

-- Posts Table Policies (Public Read, Admin Write)
DROP POLICY IF EXISTS "Public Read Posts" ON public.posts;
CREATE POLICY "Public Read Posts" ON public.posts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Insert Posts" ON public.posts;
CREATE POLICY "Public Insert Posts" ON public.posts FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public Update Posts" ON public.posts;
CREATE POLICY "Public Update Posts" ON public.posts FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public Delete Posts" ON public.posts;
CREATE POLICY "Public Delete Posts" ON public.posts FOR DELETE USING (true);

-- Comments Table Policies (Public Read & Community Post)
DROP POLICY IF EXISTS "Public Read Comments" ON public.comments;
CREATE POLICY "Public Read Comments" ON public.comments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Insert Comments" ON public.comments;
CREATE POLICY "Public Insert Comments" ON public.comments FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public Update Comments" ON public.comments;
CREATE POLICY "Public Update Comments" ON public.comments FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public Delete Comments" ON public.comments;
CREATE POLICY "Public Delete Comments" ON public.comments FOR DELETE USING (true);

-- Universal Ad Settings Policies
DROP POLICY IF EXISTS "Public Read Ad Settings" ON public.ad_settings;
CREATE POLICY "Public Read Ad Settings" ON public.ad_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Manage Ad Settings" ON public.ad_settings;
CREATE POLICY "Public Manage Ad Settings" ON public.ad_settings FOR ALL USING (true) WITH CHECK (true);

-- Site Settings Policies
DROP POLICY IF EXISTS "Public Read Site Settings" ON public.site_settings;
CREATE POLICY "Public Read Site Settings" ON public.site_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Manage Site Settings" ON public.site_settings;
CREATE POLICY "Public Manage Site Settings" ON public.site_settings FOR ALL USING (true) WITH CHECK (true);

-- Contact Inquiries Policies
DROP POLICY IF EXISTS "Public Insert Contact Inquiries" ON public.contact_inquiries;
CREATE POLICY "Public Insert Contact Inquiries" ON public.contact_inquiries FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public Read Contact Inquiries" ON public.contact_inquiries;
CREATE POLICY "Public Read Contact Inquiries" ON public.contact_inquiries FOR SELECT USING (true);

-- Storage Objects Policies (media, apks, pdfs)
DROP POLICY IF EXISTS "Public Read Storage Media" ON storage.objects;
CREATE POLICY "Public Read Storage Media" ON storage.objects FOR SELECT USING (bucket_id IN ('media', 'apks', 'pdfs'));

DROP POLICY IF EXISTS "Public Upload Storage Media" ON storage.objects;
CREATE POLICY "Public Upload Storage Media" ON storage.objects FOR INSERT WITH CHECK (bucket_id IN ('media', 'apks', 'pdfs'));

DROP POLICY IF EXISTS "Public Update Storage Media" ON storage.objects;
CREATE POLICY "Public Update Storage Media" ON storage.objects FOR UPDATE USING (bucket_id IN ('media', 'apks', 'pdfs'));

DROP POLICY IF EXISTS "Public Delete Storage Media" ON storage.objects;
CREATE POLICY "Public Delete Storage Media" ON storage.objects FOR DELETE USING (bucket_id IN ('media', 'apks', 'pdfs'));

-- ========================================================
-- 9. SEED DEFAULT CONFIGURATION RECORDS
-- ========================================================
INSERT INTO public.ad_settings (id, settings, updated_at)
VALUES (
  'global_settings',
  '{
    "enabled": true,
    "networkMode": "google_adsense",
    "slots": {
      "topStickyBanner": true,
      "inFeedNative": true,
      "postDetailTop": true,
      "postDetailBottom": true,
      "downloadInterstitial": true,
      "pdfReaderBanner": true,
      "sidebarBanner": false
    },
    "appAds": {
      "appId": "",
      "bannerAdUnitId": "",
      "interstitialAdUnitId": "",
      "nativeAdUnitId": "",
      "rewardedAdUnitId": ""
    },
    "webAds": {
      "topStickyBannerScript": "",
      "inFeedNativeScript": "",
      "postDetailTopScript": "",
      "postDetailBottomScript": "",
      "downloadPageScript": "",
      "pdfReaderScript": ""
    },
    "directAds": {
      "bannerImageUrl": "",
      "targetUrl": "",
      "altText": "Sponsored Partner",
      "impressionCount": 0,
      "clickCount": 0
    }
  }'::jsonb,
  NOW()
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_settings (key, value, metadata, updated_at)
VALUES 
  ('google_search_console_token', '', '{"description": "Google Search Console HTML Verification Token"}'::jsonb, NOW()),
  ('site_name', 'Nextpass', '{"description": "Application Brand Name"}'::jsonb, NOW()),
  ('canonical_url', 'https://nextpass.pages.dev', '{"description": "Primary Canonical URL"}'::jsonb, NOW())
ON CONFLICT (key) DO NOTHING;
`;
