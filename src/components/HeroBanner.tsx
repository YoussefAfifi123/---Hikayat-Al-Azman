import React from 'react';
import {
  Search,
  Sparkles,
  Volume2,
  Compass,
  BookOpen,
  Play,
  Moon,
  Sun,
  Bookmark,
  X,
  CloudDownload,
  History,
} from 'lucide-react';
import { AgeRangeId, Story } from '../types/story';
import { ARABIC_AGE_RANGES } from '../data/storyTaxonomy';
import { ReadingProgressEntry } from '../utils/readingProgress';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onQuickAgeSelect: (ageId: AgeRangeId) => void;
  onExploreValues: () => void;
  storyOfTheDay: Story | null;
  isStoryOfTheDayOffline: boolean;
  continueStory: Story | null;
  continueProgress: ReadingProgressEntry | null;
  onOpenStory: (story: Story, initialPage?: number, initialAudioTime?: number) => void;
  onDismissContinue: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onOpenBookshelf: () => void;
  savedCount: number;
}

function formatAudioMinutes(sec: number): string {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  searchQuery,
  onSearchChange,
  onQuickAgeSelect,
  onExploreValues,
  storyOfTheDay,
  isStoryOfTheDayOffline,
  continueStory,
  continueProgress,
  onOpenStory,
  onDismissContinue,
  isDarkMode,
  onToggleTheme,
  onOpenBookshelf,
  savedCount,
}) => {
  const storyOfDayAge = storyOfTheDay
    ? ARABIC_AGE_RANGES.find((a) => a.id === storyOfTheDay.ageRange)
    : null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF4E6] to-[#FAF7F2] dark:from-[#1B1612] dark:to-[#14110F] border-b border-[#E8DEC8] dark:border-[#352B22] px-4 md:px-8 pt-4 pb-10 md:pb-14 transition-colors">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Compact Bedroom-Mode & PWA Utility Bar (keeps <header> strictly 3 zones) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-200/50 dark:border-[#2E251D]">
          <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-[#C8B8A2]">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap bg-white/80 text-stone-800 border-stone-200 hover:bg-amber-50 dark:bg-[#241C16] dark:text-amber-200 dark:border-[#3E3126] dark:hover:bg-[#2F251D]"
              title={isDarkMode ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي الدافئ لغرفة النوم'}
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>الوضع النهاري</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-800" />
                  <span>الوضع الليلي الدافئ</span>
                </>
              )}
            </button>
            <span className="hidden sm:inline text-[11px] text-stone-500 dark:text-[#A99882]">
              مريح للعين في إضاءة غرفة النوم الخافتة
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenBookshelf}
              className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border bg-white/80 text-stone-800 border-stone-200 dark:bg-[#241C16] dark:text-[#F5EFE6] dark:border-[#3E3126] whitespace-nowrap"
            >
              <Bookmark className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>رفّ العائلة {savedCount > 0 ? `(${savedCount})` : ''}</span>
            </button>
            <PWAInstallButton />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Right Column (First in RTL): Headings, Continue Card & Search */}
          <div className="lg:col-span-7 space-y-5">
            
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-400">
                <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span>مكتبة قصصية أصيلة للأسر والناشئة · نشر وتأليف المطور</span>
              </div>
              
              <h1 className="font-naskh-story text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 dark:text-[#F5EFE6] leading-[1.3] text-balance">
                حكايات تُروى من القلب.. تُثري الوجدان وتغرس مكارم الأخلاق.
              </h1>
              
              <p className="text-stone-600 dark:text-[#C8B8A2] text-sm md:text-base max-w-xl leading-relaxed">
                منصة عربية هادفة تتيح للأطفال والآباء الاستمتاع بقراءة القصص وسماع تسجيلاتها الصوتية، مع حفظ موضع القراءة والعمل بسلاسة حتى عند ضعف أو انقطاع الإنترنت.
              </p>
            </div>

            {/* Continue-Where-You-Left-Off Banner */}
            {continueStory && continueProgress && (
              <div className="bg-amber-50/95 dark:bg-[#241C15] border border-amber-300/90 dark:border-amber-700/60 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-400">
                    <History className="w-3.5 h-3.5 shrink-0" />
                    <span>أكمل من حيث توقفت</span>
                  </div>
                  <div className="font-naskh-story text-lg font-bold text-stone-900 dark:text-[#F5EFE6] truncate">
                    {continueStory.title}
                  </div>
                  <div className="text-xs text-stone-600 dark:text-[#C8B8A2] flex items-center gap-2 flex-wrap tabular-nums">
                    <span>
                      {continueProgress.pageIndex >= continueStory.pages.length
                        ? 'زاوية الحوار'
                        : `صفحة ${continueProgress.pageIndex + 1} من ${continueStory.pages.length}`}
                    </span>
                    {continueProgress.audioTime > 3 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>التسجيل عند {formatAudioMinutes(continueProgress.audioTime)}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenStory(
                        continueStory,
                        continueProgress.pageIndex,
                        continueProgress.audioTime
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-900 hover:bg-amber-950 dark:bg-amber-600 dark:hover:bg-amber-500 transition-colors shadow-xs whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>متابعة القراءة</span>
                  </button>
                  <button
                    type="button"
                    onClick={onDismissContinue}
                    className="p-2 rounded-lg text-stone-500 hover:text-stone-800 dark:text-[#A99882] dark:hover:text-white hover:bg-amber-100/70 dark:hover:bg-[#32271D] transition-colors"
                    title="إخفاء التذكير"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Search bar */}
            <div className="relative max-w-lg">
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-stone-400 dark:text-[#9E8D78]">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ابحث بقيمة محددة (مثل: الصدق، بر الوالدين) أو اسم القصة..."
                className="w-full pr-10 pl-4 py-3 bg-white/95 dark:bg-[#1E1814] border border-amber-200/90 dark:border-[#3E3228] rounded-xl text-stone-800 dark:text-[#F5EFE6] placeholder-stone-400 dark:placeholder-[#9E8D78] focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 text-xs sm:text-sm shadow-xs transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-xs text-stone-400 dark:text-[#A99882] hover:text-stone-700 dark:hover:text-white"
                >
                  مسح
                </button>
              )}
            </div>

            {/* Quick jump by age */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-semibold text-stone-500 dark:text-[#A99882]">
                تصفح سريع حسب الفئة العمرية:
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onQuickAgeSelect('1-3')}
                  className="px-3 py-1.5 text-xs font-semibold bg-amber-100/80 dark:bg-amber-900/35 text-amber-950 dark:text-amber-200 rounded-lg hover:bg-amber-200 dark:hover:bg-amber-900/55 border border-amber-300 dark:border-amber-700/50 transition-colors whitespace-nowrap"
                >
                  براعم الهدوء (١ - ٣ سنوات)
                </button>
                <button
                  onClick={() => onQuickAgeSelect('4-6')}
                  className="px-3 py-1.5 text-xs font-semibold bg-emerald-100/80 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800/60 transition-colors whitespace-nowrap"
                >
                  مستكشفو الطفولة (٤ - ٦ سنوات)
                </button>
                <button
                  onClick={() => onQuickAgeSelect('7-9')}
                  className="px-3 py-1.5 text-xs font-semibold bg-indigo-100/80 dark:bg-[#282234] text-indigo-950 dark:text-indigo-200 rounded-lg hover:bg-indigo-200 dark:hover:bg-[#322A42] border border-indigo-300 dark:border-indigo-800/60 transition-colors whitespace-nowrap"
                >
                  فرسان المعرفة (٧ - ٩ سنوات)
                </button>
                <button
                  onClick={() => onQuickAgeSelect('10-12')}
                  className="px-3 py-1.5 text-xs font-semibold bg-rose-100/80 dark:bg-[#332022] text-rose-950 dark:text-rose-200 rounded-lg hover:bg-rose-200 dark:hover:bg-[#41282B] border border-rose-300 dark:border-rose-800/60 transition-colors whitespace-nowrap"
                >
                  روّاد الأفق (١٠ - ١٢ سنة)
                </button>
                <button
                  onClick={onExploreValues}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-[#241C16] text-stone-700 dark:text-[#EAE0D2] rounded-lg hover:bg-stone-50 dark:hover:bg-[#2F251D] border border-stone-200 dark:border-[#3E3228] transition-colors whitespace-nowrap"
                >
                  <Compass className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                  <span>فرز بالقيم</span>
                </button>
              </div>
            </div>

            {/* Metadata without pills */}
            <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-[#A99882] pt-2 border-t border-amber-200/50 dark:border-[#2E251D] flex-wrap">
              <span className="font-bold text-amber-950 dark:text-amber-300">مجاني ومتاح للجميع</span>
              <span aria-hidden="true">·</span>
              <span>يعمل دون إنترنت بعد التحميل</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 font-medium text-stone-700 dark:text-[#D6C7B2]">
                <Volume2 className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                <span>دعم كامل للكتب المسموعة وأصوات السكينة</span>
              </span>
            </div>

          </div>

          {/* Left Column: Story of the Day Showcase */}
          <div className="lg:col-span-5 flex justify-center">
            {storyOfTheDay ? (
              <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-xl border-2 border-amber-300/80 dark:border-amber-700/60 bg-white dark:bg-[#1E1814] flex flex-col group text-right">
                <div
                  onClick={() => onOpenStory(storyOfTheDay)}
                  className="relative aspect-[16/10] bg-stone-900 overflow-hidden cursor-pointer"
                >
                  {storyOfTheDay.coverImage ? (
                    <img
                      src={storyOfTheDay.coverImage}
                      alt={storyOfTheDay.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling as HTMLElement | null;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                  ) : null}

                  <div
                    className={`${storyOfTheDay.coverImage ? 'hidden' : 'flex'} absolute inset-0 bg-gradient-to-br from-[#2B2017] via-[#221A14] to-[#14110F] items-center justify-center p-6 text-center`}
                    aria-hidden="true"
                  >
                    <BookOpen className="w-10 h-10 text-amber-400" />
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/25 to-transparent flex flex-col justify-between p-4 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-500 text-stone-950 px-2.5 py-1 rounded-md shadow-xs">
                        <Sparkles className="w-3 h-3" />
                        <span>حكاية اليوم</span>
                      </span>
                      {isStoryOfTheDayOffline && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-stone-900/80 text-emerald-300 px-2 py-1 rounded-md">
                          <CloudDownload className="w-3 h-3" />
                          <span>جاهزة دون إنترنت</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="text-[11px] text-amber-300 font-semibold flex items-center gap-1.5">
                        <span>{storyOfDayAge?.label || storyOfTheDay.ageRange}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{storyOfTheDay.readingTimeMinutes} دقائق</span>
                        {storyOfTheDay.hasAudio && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>مسجّلة صوتياً</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-naskh-story text-xl sm:text-2xl font-bold text-white line-clamp-1">
                        {storyOfTheDay.title}
                      </h2>
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <p className="text-xs text-stone-600 dark:text-[#C8B8A2] line-clamp-2 leading-relaxed">
                    {storyOfTheDay.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenStory(storyOfTheDay)}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-amber-900 hover:bg-amber-950 dark:bg-amber-700 dark:hover:bg-amber-600 transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>{storyOfTheDay.hasAudio ? 'اقرأ واستمع لحكاية اليوم' : 'اقرأ حكاية اليوم'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative w-full max-w-md aspect-[4/3] rounded-2xl overflow-hidden shadow-lg border-2 border-amber-200/80 dark:border-[#3E3228] bg-stone-900 group">
                <img
                  src="https://i.ibb.co/3m6kMP3V/hero-storybook-universe-1793274249612.jpg"
                  alt="كتاب حكايات الأزمان المفتوح تحت أضواء النجوم والسكينة"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/35 to-transparent flex flex-col justify-between p-5 text-white">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-500/90 text-stone-950 px-2.5 py-1 rounded-md">
                      <Sparkles className="w-3 h-3" />
                      <span>حكاية اليوم</span>
                    </span>
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-amber-300 font-bold mb-1">
                      رفيق الأسرة في ساعة النوم
                    </div>
                    <div className="font-naskh-story text-base sm:text-lg font-medium leading-relaxed">
                      "قراءة قصة هادفة لطفلك قبل النوم تبني جسور المحبة وتغرس الحكمة في أعماق قلبه."
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
};
