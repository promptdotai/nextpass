/**
 * YouTube Utility for Nextpass
 * Safely extracts video IDs, generates privacy-enhanced embed URLs (youtube-nocookie.com),
 * and generates official watch/subscribe links.
 */

export function extractYouTubeId(url: string | undefined | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // Pattern matching for various YouTube formats:
  // - https://www.youtube.com/watch?v=VIDEO_ID
  // - https://m.youtube.com/watch?v=VIDEO_ID
  // - https://youtu.be/VIDEO_ID
  // - https://www.youtube.com/embed/VIDEO_ID
  // - https://www.youtube.com/shorts/VIDEO_ID
  // - https://www.youtube.com/live/VIDEO_ID
  const patterns = [
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?v=|watch\?.+&v=))([\w-]{11})/,
    /^([\w-]{11})$/, // Raw 11-char ID
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

export function isYouTubeUrl(url: string | undefined | null): boolean {
  return extractYouTubeId(url) !== null;
}

export function getYouTubeEmbedUrl(urlOrId: string | undefined | null): string | null {
  const videoId = extractYouTubeId(urlOrId);
  if (!videoId) return null;
  // Use privacy-enhanced domain (youtube-nocookie.com) compliant with GDPR & AdSense guidelines
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(
    typeof window !== 'undefined' ? window.location.origin : 'https://nextpass.pages.dev'
  )}`;
}

export function getYouTubeWatchUrl(urlOrId: string | undefined | null): string {
  const videoId = extractYouTubeId(urlOrId);
  if (!videoId) return urlOrId || 'https://www.youtube.com';
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function getYouTubeThumbnail(urlOrId: string | undefined | null, quality: 'hq' | 'maxres' = 'hq'): string | null {
  const videoId = extractYouTubeId(urlOrId);
  if (!videoId) return null;
  return quality === 'maxres'
    ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
    : `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}
