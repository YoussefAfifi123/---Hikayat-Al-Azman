import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Story, AgeRangeId, GenreId } from './types/story';
import { getCachedStoriesFromLocal, getStoriesFromDb } from './firebase/storyRepository';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { AgeRangeSelector } from './components/AgeRangeSelector';
import { FilterBar } from './components/FilterBar';
import { StoryCard } from './components/StoryCard';
import { StoryReaderModal } from './components/StoryReaderModal';
import { DeveloperStudioModal } from './components/DeveloperStudioModal';
import { AudioBedtimeSection } from './components/AudioBedtimeSection';
import { BookshelfDrawer } from './components/BookshelfDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  ReadingProgressEntry,
  clearStoryReadingProgress,
  getAllReadingProgress,
  getLatestReadingProgress,
  getStoryReadingProgress,
} from './utils/readingProgress';
import { getOfflineCachedStoryIds, preCacheLibraryCovers } from './utils/offlineMedia';
import { Feather, Compass } from 'lucide-react';

const THEME_STORAGE_KEY = 'hikayat_theme_mode';

function pickStoryOfTheDay(stories: Story[]): Story | null {
  if (stories.length === 0) return null;
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return stories[hash % stories.length];
}

export default function App() {
  const initialCachedStories = useMemo(() => getCachedStoriesFromLocal(), []);
  const [stories, setStories] = useState<Story[]>(initialCachedStories);
  const [isLoadingStories, setIsLoadingStories] = useState<boolean>(
    initialCachedStories.length === 0
  );

  // Warm Dark Mode (defaulted to warm dark for bedroom bedtime use)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved !== 'light';
    } catch {
      return true;
    }
  });

  // Filters
  const [selectedAgeRange, setSelectedAgeRange] = useState<AgeRangeId | 'all'>('all');
  const [selectedGenre, setSelectedGenre] = useState<GenreId | 'all'>('all');
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyWithAudio, setOnlyWithAudio] = useState<boolean>(false);
  const [maxReadingTime, setMaxReadingTime] = useState<number | 'all'>('all');
  const [activeNav, setActiveNav] = useState<'all' | 'ages' | 'values' | 'audio' | 'bookshelf'>('all');

  // Modals & Drawers
  const [activeReaderState, setActiveReaderState] = useState<{
    story: Story;
    initialPageIndex: number;
    initialAudioTime: number;
  } | null>(null);
  const [developerStudioOpen, setDeveloperStudioOpen] = useState<boolean>(false);
  const [bookshelfOpen, setBookshelfOpen] = useState<boolean>(false);
  const [savedStoryIds, setSavedStoryIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('hikayat_saved_stories');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Reading progress & offline cache markers
  const [progressVersion, setProgressVersion] = useState<number>(0);
  const [offlineStoryIds, setOfflineStoryIds] = useState<string[]>(() =>
    getOfflineCachedStoryIds()
  );

  const refreshLocalIndicators = useCallback(() => {
    setProgressVersion((v) => v + 1);
    setOfflineStoryIds(getOfflineCachedStoryIds());
  }, []);

  // Section references for smooth scrolling
  const agesSectionRef = useRef<HTMLDivElement>(null);
  const valuesSectionRef = useRef<HTMLDivElement>(null);
  const audioSectionRef = useRef<HTMLDivElement>(null);
  const librarySectionRef = useRef<HTMLDivElement>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDarkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDarkMode ? '#14110F' : '#FAF4E6');
    }
  }, [isDarkMode]);

  // Load stories from Firebase Firestore (with instant localStorage hydration + background sync)
  const loadStories = useCallback(async () => {
    if (stories.length === 0) {
      setIsLoadingStories(true);
    }
    try {
      const fetched = await getStoriesFromDb();
      setStories(fetched || []);
      if (fetched && fetched.length > 0) {
        preCacheLibraryCovers(fetched);
      }
    } catch (err) {
      console.warn('Firestore load notice:', err);
    } finally {
      setIsLoadingStories(false);
    }
  }, []);

  useEffect(() => {
    loadStories();
  }, [loadStories]);

  // Sync saved stories to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('hikayat_saved_stories', JSON.stringify(savedStoryIds));
    } catch {
      // ignore
    }
  }, [savedStoryIds]);

  const handleToggleSaveStory = (storyId: string) => {
    setSavedStoryIds((prev) =>
      prev.includes(storyId) ? prev.filter((id) => id !== storyId) : [...prev, storyId]
    );
  };

  // Open story with saved reading progress unless explicit page/time passed
  const handleOpenStory = useCallback(
    (story: Story, explicitPage?: number, explicitAudioTime?: number) => {
      const savedProgress = getStoryReadingProgress(story.id);
      setActiveReaderState({
        story,
        initialPageIndex:
          typeof explicitPage === 'number' ? explicitPage : savedProgress?.pageIndex || 0,
        initialAudioTime:
          typeof explicitAudioTime === 'number'
            ? explicitAudioTime
            : savedProgress?.audioTime || 0,
      });
    },
    []
  );

  // Nav click dispatcher
  const handleSelectNav = (section: 'all' | 'ages' | 'values' | 'audio' | 'bookshelf') => {
    setActiveNav(section);
    if (section === 'bookshelf') {
      setBookshelfOpen(true);
      return;
    }
    if (section === 'ages') {
      agesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'values') {
      valuesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'audio') {
      audioSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'all') {
      librarySectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Story of the Day
  const storyOfTheDay = useMemo(() => pickStoryOfTheDay(stories), [stories]);

  // Continue-where-you-left-off data
  const allProgressMap = useMemo<Record<string, ReadingProgressEntry>>(
    () => getAllReadingProgress(),
    [progressVersion]
  );

  const latestProgress = useMemo(() => {
    const validIds = new Set(stories.map((s) => s.id));
    return getLatestReadingProgress(validIds);
  }, [stories, progressVersion]);

  const continueStory = useMemo(() => {
    if (!latestProgress) return null;
    return stories.find((s) => s.id === latestProgress.storyId) || null;
  }, [stories, latestProgress]);

  const handleDismissContinue = () => {
    if (latestProgress) {
      clearStoryReadingProgress(latestProgress.storyId);
      refreshLocalIndicators();
    }
  };

  // Dynamically extract values from published stories
  const availableValues = useMemo(() => {
    const valSet = new Set<string>();
    stories.forEach((s) => {
      if (Array.isArray(s.values)) {
        s.values.forEach((v) => {
          if (v && v.trim()) valSet.add(v.trim());
        });
      }
    });
    return Array.from(valSet);
  }, [stories]);

  const handleToggleValue = (value: string) => {
    setSelectedValues((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const handleClearValues = () => {
    setSelectedValues([]);
  };

  // Filtered stories logic
  const filteredStories = useMemo(() => {
    return stories.filter((story) => {
      if (selectedAgeRange !== 'all' && story.ageRange !== selectedAgeRange) {
        return false;
      }
      if (selectedGenre !== 'all' && story.genre !== selectedGenre) {
        return false;
      }
      if (selectedValues.length > 0) {
        if (!story.values || !Array.isArray(story.values)) return false;
        const matchesAll = selectedValues.every((v) => story.values.includes(v));
        if (!matchesAll) return false;
      }
      if (onlyWithAudio && !story.hasAudio) {
        return false;
      }
      if (maxReadingTime !== 'all' && story.readingTimeMinutes > maxReadingTime) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inTitle = story.title?.toLowerCase().includes(q);
        const inSummary = story.summary?.toLowerCase().includes(q);
        const inValues = story.values?.some((v) => v.toLowerCase().includes(q));
        const inAuthor = story.author?.toLowerCase().includes(q);
        if (!inTitle && !inSummary && !inValues && !inAuthor) {
          return false;
        }
      }
      return true;
    });
  }, [stories, selectedAgeRange, selectedGenre, selectedValues, onlyWithAudio, maxReadingTime, searchQuery]);

  // Story count by age range
  const storyCountsByAge = useMemo(() => {
    const counts: Record<string, number> = { '1-3': 0, '4-6': 0, '7-9': 0, '10-12': 0 };
    stories.forEach((s) => {
      if (counts[s.ageRange] !== undefined) {
        counts[s.ageRange]++;
      }
    });
    return counts;
  }, [stories]);

  // Bedtime specific stories
  const bedtimeStories = useMemo(() => {
    return stories.filter((s) => s.genre === 'bedtime' || s.ageRange === '1-3');
  }, [stories]);

  // Saved stories array
  const savedStoriesList = useMemo(() => {
    return stories.filter((s) => savedStoryIds.includes(s.id));
  }, [stories, savedStoryIds]);

  return (
    <div
      className="min-h-screen bg-[#FDFBF7] dark:bg-[#14110F] text-stone-900 dark:text-[#F5EFE6] flex flex-col selection:bg-amber-200 selection:text-amber-950 transition-colors"
      dir="rtl"
    >
      {/* Offline Banner when Wi-Fi drops */}
      <OfflineIndicator />

      {/* Top Bar Contract (3 zones, clean single-line) */}
      <Navbar
        onSelectNav={handleSelectNav}
        activeNav={activeNav}
        onOpenDeveloperStudio={() => setDeveloperStudioOpen(true)}
        savedCount={savedStoryIds.length}
      />

      {/* Hero Banner with Story of the Day, Continue-where-you-left-off, Theme & PWA */}
      <HeroBanner
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onQuickAgeSelect={(ageId) => {
          setSelectedAgeRange(ageId);
          librarySectionRef.current?.scrollIntoView({ behavior: 'smooth' });
        }}
        onExploreValues={() => {
          valuesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
        }}
        storyOfTheDay={storyOfTheDay}
        isStoryOfTheDayOffline={
          storyOfTheDay ? offlineStoryIds.includes(storyOfTheDay.id) : false
        }
        continueStory={continueStory}
        continueProgress={latestProgress}
        onOpenStory={handleOpenStory}
        onDismissContinue={handleDismissContinue}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode((d) => !d)}
        onOpenBookshelf={() => setBookshelfOpen(true)}
        savedCount={savedStoryIds.length}
      />

      {/* Main Content Workspace */}
      <main className="max-w-6xl mx-auto w-full px-4 md:px-8 py-10 space-y-12">
        
        {/* Section 1: Choose by Age Stage & Nested Genres */}
        <div ref={agesSectionRef}>
          <AgeRangeSelector
            selectedAgeRange={selectedAgeRange}
            onSelectAgeRange={setSelectedAgeRange}
            selectedGenre={selectedGenre}
            onSelectGenre={setSelectedGenre}
            storyCountsByAge={storyCountsByAge}
          />
        </div>

        {/* Section 2: Values Attributed Filter Deck (Multi-Tag Array Search) */}
        <div ref={valuesSectionRef}>
          <FilterBar
            availableValues={availableValues}
            selectedValues={selectedValues}
            onToggleValue={handleToggleValue}
            onClearValues={handleClearValues}
            selectedGenre={selectedGenre}
            onSelectGenre={setSelectedGenre}
            onlyWithAudio={onlyWithAudio}
            onToggleOnlyWithAudio={() => setOnlyWithAudio(!onlyWithAudio)}
            maxReadingTime={maxReadingTime}
            onSelectMaxReadingTime={setMaxReadingTime}
            totalFilteredStories={filteredStories.length}
          />
        </div>

        {/* Section 3: Story Library Grid */}
        <section ref={librarySectionRef} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-naskh-story text-2xl font-bold text-stone-900 dark:text-[#F5EFE6]">
                مكتبة حكايات الأزمان
              </h2>
              <div className="text-xs text-stone-500 dark:text-[#A99882] flex items-center gap-2 mt-1 flex-wrap">
                <span>تأليف ونشر حصري بواسطة المطور</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{filteredStories.length} قصة متوفرة</span>
                {selectedAgeRange !== 'all' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-amber-900 dark:text-amber-300">
                      محددة للمرحلة {selectedAgeRange}
                    </span>
                  </>
                )}
                {selectedValues.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-amber-900 dark:text-amber-300">
                      القيم: {selectedValues.join(' + ')}
                    </span>
                  </>
                )}
              </div>
            </div>

            {(selectedAgeRange !== 'all' ||
              selectedGenre !== 'all' ||
              selectedValues.length > 0 ||
              searchQuery) && (
              <button
                onClick={() => {
                  setSelectedAgeRange('all');
                  setSelectedGenre('all');
                  setSelectedValues([]);
                  setSearchQuery('');
                  setOnlyWithAudio(false);
                  setMaxReadingTime('all');
                }}
                className="text-xs font-bold text-amber-900 dark:text-amber-300 hover:text-amber-950 dark:hover:text-amber-200 underline self-start sm:self-auto"
              >
                إلغاء جميع خيارات التصفية
              </button>
            )}
          </div>

          {/* Cards Grid or Empty Library State */}
          {isLoadingStories ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-amber-800 dark:border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-stone-500 dark:text-[#A99882]">
                جارٍ قراءة القصص من Cloud Firestore...
              </p>
            </div>
          ) : stories.length === 0 ? (
            /* First-time empty library state */
            <div className="bg-white dark:bg-[#1E1814] rounded-3xl border border-[#E8DEC8] dark:border-[#352B22] p-10 md:p-14 text-center space-y-5 shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/40 border border-amber-200 dark:border-amber-700/50 flex items-center justify-center text-amber-900 dark:text-amber-300 mx-auto shadow-2xs">
                <Feather className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="font-naskh-story text-2xl font-bold text-stone-900 dark:text-[#F5EFE6]">
                  مرحباً بك في منصة حكايات الأزمان
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-[#C8B8A2] leading-relaxed">
                  هذه المكتبة مخصصة لقصصك وتسجيلاتك الصوتية الحصرية كمؤلّف ومطور. لا توجد قصص منشورة بعد، ويمكنك الآن كتابة ونشر أول قصة، ونسب قيمها التربوية، وإرفاق تسجيلك الصوتي المروي لها.
                </p>
              </div>
              <div>
                <button
                  onClick={() => setDeveloperStudioOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-white bg-amber-900 hover:bg-amber-950 dark:bg-amber-700 dark:hover:bg-amber-600 rounded-xl transition-all shadow-xs"
                >
                  <Feather className="w-4 h-4" />
                  <span>افتح استوديو المؤلّف لنشر أول قصة</span>
                </button>
              </div>
            </div>
          ) : filteredStories.length === 0 ? (
            <div className="bg-white dark:bg-[#1E1814] rounded-2xl border border-stone-200/90 dark:border-[#352B22] p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-900 dark:text-amber-300 mx-auto">
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-naskh-story text-xl font-bold text-stone-900 dark:text-[#F5EFE6]">
                  لا توجد قصص تطابق هذه الخيارات المحددة
                </h3>
                <p className="text-xs text-stone-600 dark:text-[#C8B8A2] max-w-sm mx-auto leading-relaxed">
                  جرّب إزالة إحدى القيم الأخلاقية أو اختيار "كافة المراحل" لعرض المزيد من القصص.
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedValues([]);
                  setSelectedAgeRange('all');
                  setSelectedGenre('all');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 text-xs font-bold text-amber-950 dark:text-amber-200 bg-amber-100 dark:bg-amber-900/40 hover:bg-amber-200 dark:hover:bg-amber-900/60 rounded-lg transition-colors border border-amber-300 dark:border-amber-700/60"
              >
                إلغاء التصفية وعرض كافة القصص
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStories.map((story) => (
                <StoryCard
                  key={story.id}
                  story={story}
                  onOpenStory={(s) => handleOpenStory(s)}
                  onQuickListen={(s) => handleOpenStory(s)}
                  isSaved={savedStoryIds.includes(story.id)}
                  onToggleSave={handleToggleSaveStory}
                  readingProgress={allProgressMap[story.id] || null}
                  isCachedOffline={offlineStoryIds.includes(story.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Section 4: Audio & Bedtime Atmosphere Deck */}
        <div ref={audioSectionRef}>
          <AudioBedtimeSection
            bedtimeStories={bedtimeStories}
            onOpenStory={(s) => handleOpenStory(s)}
            onOpenAuthorStudio={() => setDeveloperStudioOpen(true)}
          />
        </div>

      </main>

      {/* Story Reader Modal */}
      {activeReaderState && (
        <StoryReaderModal
          story={activeReaderState.story}
          initialPageIndex={activeReaderState.initialPageIndex}
          initialAudioTime={activeReaderState.initialAudioTime}
          isDarkMode={isDarkMode}
          onClose={() => {
            setActiveReaderState(null);
            refreshLocalIndicators();
          }}
          isSaved={savedStoryIds.includes(activeReaderState.story.id)}
          onToggleSave={handleToggleSaveStory}
          onProgressChange={refreshLocalIndicators}
        />
      )}

      {/* Developer Studio Modal */}
      {developerStudioOpen && (
        <DeveloperStudioModal
          stories={stories}
          onClose={() => setDeveloperStudioOpen(false)}
          onRefreshStories={loadStories}
        />
      )}

      {/* Bookshelf Drawer */}
      <BookshelfDrawer
        isOpen={bookshelfOpen}
        onClose={() => setBookshelfOpen(false)}
        savedStories={savedStoriesList}
        onOpenStory={(s) => handleOpenStory(s)}
        onRemoveSaved={handleToggleSaveStory}
      />

      {/* Clean Unboxed Arabic Footer */}
      <footer className="mt-auto border-t border-[#E8DEC8] dark:border-[#352B22] bg-[#FAF4E6]/60 dark:bg-[#191512] px-4 md:px-8 py-8 text-xs text-stone-500 dark:text-[#A99882] transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-right">
          
          <div className="space-y-1">
            <div className="font-naskh-story text-base font-bold text-stone-900 dark:text-[#F5EFE6]">
              حكايات الأزمان · مكتبة القصص العائلية الهادفة
            </div>
            <p className="text-[11px] text-stone-500 dark:text-[#A99882]">
              رسالتنا غرس القيم النبيلة، وتنمية الخيال، وتقريب القلوب بين الآباء والأبناء في لحظات ما قبل النوم.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px]">
            <span>مكتبة مجانية لكل أسرة</span>
            <span aria-hidden="true">·</span>
            <span>محتوى عربي أصيل وموجّه للطفل</span>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => setDeveloperStudioOpen(true)}
              className="text-amber-900 dark:text-amber-300 hover:text-amber-950 dark:hover:text-amber-200 font-bold underline"
            >
              بوابة المؤلّف
            </button>
          </div>

        </div>
      </footer>

    </div>
  );
}
