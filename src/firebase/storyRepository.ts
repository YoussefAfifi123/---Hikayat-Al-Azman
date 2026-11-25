import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './config';
import { Story } from '../types/story';

const STORIES_COLLECTION = 'stories';
const CACHED_STORIES_KEY = 'hikayat_cached_stories_v1';

export function getCachedStoriesFromLocal(): Story[] {
  try {
    const raw = localStorage.getItem(CACHED_STORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoriesToLocal(stories: Story[]): void {
  try {
    localStorage.setItem(CACHED_STORIES_KEY, JSON.stringify(stories));
  } catch {
    // ignore storage quota errors
  }
}

export async function getStoriesFromDb(): Promise<Story[]> {
  try {
    const storiesRef = collection(db, STORIES_COLLECTION);
    const q = query(storiesRef, where('isPublished', '==', true));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return getCachedStoriesFromLocal();
      }
      saveStoriesToLocal([]);
      return [];
    }

    const loadedStories: Story[] = [];
    snapshot.forEach(docSnap => {
      loadedStories.push({
        id: docSnap.id,
        ...(docSnap.data() as Omit<Story, 'id'>)
      });
    });

    saveStoriesToLocal(loadedStories);
    return loadedStories;
  } catch (error) {
    console.warn('Could not read from Firestore, falling back to local cache:', error);
    return getCachedStoriesFromLocal();
  }
}

export async function getStoryByIdFromDb(id: string): Promise<Story | null> {
  try {
    const docRef = doc(db, STORIES_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...(docSnap.data() as Omit<Story, 'id'>) };
    }
    return null;
  } catch (error) {
    console.warn(`Could not get story ${id} from Firestore:`, error);
    return null;
  }
}

export async function saveStoryToDb(story: Story): Promise<void> {
  const path = `${STORIES_COLLECTION}/${story.id}`;
  try {
    const docRef = doc(db, STORIES_COLLECTION, story.id);
    await setDoc(docRef, {
      title: story.title,
      summary: story.summary,
      ageRange: story.ageRange,
      genre: story.genre,
      values: story.values || [],
      readingTimeMinutes: story.readingTimeMinutes,
      coverImage: story.coverImage || '',
      audioUrl: story.audioUrl || '',
      hasAudio: Boolean(story.audioUrl && story.audioUrl.trim().length > 0),
      author: story.author || 'المطور',
      isPublished: story.isPublished ?? true,
      createdAt: story.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pages: story.pages || [],
      discussionQuestions: story.discussionQuestions || [],
      readingLevel: story.readingLevel || '',
      publisherNote: story.publisherNote || ''
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteStoryFromDb(id: string): Promise<void> {
  const path = `${STORIES_COLLECTION}/${id}`;
  try {
    const docRef = doc(db, STORIES_COLLECTION, id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
