import React from 'react';
import { Story } from '../types/story';
import { Bookmark, X, BookOpen, Trash2 } from 'lucide-react';

interface BookshelfDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedStories: Story[];
  onOpenStory: (story: Story) => void;
  onRemoveSaved: (storyId: string) => void;
}

export const BookshelfDrawer: React.FC<BookshelfDrawerProps> = ({
  isOpen,
  onClose,
  savedStories,
  onOpenStory,
  onRemoveSaved,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-start bg-stone-950/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md h-full bg-[#FAF7F2] border-r border-[#E8DEC8] shadow-2xl flex flex-col overflow-hidden text-stone-900 text-right">
        
        {/* Header */}
        <div className="p-5 border-b border-[#E8DEC8] bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-amber-800 fill-amber-800" />
            <h2 className="font-naskh-story text-lg font-bold">
              رفّ العائلة المفضّل ({savedStories.length})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-stone-400 hover:text-stone-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {savedStories.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-800 mx-auto">
                <Bookmark className="w-6 h-6" />
              </div>
              <h3 className="font-naskh-story text-base font-bold text-stone-800">
                رفّ العائلة خالٍ حالياً
              </h3>
              <p className="text-xs text-stone-500 max-w-xs mx-auto leading-relaxed">
                اضغط على علامة الحفظ في بطاقة أي قصة لتثبيتها هنا، حتى تعود إليها مع طفلك بسرعة وسهولة قبل النوم.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {savedStories.map((story) => (
                <div
                  key={story.id}
                  className="bg-white p-3.5 rounded-xl border border-stone-200/90 shadow-2xs flex items-center justify-between gap-3 hover:border-amber-300 transition-colors"
                >
                  <div
                    onClick={() => {
                      onOpenStory(story);
                      onClose();
                    }}
                    className="min-w-0 flex-1 cursor-pointer space-y-1"
                  >
                    <div className="text-[11px] font-bold text-amber-800">
                      المرحلة {story.ageRange} · {story.readingTimeMinutes} دقيقة
                    </div>
                    <h4 className="font-naskh-story text-base font-bold text-stone-900 truncate">
                      {story.title}
                    </h4>
                    <p className="text-xs text-stone-500 line-clamp-1">
                      {story.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        onOpenStory(story);
                        onClose();
                      }}
                      className="p-2 text-amber-800 hover:bg-amber-100 rounded-lg transition-colors"
                      title="قراءة الآن"
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onRemoveSaved(story.id)}
                      className="p-2 text-stone-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="إزالة من الرف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
