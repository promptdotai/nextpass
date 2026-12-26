import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseConfig } from '../types';

export const SUPABASE_CONFIG_STORAGE_KEY = 'nextpass_supabase_config_v1';

interface CachedSupabaseSingleton {
  client: SupabaseClient | null;
  url: string;
  anonKey: string;
}

declare global {
  var __nextpassSupabaseSingleton: CachedSupabaseSingleton | undefined;
}

/**
 * Retrieve saved Supabase config from localStorage or Vite environment variables.
 */
export const getSupabaseConfig = (): SupabaseConfig => {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(SUPABASE_CONFIG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.url === 'string') {
          const cleanUrl = parsed.url.trim();
          const cleanKey = typeof parsed.anonKey === 'string' ? parsed.anonKey.trim() : '';
          const isValidUrl = Boolean(
            cleanUrl && (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://'))
          );
          if (isValidUrl && cleanKey) {
            return {
              url: cleanUrl,
              anonKey: cleanKey,
              isConnected: true,
            };
          }
        }
      }
    } catch {
      // Fall through to env vars
    }
  }

  let envUrl = '';
  let envKey = '';
  try {
    envUrl = ((import.meta.env?.VITE_SUPABASE_URL as string) || '').trim();
    envKey = ((import.meta.env?.VITE_SUPABASE_ANON_KEY as string) || '').trim();
  } catch {
    // Fallback if import.meta.env is unavailable
  }

  const isValidUrl = Boolean(envUrl && (envUrl.startsWith('http://') || envUrl.startsWith('https://')));

  return {
    url: envUrl,
    anonKey: envKey,
    isConnected: Boolean(isValidUrl && envKey),
  };
};

function disposeClient(client: SupabaseClient | null) {
  if (!client) return;
  try {
    if (typeof client.auth?.stopAutoRefresh === 'function') {
      client.auth.stopAutoRefresh();
    }
    if (typeof client.removeAllChannels === 'function') {
      void client.removeAllChannels();
    }
  } catch {
    // Quiet cleanup
  }
}

/**
 * Returns the single shared SupabaseClient singleton instance for the browser context.
 * Prevents "Multiple GoTrueClient instances detected in the same browser context" warnings.
 */
export const getSupabaseClient = (forceRebuild = false): SupabaseClient | null => {
  const config = getSupabaseConfig();
  const isValid = Boolean(
    config.url &&
      config.anonKey &&
      (config.url.startsWith('http://') || config.url.startsWith('https://'))
  );

  const cached = globalThis.__nextpassSupabaseSingleton;

  if (!isValid) {
    if (cached?.client) {
      disposeClient(cached.client);
    }
    globalThis.__nextpassSupabaseSingleton = { client: null, url: '', anonKey: '' };
    return null;
  }

  // Return existing singleton if credentials match and rebuild is not forced
  if (
    !forceRebuild &&
    cached?.client &&
    cached.url === config.url &&
    cached.anonKey === config.anonKey
  ) {
    return cached.client;
  }

  // Cleanly dispose previous client before creating a replacement for new credentials
  if (cached?.client) {
    disposeClient(cached.client);
  }

  try {
    const client = createClient(config.url, config.anonKey, {
      auth: {
        storageKey: 'nextpass-sb-auth',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });

    globalThis.__nextpassSupabaseSingleton = {
      client,
      url: config.url,
      anonKey: config.anonKey,
    };

    return client;
  } catch (err) {
    console.warn('Failed to initialize Supabase client, falling back to local store:', err);
    globalThis.__nextpassSupabaseSingleton = { client: null, url: '', anonKey: '' };
    return null;
  }
};

/**
 * Saves custom Supabase credentials from the Admin panel and cleanly updates
 * the singleton client only if credentials actually changed.
 */
export const saveSupabaseConfig = (url: string, anonKey: string): SupabaseClient | null => {
  const cleanUrl = url.trim();
  const cleanKey = anonKey.trim();
  const isValidUrl = Boolean(cleanUrl && (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')));

  const config: SupabaseConfig = {
    url: cleanUrl,
    anonKey: cleanKey,
    isConnected: Boolean(isValidUrl && cleanKey),
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(SUPABASE_CONFIG_STORAGE_KEY, JSON.stringify(config));
  }

  const cached = globalThis.__nextpassSupabaseSingleton;
  const credentialsChanged =
    !cached || cached.url !== cleanUrl || cached.anonKey !== cleanKey;

  return getSupabaseClient(credentialsChanged);
};

/**
 * Shared singleton instance initialized once at module load.
 */
export const supabase: SupabaseClient | null = getSupabaseClient();
