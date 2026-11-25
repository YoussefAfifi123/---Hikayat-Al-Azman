import React from 'react';
import { ARABIC_GENRES } from '../data/storyTaxonomy';
import { GenreId } from '../types/story';
import { Filter, Volume2, X, Check, Sparkles } from 'lucide-react';

interface FilterBarProps {
  availableValues: string[];
  selectedValues: string[];
  onToggleValue: (value: string) => void;
  onClearValues: () => void;
  selectedGenre: GenreId | 'all';
  onSelectGenre: (genre: GenreId | 'all') => void;
  onlyWithAudio: boolean;
  onToggleOnlyWithAudio: () => void;
  maxReadingTime: number | 'all';
  onSelectMaxReadingTime: (mins: number | 'all') => void;
  totalFilteredStories: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  availableValues,
  selectedValues,
  onToggleValue,
  onClearValues,
  selectedGenre,
  onSelectGenre,
  onlyWithAudio,
  onToggleOnlyWithAudio,
  maxReadingTime,
  onSelectMaxReadingTime,
  totalFilteredStories,
}) => {
  const hasActiveFilters = 
    selectedValues.length > 0 || 
    selectedGenre !== 'all' || 
    onlyWithAudio || 
    maxReadingTime !== 'all';

  return (
    <div className="bg-white/90 dark:bg-[#1E1814]/95 backdrop-blur-xs border border-[#E8DEC8] dark:border-[#352B22] rounded-2xl p-4 md:p-5 space-y-4 shadow-2xs transition-colors">
      
      {/* Top Header of Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-amber-900 dark:text-amber-400" />
          <span className="font-naskh-story text-lg font-bold text-stone-900 dark:text-[#F5EFE6]">
            تصفية القصص بالقيم والتصنيف
          </span>
          <span className="text-xs text-stone-500 dark:text-[#A99882]">
            (اختر قيمة أو أكثر للبحث عن قصص تدور حولها)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-stone-600 dark:text-[#C8B8A2] tabular-nums">
            {totalFilteredStories} {totalFilteredStories === 1 ? 'قصة معروضة' : 'قصص معروضة'}
          </span>
          {hasActiveFilters && (
            <button
              onClick={() => {
                onClearValues();
                onSelectGenre('all');
                if (onlyWithAudio) onToggleOnlyWithAudio();
                onSelectMaxReadingTime('all');
              }}
              className="flex items-center gap-1 text-xs text-rose-700 dark:text-rose-400 hover:text-rose-900 dark:hover:text-rose-300 font-bold"
            >
              <X className="w-3.5 h-3.5" />
              <span>إعادة ضبط التصفية</span>
            </button>
          )}
        </div>
      </div>

      {/* Values Tag Selector - Supports Multi-selection */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-stone-800 dark:text-[#EAE0D2] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span>القيم الأخلاقية المنسوبة:</span>
            {selectedValues.length > 1 && (
              <span className="font-medium text-amber-900 dark:text-amber-300 text-[11px] mr-1">
                (مطابقة القصص التي تجمع كل هذه القيم معاً)
              </span>
            )}
          </div>
          {selectedValues.length > 0 && (
            <button
              onClick={onClearValues}
              className="text-[11px] text-stone-500 dark:text-[#A99882] hover:text-stone-800 dark:hover:text-[#F5EFE6] underline"
            >
              إلغاء تحديد القيم ({selectedValues.length})
            </button>
          )}
        </div>

        {availableValues.length === 0 ? (
          <div className="p-3 bg-stone-50 dark:bg-[#27201A] border border-stone-200/80 dark:border-[#3A2F25] rounded-xl text-xs text-stone-500 dark:text-[#A99882] flex items-center justify-between">
            <span>لا توجد قيم مسجلة حالياً — سيقوم المطور بنسب القيم الأخلاقية لكل قصة ينشرها.</span>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {availableValues.map((val) => {
              const isSelected = selectedValues.includes(val);
              return (
                <button
                  key={val}
                  onClick={() => onToggleValue(val)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                    isSelected
                      ? 'bg-amber-900 dark:bg-amber-700 text-white border-amber-950 dark:border-amber-600 shadow-xs'
                      : 'bg-[#FDFCFA] dark:bg-[#27201A] text-stone-700 dark:text-[#D6C7B2] border-stone-200/90 dark:border-[#3A2F25] hover:border-amber-400 dark:hover:border-amber-600/70 hover:bg-amber-50/50 dark:hover:bg-[#312820]'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 text-amber-300" />}
                  <span>{val}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Secondary Filters: Genre, Reading Time, Audio */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-stone-100 dark:border-[#2E251D]">
        
        {/* Genre Selector */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600 dark:text-[#C8B8A2]">
            التصنيف والمجال
          </label>
          <select
            value={selectedGenre}
            onChange={(e) => onSelectGenre(e.target.value as GenreId | 'all')}
            className="w-full px-3 py-2 bg-stone-50 dark:bg-[#27201A] border border-stone-200 dark:border-[#3E3228] rounded-lg text-xs text-stone-800 dark:text-[#F5EFE6] focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value="all">كافة التصنيفات</option>
            {ARABIC_GENRES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        {/* Reading Time */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600 dark:text-[#C8B8A2]">
            مدة القراءة
          </label>
          <select
            value={maxReadingTime}
            onChange={(e) => {
              const val = e.target.value;
              onSelectMaxReadingTime(val === 'all' ? 'all' : Number(val));
            }}
            className="w-full px-3 py-2 bg-stone-50 dark:bg-[#27201A] border border-stone-200 dark:border-[#3E3228] rounded-lg text-xs text-stone-800 dark:text-[#F5EFE6] focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value="all">أي مدة</option>
            <option value="3">قصيرة لما قبل النوم (≤ ٣ دقائق)</option>
            <option value="5">متوسطة وممتعة (≤ ٥ دقائق)</option>
            <option value="8">حكاية مطولة (≤ ٨ دقائق)</option>
          </select>
        </div>

        {/* Audio Only Toggle */}
        <div className="space-y-1 flex flex-col justify-end">
          <button
            onClick={onToggleOnlyWithAudio}
            className={`flex items-center justify-between w-full px-3.5 py-2.5 border rounded-lg text-xs font-bold transition-colors ${
              onlyWithAudio
                ? 'bg-amber-100 dark:bg-amber-900/45 text-amber-950 dark:text-amber-200 border-amber-400 dark:border-amber-600'
                : 'bg-stone-50 dark:bg-[#27201A] text-stone-700 dark:text-[#D6C7B2] border-stone-200 dark:border-[#3E3228] hover:bg-stone-100 dark:hover:bg-[#312820]'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-amber-800 dark:text-amber-400" />
              <span>بتسجيل صوتي مروي فقط</span>
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/70 dark:bg-[#1E1814]/80">
              {onlyWithAudio ? 'مُفعّل' : 'الكل'}
            </span>
          </button>
        </div>

      </div>

    </div>
  );
};
