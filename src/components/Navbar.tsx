import React from 'react';
import { BookOpen, Feather, Bookmark } from 'lucide-react';

interface NavbarProps {
  onSelectNav: (section: 'all' | 'ages' | 'values' | 'audio' | 'bookshelf') => void;
  activeNav: string;
  onOpenDeveloperStudio: () => void;
  savedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onSelectNav,
  activeNav,
  onOpenDeveloperStudio,
  savedCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 dark:bg-[#181411]/95 backdrop-blur-md border-b border-[#E8DEC8] dark:border-[#352B22] px-4 md:px-8 py-3.5 transition-colors">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-6">
        
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => onSelectNav('all')}
          className="flex items-center gap-3 text-right text-amber-950 dark:text-[#F5EFE6] hover:text-amber-800 dark:hover:text-amber-300 transition-colors shrink-0 group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-[#27201A] border border-amber-300 dark:border-[#47392E] flex items-center justify-center text-amber-900 dark:text-amber-300 shadow-xs overflow-hidden group-hover:scale-105 transition-transform">
            <img
              src="https://i.ibb.co/HLxYwCwS/image.png"
              alt="شعار حكايات الأزمان"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.nextElementSibling as HTMLElement | null;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            <span className="hidden items-center justify-center w-full h-full">
              <BookOpen className="w-5 h-5" />
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-naskh-story text-2xl font-bold tracking-tight text-amber-950 dark:text-[#F5EFE6] whitespace-nowrap leading-tight">
              حكايات الأزمان
            </span>
          </div>
        </button>

        {/* Zone 2: Single-line Clean Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-stone-700 dark:text-[#C8B8A2]">
          <button
            onClick={() => onSelectNav('all')}
            className={`whitespace-nowrap transition-colors hover:text-amber-900 dark:hover:text-amber-300 pb-0.5 ${
              activeNav === 'all'
                ? 'text-amber-950 dark:text-amber-300 font-bold border-b-2 border-amber-800 dark:border-amber-400'
                : ''
            }`}
          >
            المكتبة
          </button>
          <button
            onClick={() => onSelectNav('ages')}
            className={`whitespace-nowrap transition-colors hover:text-amber-900 dark:hover:text-amber-300 pb-0.5 ${
              activeNav === 'ages'
                ? 'text-amber-950 dark:text-amber-300 font-bold border-b-2 border-amber-800 dark:border-amber-400'
                : ''
            }`}
          >
            المراحل العمرية
          </button>
          <button
            onClick={() => onSelectNav('values')}
            className={`whitespace-nowrap transition-colors hover:text-amber-900 dark:hover:text-amber-300 pb-0.5 ${
              activeNav === 'values'
                ? 'text-amber-950 dark:text-amber-300 font-bold border-b-2 border-amber-800 dark:border-amber-400'
                : ''
            }`}
          >
            القيم التربوية
          </button>
          <button
            onClick={() => onSelectNav('audio')}
            className={`whitespace-nowrap transition-colors hover:text-amber-900 dark:hover:text-amber-300 pb-0.5 ${
              activeNav === 'audio'
                ? 'text-amber-950 dark:text-amber-300 font-bold border-b-2 border-amber-800 dark:border-amber-400'
                : ''
            }`}
          >
            أجواء ما قبل النوم
          </button>
          <button
            onClick={() => onSelectNav('bookshelf')}
            className={`flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-amber-900 dark:hover:text-amber-300 pb-0.5 ${
              activeNav === 'bookshelf'
                ? 'text-amber-950 dark:text-amber-300 font-bold border-b-2 border-amber-800 dark:border-amber-400'
                : ''
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>رفّ العائلة {savedCount > 0 ? `(${savedCount})` : ''}</span>
          </button>
        </nav>

        {/* Zone 3: Primary Action - Author Studio */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenDeveloperStudio}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-amber-950 dark:text-amber-200 bg-amber-100 dark:bg-amber-900/35 hover:bg-amber-200 dark:hover:bg-amber-900/55 border border-amber-300 dark:border-amber-700/60 rounded-lg transition-colors whitespace-nowrap shadow-xs"
            title="بوابة المطور لنشر وإدارة القصص والتسجيلات"
          >
            <Feather className="w-3.5 h-3.5 text-amber-900 dark:text-amber-300" />
            <span>استوديو المؤلّف</span>
          </button>
        </div>

      </div>
    </header>
  );
};
