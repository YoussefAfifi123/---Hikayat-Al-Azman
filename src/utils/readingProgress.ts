export interface ReadingProgressEntry {
  storyId: string;
  pageIndex: number;
  totalPages: number;
  audioTime: number;
  updatedAt: string;
}

const PROGRESS_STORAGE_KEY = 'hikayat_reading_progress_v1';

function readProgressMap(): Record<string, ReadingProgressEntry> {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeProgressMap(map: Record<string, ReadingProgressEntry>): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveReadingProgress(entry: Omit<ReadingProgressEntry, 'updatedAt'>): void {
  const map = readProgressMap();
  map[entry.storyId] = {
    ...entry,
    updatedAt: new Date().toISOString(),
  };
  writeProgressMap(map);
}

export function getStoryReadingProgress(storyId: string): ReadingProgressEntry | null {
  const map = readProgressMap();
  return map[storyId] || null;
}

export function getAllReadingProgress(): Record<string, ReadingProgressEntry> {
  return readProgressMap();
}

export function getLatestReadingProgress(validStoryIds?: Set<string>): ReadingProgressEntry | null {
  const map = readProgressMap();
  const entries = Object.values(map).filter((entry) => {
    if (validStoryIds && !validStoryIds.has(entry.storyId)) return false;
    return entry.pageIndex > 0 || entry.audioTime > 3;
  });

  if (entries.length === 0) return null;

  entries.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return entries[0];
}

export function clearStoryReadingProgress(storyId: string): void {
  const map = readProgressMap();
  if (map[storyId]) {
    delete map[storyId];
    writeProgressMap(map);
  }
}
