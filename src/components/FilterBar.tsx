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
    <div className="bg-white/90 backdrop-blur-xs border border-[#E8DEC8] rounded-2xl p-4 md:p-5 space-y-4 shadow-2xs">
      
      {/* Top Header of Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-amber-900" />
          <span className="font-naskh-story text-lg font-bold text-stone-900">
            تصفية القصص بالقيم والتصنيف
          </span>
          <span className="text-xs text-stone-500">
            (اختر قيمة أو أكثر للبحث عن قصص تدور حولها)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-stone-600 tabular-nums">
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
              className="flex items-center gap-1 text-xs text-rose-700 hover:text-rose-900 font-bold"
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
          <div className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            <span>القيم الأخلاقية المنسوبة:</span>
            {selectedValues.length > 1 && (
              <span className="font-medium text-amber-900 text-[11px] mr-1">
                (مطابقة القصص التي تجمع كل هذه القيم معاً)
              </span>
            )}
          </div>
          {selectedValues.length > 0 && (
            <button
              onClick={onClearValues}
              className="text-[11px] text-stone-500 hover:text-stone-800 underline"
            >
              إلغاء تحديد القيم ({selectedValues.length})
            </button>
          )}
        </div>

        {availableValues.length === 0 ? (
          <div className="p-3 bg-stone-50 border border-stone-200/80 rounded-xl text-xs text-stone-500 flex items-center justify-between">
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
                      ? 'bg-amber-900 text-white border-amber-950 shadow-xs'
                      : 'bg-[#FDFCFA] text-stone-700 border-stone-200/90 hover:border-amber-400 hover:bg-amber-50/50'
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-stone-100">
        
        {/* Genre Selector */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
            التصنيف والمجال
          </label>
          <select
            value={selectedGenre}
            onChange={(e) => onSelectGenre(e.target.value as GenreId | 'all')}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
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
          <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
            مدة القراءة
          </label>
          <select
            value={maxReadingTime}
            onChange={(e) => {
              const val = e.target.value;
              onSelectMaxReadingTime(val === 'all' ? 'all' : Number(val));
            }}
            className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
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
                ? 'bg-amber-100 text-amber-950 border-amber-400'
                : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-amber-800" />
              <span>بتسجيل صوتي مروي فقط</span>
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/70">
              {onlyWithAudio ? 'مُفعّل' : 'الكل'}
            </span>
          </button>
        </div>

      </div>

    </div>
  );
};
