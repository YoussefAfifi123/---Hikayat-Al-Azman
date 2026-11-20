import React from 'react';
import { Search, Sparkles, Volume2, Compass, BookOpen } from 'lucide-react';
import { AgeRangeId } from '../types/story';

interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onQuickAgeSelect: (ageId: AgeRangeId) => void;
  onExploreValues: () => void;
  onOpenAuthorStudio: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  searchQuery,
  onSearchChange,
  onQuickAgeSelect,
  onExploreValues,
  onOpenAuthorStudio,
}) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF4E6] to-[#FAF7F2] border-b border-[#E8DEC8] px-4 md:px-8 py-10 md:py-14">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Right Column (First in RTL): Headings & Search */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
              <span>مكتبة قصصية أصيلة للأسر والناشئة · نشر وتأليف المطور</span>
            </div>
            
            <h1 className="font-naskh-story text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 leading-[1.3] text-balance">
              حكايات تُروى من القلب.. تُثري الوجدان وتغرس مكارم الأخلاق.
            </h1>
            
            <p className="text-stone-600 text-sm md:text-base max-w-xl leading-relaxed">
              منصة عربية هادفة تتيح للأطفال والآباء الاستمتاع بقراءة القصص وسماع تسجيلاتها الصوتية الحصرية، مصنفة حسب المراحل العمرية والقيم الأخلاقية المستمدة من ثقافتنا.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative max-w-lg">
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-stone-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث بقيمة محددة (مثل: الصدق، بر الوالدين) أو اسم القصة..."
              className="w-full pr-10 pl-4 py-3 bg-white/95 border border-amber-200/90 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 text-xs sm:text-sm shadow-xs transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-xs text-stone-400 hover:text-stone-700"
              >
                مسح
              </button>
            )}
          </div>

          {/* Quick jump by age */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-semibold text-stone-500">
              تصفح سريع حسب الفئة العمرية:
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onQuickAgeSelect('1-3')}
                className="px-3 py-1.5 text-xs font-semibold bg-amber-100/80 text-amber-950 rounded-lg hover:bg-amber-200 border border-amber-300 transition-colors whitespace-nowrap"
              >
                براعم الهدوء (١ - ٣ سنوات)
              </button>
              <button
                onClick={() => onQuickAgeSelect('4-6')}
                className="px-3 py-1.5 text-xs font-semibold bg-emerald-100/80 text-emerald-950 rounded-lg hover:bg-emerald-200 border border-emerald-300 transition-colors whitespace-nowrap"
              >
                مستكشفو الطفولة (٤ - ٦ سنوات)
              </button>
              <button
                onClick={() => onQuickAgeSelect('7-9')}
                className="px-3 py-1.5 text-xs font-semibold bg-indigo-100/80 text-indigo-950 rounded-lg hover:bg-indigo-200 border border-indigo-300 transition-colors whitespace-nowrap"
              >
                فرسان المعرفة (٧ - ٩ سنوات)
              </button>
              <button
                onClick={() => onQuickAgeSelect('10-12')}
                className="px-3 py-1.5 text-xs font-semibold bg-rose-100/80 text-rose-950 rounded-lg hover:bg-rose-200 border border-rose-300 transition-colors whitespace-nowrap"
              >
                روّاد الأفق (١٠ - ١٢ سنة)
              </button>
              <button
                onClick={onExploreValues}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white text-stone-700 rounded-lg hover:bg-stone-50 border border-stone-200 transition-colors whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5 text-amber-800" />
                <span>فرز بالقيم</span>
              </button>
            </div>
          </div>

          {/* Metadata badges without pills */}
          <div className="flex items-center gap-3 text-xs text-stone-500 pt-2 border-t border-amber-200/50 flex-wrap">
            <span className="font-bold text-amber-950">مجاني ومتاح للجميع</span>
            <span aria-hidden="true">·</span>
            <span>قاعدة بيانات Firebase السحابية</span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 font-medium text-stone-700">
              <Volume2 className="w-3.5 h-3.5 text-amber-800" />
              <span>دعم كامل للكتب المسموعة وأصوات السكينة</span>
            </span>
          </div>

        </div>

        {/* Left Column (Visual Showcase) */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-md aspect-[4/3] rounded-2xl overflow-hidden shadow-lg border-2 border-amber-200/80 bg-stone-900 group">
            <img
              src="https://i.ibb.co/3m6kMP3V/hero-storybook-universe-1793274249612.jpg"
              alt="كتاب حكايات الأزمان المفتوح تحت أضواء النجوم والسكينة"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/30 to-transparent flex flex-col justify-end p-5 text-white">
              <div className="text-xs uppercase tracking-wider text-amber-300 font-bold mb-1">
                رفيق الأسرة في ساعة النوم
              </div>
              <div className="font-naskh-story text-base sm:text-lg font-medium leading-relaxed">
                "قراءة قصة هادفة لطفلك قبل النوم تبني جسور المحبة وتغرس الحكمة في أعماق قلبه."
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
