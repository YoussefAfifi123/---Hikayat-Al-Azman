import React from 'react';
import { ARABIC_AGE_RANGES, ARABIC_GENRES } from '../data/storyTaxonomy';
import { AgeRangeId, GenreId } from '../types/story';
import { Check } from 'lucide-react';

interface AgeRangeSelectorProps {
  selectedAgeRange: AgeRangeId | 'all';
  onSelectAgeRange: (ageId: AgeRangeId | 'all') => void;
  selectedGenre: GenreId | 'all';
  onSelectGenre: (genreId: GenreId | 'all') => void;
  storyCountsByAge: Record<string, number>;
}

export const AgeRangeSelector: React.FC<AgeRangeSelectorProps> = ({
  selectedAgeRange,
  onSelectAgeRange,
  selectedGenre,
  onSelectGenre,
  storyCountsByAge,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-naskh-story text-2xl font-bold text-stone-900 dark:text-[#F5EFE6]">
            اختر حسب المرحلة العمرية
          </h2>
          <p className="text-stone-600 dark:text-[#C8B8A2] text-xs sm:text-sm">
            محتوى مفصل لغوياً وتربوياً ليناسب مدارك الطفل ونموه الفكري والأخلاقي.
          </p>
        </div>
        
        {selectedAgeRange !== 'all' && (
          <button
            onClick={() => {
              onSelectAgeRange('all');
              onSelectGenre('all');
            }}
            className="text-xs font-bold text-amber-900 dark:text-amber-300 hover:text-amber-950 dark:hover:text-amber-200 underline underline-offset-4 self-start sm:self-auto"
          >
            عرض كافة المراحل والتصنيفات
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ARABIC_AGE_RANGES.map((age) => {
          const isSelected = selectedAgeRange === age.id;
          const count = storyCountsByAge[age.id] || 0;

          return (
            <div
              key={age.id}
              className={`p-4 rounded-xl border transition-all text-right flex flex-col justify-between ${
                isSelected
                  ? 'bg-amber-50/90 dark:bg-[#2A2017] border-amber-600/80 dark:border-amber-500/80 ring-2 ring-amber-400/30 dark:ring-amber-500/20 shadow-xs'
                  : 'bg-white dark:bg-[#1E1814] border-stone-200/90 dark:border-[#352B22] hover:border-amber-300 dark:hover:border-amber-700/70 hover:bg-stone-50/50 dark:hover:bg-[#241D18]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                    {age.ageSpan}
                  </span>
                  <span className="text-xs text-stone-500 dark:text-[#A99882] tabular-nums">
                    {count} {count === 1 ? 'قصة' : 'قصص'}
                  </span>
                </div>

                <button
                  onClick={() => onSelectAgeRange(isSelected ? 'all' : age.id)}
                  className="block text-right w-full group"
                >
                  <h3 className="font-naskh-story text-lg font-bold text-stone-900 dark:text-[#F5EFE6] group-hover:text-amber-900 dark:group-hover:text-amber-300 transition-colors flex items-center justify-between">
                    <span>{age.label}</span>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-amber-700 dark:bg-amber-600 text-white flex items-center justify-center text-xs">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-[#C8B8A2] mt-1 line-clamp-2 leading-relaxed">
                    {age.tagline}
                  </p>
                </button>
              </div>

              {/* Sub-genres coherent with Middle Eastern & Islamic culture */}
              <div className="pt-3 mt-3 border-t border-stone-100 dark:border-[#2E251D] space-y-1.5">
                <div className="text-[11px] font-semibold text-stone-400 dark:text-[#9E8D78]">
                  التصنيفات الملائمة:
                </div>
                <div className="flex flex-wrap gap-1">
                  {age.recommendedGenres.map((genreId) => {
                    const genreInfo = ARABIC_GENRES.find((g) => g.id === genreId);
                    const isGenreActive = isSelected && selectedGenre === genreId;
                    return (
                      <button
                        key={genreId}
                        onClick={() => {
                          onSelectAgeRange(age.id);
                          onSelectGenre(isGenreActive ? 'all' : genreId);
                        }}
                        className={`text-[11px] px-2 py-0.5 rounded-md transition-colors ${
                          isGenreActive
                            ? 'bg-amber-900 dark:bg-amber-600 text-white font-medium'
                            : 'bg-stone-100 dark:bg-[#2A221B] text-stone-700 dark:text-[#D6C7B2] hover:bg-stone-200 dark:hover:bg-[#362B22]'
                        }`}
                      >
                        {genreInfo?.label.split(' ')[0] + ' ' + (genreInfo?.label.split(' ')[1] || '')}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
