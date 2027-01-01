import { getSupabaseClient } from '../lib/supabase';
import { generateUUID } from './analyticsService';

export interface TrackingLink {
  id: string;
  partner_name: string;
  ref_code: string;
  target_path: string;
  notes?: string;
  created_at: string;
  created_by?: string;
}

const LOCAL_STORAGE_KEY = 'nextpass_tracking_links_v1';
const BASE_URL = 'https://nextpass.pages.dev';

/**
 * Default starter tracking links for demonstration & quick-start
 */
const INITIAL_TRACKING_LINKS: TrackingLink[] = [
  {
    id: 'link-abebe-telegram',
    partner_name: 'Abebe Tech Telegram',
    ref_code: 'abebe',
    target_path: '/',
    notes: 'Primary Addis Tech community Telegram broadcast channel',
    created_at: '2026-12-15T10:00:00Z',
    created_by: 'Super Admin',
  },
  {
    id: 'link-dawit-youtube',
    partner_name: 'Dawit Fintech Reviews',
    ref_code: 'dawit',
    target_path: '/post/nextpass-post-telebirr-superapp',
    notes: 'YouTube description link on Telebirr v3.5.2 audit video',
    created_at: '2026-12-20T14:30:00Z',
    created_by: 'Finance Editor',
  },
  {
    id: 'link-addis-startup-hub',
    partner_name: 'Addis Startup Hub',
    ref_code: 'startup_hub',
    target_path: '/category',
    notes: 'Regional accelerator partner newsletter & WhatsApp groups',
    created_at: '2026-12-24T09:15:00Z',
    created_by: 'Partnerships',
  },
];

const getLocalTrackingLinks = (): TrackingLink[] => {
  if (typeof window === 'undefined') return INITIAL_TRACKING_LINKS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_TRACKING_LINKS));
      return INITIAL_TRACKING_LINKS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TRACKING_LINKS;
  } catch {
    return INITIAL_TRACKING_LINKS;
  }
};

const saveLocalTrackingLinks = (links: TrackingLink[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(links));
  } catch {
    // ignore
  }
};

/**
 * Build the full shareable URL with the ?ref= parameter
 */
export const buildTrackingUrl = (targetPath: string, refCode: string): string => {
  const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  const separator = cleanPath.includes('?') ? '&' : '?';
  return `${BASE_URL}${cleanPath}${separator}ref=${encodeURIComponent(refCode.trim())}`;
};

/**
 * Fetch all tracking links from Supabase (with localStorage fallback)
 */
export const fetchTrackingLinks = async (): Promise<TrackingLink[]> => {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('tracking_links')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        saveLocalTrackingLinks(data as TrackingLink[]);
        return data as TrackingLink[];
      }
    } catch (err) {
      console.warn('Supabase fetchTrackingLinks error, using local storage:', err);
    }
  }

  return getLocalTrackingLinks();
};

/**
 * Create a new tracking link
 */
export const createTrackingLink = async (
  linkData: Omit<TrackingLink, 'id' | 'created_at'>
): Promise<TrackingLink> => {
  const cleanRef = linkData.ref_code.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const now = new Date().toISOString();
  const newLink: TrackingLink = {
    id: generateUUID(),
    partner_name: linkData.partner_name.trim(),
    ref_code: cleanRef,
    target_path: linkData.target_path.trim() || '/',
    notes: linkData.notes?.trim() || '',
    created_at: now,
    created_by: linkData.created_by || 'Admin',
  };

  // Update local storage
  const current = getLocalTrackingLinks();
  const filtered = current.filter((l) => l.ref_code !== cleanRef);
  const updated = [newLink, ...filtered];
  saveLocalTrackingLinks(updated);

  // Sync to Supabase
  const client = getSupabaseClient();
  if (client) {
    try {
      await client.from('tracking_links').insert(newLink);
    } catch (err) {
      console.warn('Supabase createTrackingLink error:', err);
    }
  }

  return newLink;
};

/**
 * Delete a tracking link
 */
export const deleteTrackingLink = async (id: string): Promise<void> => {
  const current = getLocalTrackingLinks();
  const updated = current.filter((l) => l.id !== id);
  saveLocalTrackingLinks(updated);

  const client = getSupabaseClient();
  if (client) {
    try {
      await client.from('tracking_links').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteTrackingLink error:', err);
    }
  }
};
