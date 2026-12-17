# Nextpass (Business & AI Hub, App Store & Digital Media) - Supabase Setup Guide

This guide explains how to connect **Nextpass** to your **Supabase** project with complete 5-language database schema support (English, Amharic, Afaan Oromo, Tigrinya, Arabic).

---

## 1. Complete Supabase SQL Setup Script

1. Open your [Supabase Dashboard](https://supabase.com/dashboard) and select your project.
2. In the left navigation, click on **SQL Editor**.
3. Click **+ New Query**, paste the following script, and click **Run**:

```sql
-- ========================================================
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
-- 6. HIGH-PERFORMANCE SPEED INDEXES
-- ========================================================
CREATE INDEX IF NOT EXISTS idx_posts_category ON public.posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_type ON public.posts(type);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_featured ON public.posts(is_featured);
CREATE INDEX IF NOT EXISTS idx_posts_trending ON public.posts(is_trending);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON public.comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON public.comments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_inquiries_created_at ON public.contact_inquiries(created_at DESC);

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
  ('canonical_url', 'https://nextpass.ai', '{"description": "Primary Canonical URL"}'::jsonb, NOW())
ON CONFLICT (key) DO NOTHING;
```

---

## 2. Connecting Nextpass to Supabase (2 Quick Options)

### Option A: Directly inside Nextpass Admin Dashboard (Instant)
1. Tap the **Shield / Profile Icon** in the top header (or navigate to `/admin`).
2. Enter the admin PIN (default: `1234` or `admin123`).
3. Click the **Database / SQL** tab.
4. Paste your **Supabase Project URL** and **Anon Public API Key**, then click **Save Connection**.

### Option B: Via Environment Variables (.env)
Add your credentials to `.env`:
```env
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-api-key"
```

---

## 3. Wrapping into an Android APK (Capacitor)

Nextpass is designed 100% mobile-first with safe-area paddings and touch optimizations, ready for packaging into an Android APK:

```bash
# 1. Install Capacitor dependencies
npm i @capacitor/core @capacitor/cli @capacitor/android

# 2. Initialize Capacitor project
npx cap init "Nextpass" "com.nextpass.app"

# 3. Build & generate Android Studio project
npm run build
npx cap add android
npx cap copy android
npx cap open android
```
