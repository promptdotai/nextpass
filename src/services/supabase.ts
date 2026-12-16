import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PostItem, CommentItem, SupabaseConfig, UniversalAdSettings, DEFAULT_AD_SETTINGS } from '../types';
import { INITIAL_POSTS } from '../data/initialData';

const STORAGE_KEYS = {
  POSTS: 'nextpass_posts_feed_v5',
  SUPABASE_CONFIG: 'nextpass_supabase_config_v1',
  AD_SETTINGS: 'nextpass_universal_ad_settings_v2',
};

// Retrieve saved config or default env vars
export const getSupabaseConfig = (): SupabaseConfig => {
  const saved = localStorage.getItem(STORAGE_KEYS.SUPABASE_CONFIG);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.url === 'string') {
        return parsed;
      }
    } catch {
      // fallback
    }
  }

  let envUrl = '';
  let envKey = '';
  try {
    envUrl = (import.meta.env?.VITE_SUPABASE_URL as string) || '';
    envKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY as string) || '';
  } catch {
    // Fallback if import.meta.env is not available
  }

  const isValidUrl = Boolean(envUrl && (envUrl.startsWith('http://') || envUrl.startsWith('https://')));

  return {
    url: envUrl,
    anonKey: envKey,
    isConnected: Boolean(isValidUrl && envKey),
  };
};

export const saveSupabaseConfig = (url: string, anonKey: string): void => {
  const cleanUrl = url.trim();
  const cleanKey = anonKey.trim();
  const isValidUrl = Boolean(cleanUrl && (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')));

  const config: SupabaseConfig = {
    url: cleanUrl,
    anonKey: cleanKey,
    isConnected: Boolean(isValidUrl && cleanKey),
  };
  localStorage.setItem(STORAGE_KEYS.SUPABASE_CONFIG, JSON.stringify(config));
  initSupabaseClient();
};

let supabaseClient: SupabaseClient | null = null;

export const initSupabaseClient = (): SupabaseClient | null => {
  const config = getSupabaseConfig();
  if (config.url && config.anonKey && (config.url.startsWith('http://') || config.url.startsWith('https://'))) {
    try {
      supabaseClient = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
      return supabaseClient;
    } catch (err) {
      console.warn('Failed to initialize Supabase client, falling back to local store:', err);
      supabaseClient = null;
    }
  } else {
    supabaseClient = null;
  }
  return supabaseClient;
};

// Initialize once
initSupabaseClient();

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
  const client = initSupabaseClient();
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
  const client = initSupabaseClient();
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
  const client = initSupabaseClient();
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

  const client = initSupabaseClient();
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

  const client = initSupabaseClient();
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
  const client = initSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('ad_settings')
        .select('*')
        .eq('id', 'global_settings')
        .single();

      if (!error && data && data.settings) {
        return {
          ...DEFAULT_AD_SETTINGS,
          ...(data.settings as UniversalAdSettings),
          updatedAt: data.updated_at || new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn('Supabase fetchAdSettings failed, checking local storage:', err);
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AD_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_AD_SETTINGS,
        ...parsed,
      };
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
  const client = initSupabaseClient();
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

/* ------------------- SUPABASE SQL SETUP SCRIPT ------------------- */

export const SUPABASE_SQL_SETUP = `-- ========================================================
-- Nextpass (Business & AI Hub, App Store & Digital Media)
-- Multi-Language Database Schema (English, Amharic, Oromo, Tigrinya, Arabic)
-- Run this in your Supabase Dashboard: SQL Editor -> New Query -> Run
-- ========================================================

-- 1. Create Posts Table for Business & AI Hub
CREATE TABLE IF NOT EXISTS public.posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  category TEXT NOT NULL, -- 'ai_tools', 'business_finance', 'productivity', 'startup_guides', 'ai_prompts', 'tech_news', 'pdf_books', 'video_tutorials'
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

  -- App-specific fields (Google Play & APK Downloads)
  apk_url TEXT,
  apk_size TEXT,
  apk_version TEXT,
  downloads_count BIGINT DEFAULT 0,
  rating NUMERIC(2,1) DEFAULT 4.9,
  developer TEXT,

  -- Video-specific fields (Tutorials & Masterclasses)
  video_url TEXT,
  duration TEXT,
  views_count BIGINT DEFAULT 0,

  -- PDF-specific fields (E-Books & Playbooks)
  pdf_url TEXT,
  pdf_pages INT,
  author TEXT,
  reads_count BIGINT DEFAULT 0,

  is_featured BOOLEAN DEFAULT false,
  is_trending BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Contact Inquiries & DMCA Compliance Table
CREATE TABLE IF NOT EXISTS public.contact_inquiries (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

-- 4. Create Public Policies (Allows instant reading & community submissions)
DROP POLICY IF EXISTS "Public Read Posts" ON public.posts;
CREATE POLICY "Public Read Posts" ON public.posts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Insert Posts" ON public.posts;
CREATE POLICY "Public Insert Posts" ON public.posts FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public Update Posts" ON public.posts;
CREATE POLICY "Public Update Posts" ON public.posts FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public Delete Posts" ON public.posts;
CREATE POLICY "Public Delete Posts" ON public.posts FOR DELETE USING (true);

DROP POLICY IF EXISTS "Public Insert Inquiries" ON public.contact_inquiries;
CREATE POLICY "Public Insert Inquiries" ON public.contact_inquiries FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public Read Inquiries" ON public.contact_inquiries;
CREATE POLICY "Public Read Inquiries" ON public.contact_inquiries FOR SELECT USING (true);

-- 5. Storage Buckets for APKs, PDFs, and Media uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('apks', 'apks', true), ('pdfs', 'pdfs', true), ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- 6. Universal Ad Settings Table (AdMob, AdSense, Third-Party Web, Direct Sponsors)
CREATE TABLE IF NOT EXISTS public.ad_settings (
  id TEXT PRIMARY KEY DEFAULT 'global_settings',
  settings JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.ad_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public Read Ad Settings" ON public.ad_settings;
CREATE POLICY "Public Read Ad Settings" ON public.ad_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Update Ad Settings" ON public.ad_settings;
CREATE POLICY "Public Update Ad Settings" ON public.ad_settings FOR ALL USING (true);
`;
