import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Story, AgeRangeId, GenreId } from './types/story';
import { ARABIC_AGE_RANGES, ARABIC_GENRES } from './data/storyTaxonomy';
import { getStoriesFromDb } from './firebase/storyRepository';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { AgeRangeSelector } from './components/AgeRangeSelector';
import { FilterBar } from './components/FilterBar';
import { StoryCard } from './components/StoryCard';
import { StoryReaderModal } from './components/StoryReaderModal';
import { DeveloperStudioModal } from './components/DeveloperStudioModal';
import { AudioBedtimeSection } from './components/AudioBedtimeSection';
import { BookshelfDrawer } from './components/BookshelfDrawer';
import { BookOpen, Sparkles, Feather, Compass } from 'lucide-react';

export default function App() {
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoadingStories, setIsLoadingStories] = useState<boolean>(true);

  // Filters
  const [selectedAgeRange, setSelectedAgeRange] = useState<AgeRangeId | 'all'>('all');
  const [selectedGenre, setSelectedGenre] = useState<GenreId | 'all'>('all');
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyWithAudio, setOnlyWithAudio] = useState<boolean>(false);
  const [maxReadingTime, setMaxReadingTime] = useState<number | 'all'>('all');
  const [activeNav, setActiveNav] = useState<'all' | 'ages' | 'values' | 'audio' | 'bookshelf'>('all');

  // Modals & Drawers
  const [activeReadingStory, setActiveReadingStory] = useState<Story | null>(null);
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

  // Section references for smooth scrolling
  const agesSectionRef = useRef<HTMLDivElement>(null);
  const valuesSectionRef = useRef<HTMLDivElement>(null);
  const audioSectionRef = useRef<HTMLDivElement>(null);
  const librarySectionRef = useRef<HTMLDivElement>(null);

  // Load stories from Firebase Firestore
  const loadStories = async () => {
    setIsLoadingStories(true);
    try {
      const fetched = await getStoriesFromDb();
      setStories(fetched || []);
    } catch (err) {
      console.warn('Firestore load notice:', err);
      setStories([]);
    } finally {
      setIsLoadingStories(false);
    }
  };

  useEffect(() => {
    loadStories();
  }, []);

  // Sync saved stories to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('hikayat_saved_stories', JSON.stringify(savedStoryIds));
    } catch {
      // ignore
    }
  }, [savedStoryIds]);

  const handleToggleSaveStory = (storyId: string) => {
    setSavedStoryIds(prev => 
      prev.includes(storyId) ? prev.filter(id => id !== storyId) : [...prev, storyId]
    );
  };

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

  // Dynamically extract values from stories currently published by the developer
  const availableValues = useMemo(() => {
    const valSet = new Set<string>();
    stories.forEach(s => {
      if (Array.isArray(s.values)) {
        s.values.forEach(v => {
          if (v && v.trim()) valSet.add(v.trim());
        });
      }
    });
    return Array.from(valSet);
  }, [stories]);

  // Value multi-toggle handler
  const handleToggleValue = (value: string) => {
    setSelectedValues(prev => 
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );
  };

  const handleClearValues = () => {
    setSelectedValues([]);
  };

  // Filtered stories logic (supports multi-tag array filtering)
  const filteredStories = useMemo(() => {
    return stories.filter(story => {
      // Age filter
      if (selectedAgeRange !== 'all' && story.ageRange !== selectedAgeRange) {
        return false;
      }

      // Genre filter
      if (selectedGenre !== 'all' && story.genre !== selectedGenre) {
        return false;
      }

      // Values multi-tag filter (matches ALL selected values)
      if (selectedValues.length > 0) {
        if (!story.values || !Array.isArray(story.values)) return false;
        const matchesAll = selectedValues.every(v => story.values.includes(v));
        if (!matchesAll) return false;
      }

      // Audio filter
      if (onlyWithAudio && !story.hasAudio) {
        return false;
      }

      // Max reading time
      if (maxReadingTime !== 'all' && story.readingTimeMinutes > maxReadingTime) {
        return false;
      }

      // Search query (title, summary, values, author)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inTitle = story.title?.toLowerCase().includes(q);
        const inSummary = story.summary?.toLowerCase().includes(q);
        const inValues = story.values?.some(v => v.toLowerCase().includes(q));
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
    stories.forEach(s => {
      if (counts[s.ageRange] !== undefined) {
        counts[s.ageRange]++;
      }
    });
    return counts;
  }, [stories]);

  // Bedtime specific stories
  const bedtimeStories = useMemo(() => {
    return stories.filter(s => s.genre === 'bedtime' || s.ageRange === '1-3');
  }, [stories]);

  // Saved stories array
  const savedStoriesList = useMemo(() => {
    return stories.filter(s => savedStoryIds.includes(s.id));
  }, [stories, savedStoryIds]);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-900 flex flex-col selection:bg-amber-200 selection:text-amber-950" dir="rtl">
      
      {/* Top Bar Contract (3 zones, clean single-line) */}
      <Navbar
        onSelectNav={handleSelectNav}
        activeNav={activeNav}
        onOpenDeveloperStudio={() => setDeveloperStudioOpen(true)}
        savedCount={savedStoryIds.length}
      />

      {/* Hero Banner with search & quick jump */}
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
        onOpenAuthorStudio={() => setDeveloperStudioOpen(true)}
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
              <h2 className="font-naskh-story text-2xl font-bold text-stone-900">
                مكتبة حكايات الأزمان
              </h2>
              <div className="text-xs text-stone-500 flex items-center gap-2 mt-1">
                <span>تأليف ونشر حصري بواسطة المطور</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{filteredStories.length} قصة متوفرة</span>
                {selectedAgeRange !== 'all' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-amber-900">
                      محددة للمرحلة {selectedAgeRange}
                    </span>
                  </>
                )}
                {selectedValues.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-amber-900">
                      القيم: {selectedValues.join(' + ')}
                    </span>
                  </>
                )}
              </div>
            </div>

            {(selectedAgeRange !== 'all' || selectedGenre !== 'all' || selectedValues.length > 0 || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedAgeRange('all');
                  setSelectedGenre('all');
                  setSelectedValues([]);
                  setSearchQuery('');
                  setOnlyWithAudio(false);
                  setMaxReadingTime('all');
                }}
                className="text-xs font-bold text-amber-900 hover:text-amber-950 underline self-start sm:self-auto"
              >
                إلغاء جميع خيارات التصفية
              </button>
            )}
          </div>

          {/* Cards Grid or Empty Library State */}
          {isLoadingStories ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-amber-800 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-stone-500">جارٍ قراءة القصص من Cloud Firestore...</p>
            </div>
          ) : stories.length === 0 ? (
            /* First-time empty library state */
            <div className="bg-white rounded-3xl border border-[#E8DEC8] p-10 md:p-14 text-center space-y-5 shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-900 mx-auto shadow-2xs">
                <Feather className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="font-naskh-story text-2xl font-bold text-stone-900">
                  مرحباً بك في منصة حكايات الأزمان
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  هذه المكتبة مخصصة لقصصك وتسجيلاتك الصوتية الحصرية كمؤلّف ومطور. لا توجد قصص منشورة بعد، ويمكنك الآن كتابة ونشر أول قصة، ونسب قيمها التربوية، وإرفاق تسجيلك الصوتي المروي لها.
                </p>
              </div>
              <div>
                <button
                  onClick={() => setDeveloperStudioOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-bold text-white bg-amber-900 hover:bg-amber-950 rounded-xl transition-all shadow-xs"
                >
                  <Feather className="w-4 h-4" />
                  <span>افتح استوديو المؤلّف لنشر أول قصة</span>
                </button>
              </div>
            </div>
          ) : filteredStories.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/90 p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-900 mx-auto">
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-naskh-story text-xl font-bold text-stone-900">
                  لا توجد قصص تطابق هذه الخيارات المحددة
                </h3>
                <p className="text-xs text-stone-600 max-w-sm mx-auto leading-relaxed">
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
                className="px-5 py-2.5 text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors border border-amber-300"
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
                  onOpenStory={setActiveReadingStory}
                  onQuickListen={setActiveReadingStory}
                  isSaved={savedStoryIds.includes(story.id)}
                  onToggleSave={handleToggleSaveStory}
                />
              ))}
            </div>
          )}
        </section>

        {/* Section 4: Audio & Bedtime Atmosphere Deck */}
        <div ref={audioSectionRef}>
          <AudioBedtimeSection
            bedtimeStories={bedtimeStories}
            onOpenStory={setActiveReadingStory}
            onOpenAuthorStudio={() => setDeveloperStudioOpen(true)}
          />
        </div>

      </main>

      {/* Story Reader Modal */}
      {activeReadingStory && (
        <StoryReaderModal
          story={activeReadingStory}
          onClose={() => setActiveReadingStory(null)}
          isSaved={savedStoryIds.includes(activeReadingStory.id)}
          onToggleSave={handleToggleSaveStory}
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
        onOpenStory={setActiveReadingStory}
        onRemoveSaved={handleToggleSaveStory}
      />

      {/* Clean Unboxed Arabic Footer */}
      <footer className="mt-auto border-t border-[#E8DEC8] bg-[#FAF4E6]/60 px-4 md:px-8 py-8 text-xs text-stone-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-right">
          
          <div className="space-y-1">
            <div className="font-naskh-story text-base font-bold text-stone-900">
              حكايات الأزمان · مكتبة القصص العائلية الهادفة
            </div>
            <p className="text-[11px] text-stone-500">
              منصة مخصصة للأطفال وأولياء الأمور لغرس القيم وبناء حب القراءة في أجواء السكينة العائلية.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px]">
            <span>سحابة Cloud Firestore المجانية (50k قراءة يومياً)</span>
            <span aria-hidden="true">·</span>
            <span>تخزين صوتي 5 جيجابايت</span>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => setDeveloperStudioOpen(true)}
              className="text-amber-900 hover:text-amber-950 font-bold underline"
            >
              بوابة المؤلّف
            </button>
          </div>

        </div>
      </footer>

    </div>
  );
}
