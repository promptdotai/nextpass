# Nextpass (Futuristic Tech Blog, App Store & Media Hub) - Supabase Setup Guide

This guide explains how to connect **Nextpass** to your **Supabase** project with complete 5-language database schema support (Amharic, English, Afaan Oromo, Tigrinya, Arabic).

---

## 1. Setup Supabase Database Schema (SQL Script)

1. Open your [Supabase Dashboard](https://supabase.com/dashboard) and select your project.
2. In the left navigation, click on **SQL Editor**.
3. Click **+ New Query**, paste the following script, and click **Run**:

```sql
-- ========================================================
-- Nextpass (Futuristic Tech Blog, App Store & Media Hub)
-- Multi-Language Database Schema (Amharic, English, Oromo, Tigrinya, Arabic)
-- ========================================================

-- 1. Create Posts Table (Apps, Articles, Videos, and PDFs)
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

  -- 5-Language Multilingual Content Support
  title_am TEXT,
  title_en TEXT,
  title_om TEXT,
  title_ti TEXT,
  title_ar TEXT,

  excerpt_am TEXT,
  excerpt_en TEXT,
  excerpt_om TEXT,
  excerpt_ti TEXT,
  excerpt_ar TEXT,

  content_am TEXT,
  content_en TEXT,
  content_om TEXT,
  content_ti TEXT,
  content_ar TEXT,

  -- App-specific fields
  apk_url TEXT,
  apk_size TEXT,
  apk_version TEXT,
  downloads_count BIGINT DEFAULT 0,
  rating NUMERIC(2,1) DEFAULT 4.9,
  developer TEXT,

  -- Video-specific fields
  video_url TEXT,
  duration TEXT,
  views_count BIGINT DEFAULT 0,

  -- PDF-specific fields
  pdf_url TEXT,
  pdf_pages INT,
  author TEXT,
  reads_count BIGINT DEFAULT 0,

  is_featured BOOLEAN DEFAULT false,
  is_trending BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- 3. Create Public Policies (Read, Insert, Update, Delete)
DROP POLICY IF EXISTS "Public Read Posts" ON public.posts;
CREATE POLICY "Public Read Posts" ON public.posts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Insert Posts" ON public.posts;
CREATE POLICY "Public Insert Posts" ON public.posts FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public Update Posts" ON public.posts;
CREATE POLICY "Public Update Posts" ON public.posts FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public Delete Posts" ON public.posts;
CREATE POLICY "Public Delete Posts" ON public.posts FOR DELETE USING (true);

-- 4. Storage Buckets for APK, PDF, and Media uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('apks', 'apks', true), ('pdfs', 'pdfs', true), ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;
```

---

## 2. Connecting Nextpass to Supabase (2 Quick Options)

### Option A: Directly inside Nextpass Admin Dashboard (Instant)
1. Tap the **Profile Icon** in the top right header **5 times** (or navigate to `/admin`).
2. Enter the admin password (default: `1234` or `admin123`).
3. Click the **Supabase SQL & Setup** tab.
4. Paste your **Project URL** and **Anon API Key**, then click **Save & Connect**.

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

In Android Studio, you can generate your signed release APK (`Build > Generate Signed Bundle / APK`). You can also add `@capacitor-community/admob` for native banner and interstitial ads.
