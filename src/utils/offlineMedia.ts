import { Story } from '../types/story';

const MEDIA_CACHE_NAME = 'hikayat-story-media-v1';
const OFFLINE_IDS_KEY = 'hikayat_offline_story_ids_v1';

function getOfflineIdsSet(): Set<string> {
  try {
    const raw = localStorage.getItem(OFFLINE_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function persistOfflineIdsSet(ids: Set<string>): void {
  try {
    localStorage.setItem(OFFLINE_IDS_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // ignore quota errors
  }
}

export function getOfflineCachedStoryIds(): string[] {
  return Array.from(getOfflineIdsSet());
}

export function isStoryCachedOffline(storyId: string): boolean {
  return getOfflineIdsSet().has(storyId);
}

async function cacheSingleUrl(cache: Cache, url: string): Promise<boolean> {
  if (!url || !url.trim()) return false;
  const cleanUrl = url.trim();
  try {
    const existing = await cache.match(cleanUrl);
    if (existing) return true;

    // Try CORS fetch first so audio range/seek and Blob playback work cleanly offline
    try {
      const response = await fetch(cleanUrl, { mode: 'cors', credentials: 'omit' });
      if (response.ok) {
        await cache.put(cleanUrl, response.clone());
        return true;
      }
    } catch {
      // Fall back to no-cors opaque fetch for hosts without CORS headers
    }

    const opaqueResponse = await fetch(cleanUrl, { mode: 'no-cors', credentials: 'omit' });
    if (opaqueResponse.type === 'opaque' || opaqueResponse.ok) {
      await cache.put(cleanUrl, opaqueResponse);
      return true;
    }
  } catch {
    // Network unreachable or blocked
  }
  return false;
}

export async function ensureStoryCachedOffline(story: Story): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    const ids = getOfflineIdsSet();
    ids.add(story.id);
    persistOfflineIdsSet(ids);
    return true;
  }

  try {
    const cache = await caches.open(MEDIA_CACHE_NAME);
    const urlsToCache: string[] = [];

    if (story.coverImage) urlsToCache.push(story.coverImage);
    if (story.audioUrl) urlsToCache.push(story.audioUrl);
    story.pages.forEach((p) => {
      if (p.illustration) urlsToCache.push(p.illustration);
    });

    await Promise.allSettled(urlsToCache.map((u) => cacheSingleUrl(cache, u)));

    const ids = getOfflineIdsSet();
    ids.add(story.id);
    persistOfflineIdsSet(ids);
    return true;
  } catch {
    return false;
  }
}

export async function preCacheLibraryCovers(stories: Story[]): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window) || !navigator.onLine) return;
  try {
    const cache = await caches.open(MEDIA_CACHE_NAME);
    const urls = stories
      .map((s) => s.coverImage)
      .filter((u): u is string => Boolean(u && u.trim()))
      .slice(0, 12);
    await Promise.allSettled(urls.map((u) => cacheSingleUrl(cache, u)));
  } catch {
    // ignore
  }
}

/**
 * Resolves an audio URL to a local Object URL if present as a readable cached Response,
 * ensuring playback keeps working smoothly when Wi-Fi drops mid-story.
 * Returns { src, revoke } — caller should revoke object URL when unmounting.
 */
export async function resolveOfflinePlayableAudio(
  audioUrl: string
): Promise<{ src: string; revoke: () => void; fromCache: boolean }> {
  const noop = () => {};
  if (!audioUrl || typeof window === 'undefined' || !('caches' in window)) {
    return { src: audioUrl, revoke: noop, fromCache: false };
  }

  try {
    const cache = await caches.open(MEDIA_CACHE_NAME);
    let match = await cache.match(audioUrl);

    if (!match && navigator.onLine) {
      await cacheSingleUrl(cache, audioUrl);
      match = await cache.match(audioUrl);
    }

    if (match && match.type !== 'opaque') {
      const blob = await match.blob();
      if (blob.size > 0) {
        const objectUrl = URL.createObjectURL(blob);
        return {
          src: objectUrl,
          revoke: () => URL.revokeObjectURL(objectUrl),
          fromCache: true,
        };
      }
    }
  } catch {
    // Fallback to direct URL (Workbox SW will also intercept if cached)
  }

  return { src: audioUrl, revoke: noop, fromCache: false };
}
