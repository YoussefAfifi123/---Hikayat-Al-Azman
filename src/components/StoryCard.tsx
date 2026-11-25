import React from 'react';
import { Story } from '../types/story';
import { ARABIC_AGE_RANGES, ARABIC_GENRES } from '../data/storyTaxonomy';
import { ReadingProgressEntry } from '../utils/readingProgress';
import { Volume2, BookOpen, Bookmark, BookmarkCheck, CloudDownload } from 'lucide-react';

interface StoryCardProps {
  story: Story;
  onOpenStory: (story: Story) => void;
  onQuickListen: (story: Story) => void;
  isSaved: boolean;
  onToggleSave: (storyId: string) => void;
  readingProgress?: ReadingProgressEntry | null;
  isCachedOffline?: boolean;
}

export const StoryCard: React.FC<StoryCardProps> = ({
  story,
  onOpenStory,
  onQuickListen,
  isSaved,
  onToggleSave,
  readingProgress,
  isCachedOffline = false,
}) => {
  const ageInfo = ARABIC_AGE_RANGES.find((a) => a.id === story.ageRange);
  const genreInfo = ARABIC_GENRES.find((g) => g.id === story.genre);
  const hasResume = Boolean(
    readingProgress && (readingProgress.pageIndex > 0 || readingProgress.audioTime > 3)
  );

  return (
    <div className="bg-white dark:bg-[#1E1814] rounded-2xl border border-stone-200/90 dark:border-[#352B22] overflow-hidden shadow-2xs hover:shadow-md hover:border-amber-300 dark:hover:border-amber-700/70 transition-all flex flex-col group text-right">
      
      {/* Cover Image */}
      <div 
        className="relative aspect-[4/3] bg-stone-100 dark:bg-[#27201A] overflow-hidden cursor-pointer" 
        onClick={() => onOpenStory(story)}
      >
        {story.coverImage ? (
          <img
            src={story.coverImage}
            alt={story.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
            onError={(e) => {
              const target = e.currentTarget;
              target.style.display = 'none';
              const fallback = target.nextElementSibling;
              if (fallback) (fallback as HTMLElement).style.display = 'flex';
            }}
          />
        ) : null}

        <div 
          className={`${story.coverImage ? 'hidden' : 'flex'} absolute inset-0 bg-gradient-to-br from-amber-100 via-orange-50 to-stone-200 dark:from-[#2B2017] dark:via-[#221A14] dark:to-[#18130F] items-center justify-center p-6 text-center`}
          aria-hidden="true"
        >
          <div className="space-y-1">
            <BookOpen className="w-8 h-8 text-amber-700 dark:text-amber-400 mx-auto" />
            <div className="font-naskh-story text-base font-bold text-stone-800 dark:text-[#F5EFE6] line-clamp-2">
              {story.title}
            </div>
          </div>
        </div>

        {/* Top actions: Save Bookmark */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(story.id);
            }}
            className="w-8 h-8 rounded-full bg-white/95 dark:bg-[#1E1814]/90 backdrop-blur-xs text-stone-700 dark:text-[#EAE0D2] hover:text-amber-800 dark:hover:text-amber-300 flex items-center justify-center shadow-xs transition-colors"
            title={isSaved ? 'إزالة من رفّ العائلة' : 'حفظ في رفّ العائلة'}
          >
            {isSaved ? (
              <BookmarkCheck className="w-4 h-4 text-amber-700 dark:text-amber-400 fill-amber-700 dark:fill-amber-400" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Audio badge overlay */}
        {story.hasAudio && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 text-[11px] font-bold text-white bg-stone-900/85 backdrop-blur-xs px-2.5 py-1 rounded-md">
            <Volume2 className="w-3.5 h-3.5 text-amber-300" />
            <span>تسجيل صوتي مروي</span>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="p-4 md:p-5 flex-1 flex flex-col justify-between space-y-3">
        
        <div className="space-y-2">
          {/* Unboxed Metadata (Zero Pill) */}
          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-[#A99882] flex-wrap">
            <span className="font-bold text-amber-950 dark:text-amber-300">
              {ageInfo?.label || story.ageRange}
            </span>
            <span aria-hidden="true">·</span>
            <span>{genreInfo?.label.split(' ')[0] + ' ' + (genreInfo?.label.split(' ')[1] || '')}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{story.readingTimeMinutes} د قراءة</span>
          </div>

          {/* Title */}
          <h3 
            onClick={() => onOpenStory(story)}
            className="font-naskh-story text-xl font-bold text-stone-900 dark:text-[#F5EFE6] group-hover:text-amber-900 dark:group-hover:text-amber-300 transition-colors cursor-pointer line-clamp-1"
          >
            {story.title}
          </h3>

          {/* Synopsis */}
          <p className="text-xs text-stone-600 dark:text-[#C8B8A2] line-clamp-2 leading-relaxed">
            {story.summary}
          </p>
        </div>

        {/* Attributed Values & Footer Actions */}
        <div className="pt-3 border-t border-stone-100 dark:border-[#2E251D] space-y-3">
          
          {/* Values attributed & offline/progress status */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {story.values && story.values.length > 0 ? (
              <div className="text-[11px] text-stone-600 dark:text-[#C8B8A2] flex items-baseline gap-1.5 flex-wrap">
                <span className="font-bold text-stone-500 dark:text-[#A99882]">القيم:</span>
                {story.values.map((val, idx) => (
                  <span key={idx} className="text-amber-950 dark:text-amber-300 font-semibold">
                    {val}{idx < story.values.length - 1 ? '،' : ''}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-[10px] text-stone-400 dark:text-[#9E8D78]">
                حكاية أصيلة برعاية المطور
              </div>
            )}

            {isCachedOffline && (
              <span
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400"
                title="هذه القصة جاهزة للعمل دون إنترنت"
              >
                <CloudDownload className="w-3 h-3" />
                <span>تعمل دون إنترنت</span>
              </span>
            )}
          </div>

          {/* Card Buttons */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => onOpenStory(story)}
              className="flex-1 py-2 px-3 text-xs font-bold text-amber-950 dark:text-amber-100 bg-amber-100/90 dark:bg-amber-800/45 hover:bg-amber-200 dark:hover:bg-amber-700/60 border border-amber-300 dark:border-amber-600/60 rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {hasResume && readingProgress
                  ? `متابعة (ص ${Math.min(readingProgress.pageIndex + 1, story.pages.length)})`
                  : 'قراءة القصة'}
              </span>
            </button>

            {story.hasAudio && (
              <button
                onClick={() => onQuickListen(story)}
                className="py-2 px-3 text-xs font-bold text-stone-700 dark:text-[#EAE0D2] bg-stone-100 dark:bg-[#27201A] hover:bg-stone-200 dark:hover:bg-[#332921] rounded-lg transition-colors flex items-center gap-1"
                title="استماع للتسجيل الصوتي"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                <span>استماع</span>
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
