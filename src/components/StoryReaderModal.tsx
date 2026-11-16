import React, { useState, useEffect, useRef } from 'react';
import { Story, StoryPage, ReaderSettings } from '../types/story';
import { ARABIC_AGE_RANGES, ARABIC_GENRES } from '../data/storyTaxonomy';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  RotateCcw, 
  Settings2, 
  Sparkles,
  MessageCircleQuestion,
  Bookmark,
  BookmarkCheck,
  Headphones
} from 'lucide-react';
import { ambientEngine } from '../utils/audioEngine';

interface StoryReaderModalProps {
  story: Story;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (storyId: string) => void;
}

export const StoryReaderModal: React.FC<StoryReaderModalProps> = ({
  story,
  onClose,
  isSaved,
  onToggleSave,
}) => {
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>({
    theme: 'parchment',
    fontSize: 'lg',
    fontFamily: 'naskh',
    ambientSound: 'starlight',
    ambientVolume: 0.35,
    playbackSpeed: 1.0,
  });

  // Audio player state for developer's recorded narration
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  const totalPages = story.pages.length;
  const isLastPage = currentPageIndex === totalPages;
  const currentPage: StoryPage | undefined = story.pages[currentPageIndex];

  const ageInfo = ARABIC_AGE_RANGES.find((a) => a.id === story.ageRange);
  const genreInfo = ARABIC_GENRES.find((g) => g.id === story.genre);

  // Initialize ambient sounds
  useEffect(() => {
    if (readerSettings.ambientSound !== 'none') {
      ambientEngine.play(readerSettings.ambientSound, readerSettings.ambientVolume);
    }
    return () => {
      ambientEngine.stop();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Update ambient volume
  useEffect(() => {
    ambientEngine.setVolume(readerSettings.ambientVolume);
  }, [readerSettings.ambientVolume]);

  const handleAmbientChange = (soundId: string) => {
    setReaderSettings(prev => ({ ...prev, ambientSound: soundId }));
    if (soundId === 'none') {
      ambientEngine.stop();
    } else {
      ambientEngine.play(soundId, readerSettings.ambientVolume);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // In RTL: ArrowLeft moves to next page, ArrowRight moves to previous page
      if (e.key === 'ArrowLeft' || e.key === ' ') {
        if (currentPageIndex < totalPages) {
          e.preventDefault();
          setCurrentPageIndex(prev => prev + 1);
        }
      } else if (e.key === 'ArrowRight') {
        if (currentPageIndex > 0) {
          e.preventDefault();
          setCurrentPageIndex(prev => prev - 1);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPageIndex, totalPages, onClose]);

  // Audio narration controls
  const togglePlayAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlayingAudio(true);
      }).catch(err => {
        console.warn('Audio play notice:', err);
      });
    }
  };

  const handleSpeedChange = (speed: number) => {
    setReaderSettings(s => ({ ...s, playbackSpeed: speed }));
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = targetTime;
      setCurrentTime(targetTime);
    }
  };

  const formatSeconds = (sec: number) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Themes
  const themeClasses = {
    day: 'bg-[#FDFBF7] text-stone-900 border-[#E8DEC8]',
    night: 'bg-[#0B132B] text-slate-100 border-slate-800',
    parchment: 'bg-[#F5EEDC] text-amber-950 border-[#DECEB0]',
  }[readerSettings.theme];

  const surfaceClasses = {
    day: 'bg-white/80 border-stone-200 text-stone-900',
    night: 'bg-slate-900/90 border-slate-800 text-slate-100',
    parchment: 'bg-[#FAF4E6]/90 border-[#E8DEC8] text-amber-950',
  }[readerSettings.theme];

  const fontClasses = {
    naskh: 'font-naskh-story',
    cairo: 'font-cairo-ui',
    tajawal: 'font-tajawal-readable',
  }[readerSettings.fontFamily];

  const fontSizeClasses = {
    sm: 'text-base md:text-lg leading-relaxed md:leading-loose',
    md: 'text-lg md:text-xl leading-relaxed md:leading-loose',
    lg: 'text-xl md:text-2xl leading-loose',
    xl: 'text-2xl md:text-3xl leading-loose',
  }[readerSettings.fontSize];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6 bg-stone-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Hidden audio element for developer narrated file */}
      {story.audioUrl && (
        <audio
          ref={audioRef}
          src={story.audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => setIsPlayingAudio(false)}
        />
      )}

      <div className={`w-full h-full md:max-w-4xl md:max-h-[92vh] md:rounded-3xl border shadow-2xl flex flex-col overflow-hidden transition-colors duration-300 ${themeClasses}`}>
        
        {/* Top Header of Reader */}
        <div className={`px-4 md:px-6 py-3.5 border-b flex items-center justify-between gap-4 shrink-0 transition-colors ${
          readerSettings.theme === 'night' ? 'border-slate-800 bg-slate-950/40' : 'border-[#E8DEC8]/80 bg-white/40'
        }`}>
          
          {/* Story title & age */}
          <div className="min-w-0 flex items-center gap-2">
            <span className="font-naskh-story text-lg md:text-xl font-bold truncate">
              {story.title}
            </span>
            <span className="text-xs opacity-60 hidden sm:inline">
              · {ageInfo?.label}
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            
            {/* Bookmark button */}
            <button
              onClick={() => onToggleSave(story.id)}
              className={`p-2 rounded-lg transition-colors ${
                readerSettings.theme === 'night'
                  ? 'hover:bg-slate-800 text-slate-300'
                  : 'hover:bg-amber-100/70 text-stone-700'
              }`}
              title={isSaved ? 'محفوظ في رفّ العائلة' : 'إضافة إلى رفّ العائلة'}
            >
              {isSaved ? (
                <BookmarkCheck className="w-4 h-4 text-amber-500 fill-amber-500" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>

            {/* Settings button */}
            <button
              onClick={() => setSettingsOpen(!settingsOpen)}
              className={`p-2 rounded-lg transition-colors ${
                readerSettings.theme === 'night'
                  ? 'hover:bg-slate-800 text-slate-300'
                  : 'hover:bg-amber-100/70 text-stone-700'
              }`}
              title="إعدادات القراءة (الخطوط، الوضع الليلي، أصوات السكينة)"
            >
              <Settings2 className="w-4 h-4" />
            </button>

            {/* Close button */}
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                readerSettings.theme === 'night'
                  ? 'hover:bg-slate-800 text-slate-300'
                  : 'hover:bg-amber-100/70 text-stone-700'
              }`}
              title="إغلاق القصة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

        </div>

        {/* Developer Narrated Audio Bar (If story has narrated audio URL) */}
        {story.hasAudio && story.audioUrl && (
          <div className={`px-4 md:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 text-xs transition-colors ${
            readerSettings.theme === 'night' ? 'bg-indigo-950/60 border-slate-800 text-indigo-100' : 'bg-amber-100/70 border-amber-200 text-amber-950'
          }`}>
            <div className="flex items-center gap-2">
              <button
                onClick={togglePlayAudio}
                className="w-8 h-8 rounded-full bg-amber-800 hover:bg-amber-900 text-white flex items-center justify-center shadow-xs transition-transform active:scale-95"
              >
                {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 mr-0.5" />}
              </button>
              <span className="font-bold flex items-center gap-1">
                <Headphones className="w-3.5 h-3.5" />
                <span>التسجيل الصوتي المروي بصوت المطور</span>
              </span>
            </div>

            {/* Timeline scrubber */}
            <div className="flex-1 max-w-xs flex items-center gap-2">
              <span className="text-[10px] tabular-nums">{formatSeconds(currentTime)}</span>
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="w-full accent-amber-700 cursor-pointer"
              />
              <span className="text-[10px] tabular-nums">{formatSeconds(duration)}</span>
            </div>

            {/* Speed toggle */}
            <div className="flex items-center gap-1">
              {[0.75, 1.0, 1.25].map(rate => (
                <button
                  key={rate}
                  onClick={() => handleSpeedChange(rate)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    readerSettings.playbackSpeed === rate 
                      ? 'bg-amber-800 text-white' 
                      : 'bg-white/60 text-stone-800 hover:bg-white'
                  }`}
                >
                  {rate === 0.75 ? '٠.٧٥x' : rate === 1.0 ? '١x' : '١.٢٥x'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Collapsible Reader Customization Panel */}
        {settingsOpen && (
          <div className={`p-4 border-b space-y-4 text-xs transition-colors ${
            readerSettings.theme === 'night' ? 'bg-slate-950/80 border-slate-800' : 'bg-[#FAF4E6] border-[#E8DEC8]'
          }`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Theme Selector */}
              <div className="space-y-1.5">
                <span className="font-bold uppercase tracking-wider opacity-70">
                  أجواء القراءة
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setReaderSettings(s => ({ ...s, theme: 'parchment' }))}
                    className={`flex-1 py-1.5 px-2 rounded-md border text-center transition-colors font-semibold ${
                      readerSettings.theme === 'parchment' ? 'bg-amber-700 text-white font-bold' : 'bg-white/60 text-stone-800'
                    }`}
                  >
                    ورق دافئ
                  </button>
                  <button
                    onClick={() => setReaderSettings(s => ({ ...s, theme: 'night' }))}
                    className={`flex-1 py-1.5 px-2 rounded-md border text-center transition-colors font-semibold ${
                      readerSettings.theme === 'night' ? 'bg-indigo-600 text-white font-bold' : 'bg-white/60 text-stone-800'
                    }`}
                  >
                    ليلي هادئ
                  </button>
                  <button
                    onClick={() => setReaderSettings(s => ({ ...s, theme: 'day' }))}
                    className={`flex-1 py-1.5 px-2 rounded-md border text-center transition-colors font-semibold ${
                      readerSettings.theme === 'day' ? 'bg-amber-800 text-white font-bold' : 'bg-white/60 text-stone-800'
                    }`}
                  >
                    نهاري
                  </button>
                </div>
              </div>

              {/* Font Size */}
              <div className="space-y-1.5">
                <span className="font-bold uppercase tracking-wider opacity-70">
                  حجم الخط (للقراءة مع الطفل)
                </span>
                <div className="flex gap-1">
                  {(['sm', 'md', 'lg', 'xl'] as const).map(size => (
                    <button
                      key={size}
                      onClick={() => setReaderSettings(s => ({ ...s, fontSize: size }))}
                      className={`flex-1 py-1.5 px-2 rounded-md border text-center transition-colors font-semibold ${
                        readerSettings.fontSize === size
                          ? 'bg-amber-800 text-white font-bold'
                          : 'bg-white/60 text-stone-800'
                      }`}
                    >
                      {size === 'sm' ? 'أ' : size === 'md' ? 'أ+' : size === 'lg' ? 'أ++' : 'أكبر'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Family */}
              <div className="space-y-1.5">
                <span className="font-bold uppercase tracking-wider opacity-70">
                  نوع الخط
                </span>
                <select
                  value={readerSettings.fontFamily}
                  onChange={(e) => setReaderSettings(s => ({ ...s, fontFamily: e.target.value as any }))}
                  className="w-full py-1.5 px-2.5 rounded-md border bg-white/70 text-stone-800 focus:outline-none font-semibold"
                >
                  <option value="naskh">خط النسخ التراثي (Amiri)</option>
                  <option value="cairo">خط القاهرة المتزن (Cairo)</option>
                  <option value="tajawal">خط تجوال الواضح (Tajawal)</option>
                </select>
              </div>

              {/* Ambient Bedtime Sound */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider opacity-70">
                    أصوات السكينة الهادئة
                  </span>
                  <span className="text-[10px] opacity-60">
                    {Math.round(readerSettings.ambientVolume * 100)}%
                  </span>
                </div>
                <select
                  value={readerSettings.ambientSound}
                  onChange={(e) => handleAmbientChange(e.target.value)}
                  className="w-full py-1.5 px-2.5 rounded-md border bg-white/70 text-stone-800 focus:outline-none font-semibold"
                >
                  <option value="none">كتم أصوات الخلفية</option>
                  <option value="starlight">✨ نغمات النجوم الهادئة</option>
                  <option value="rain">🌧️ صوت المطر الليلي اللطيف</option>
                  <option value="campfire">🔥 دفء موقد النار</option>
                  <option value="forest">🌲 نسيم أشجار الغابة</option>
                  <option value="musicbox">🎶 صندوق الموسيقى الكلاسيكي</option>
                </select>
              </div>

            </div>
          </div>
        )}

        {/* Story Reading Canvas Area */}
        <div className="flex-1 overflow-y-auto px-6 md:px-14 py-8 flex flex-col justify-center">
          
          {!isLastPage && currentPage ? (
            <div className="max-w-2xl mx-auto w-full space-y-6">
              
              {/* Page illustration if provided */}
              {currentPage.illustration && (
                <div className="aspect-[16/9] rounded-2xl overflow-hidden shadow-sm border border-stone-200/50">
                  <img
                    src={currentPage.illustration}
                    alt={`رسم توضيحي للصفحة ${currentPage.pageNumber}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Story text */}
              <div className={`${fontClasses} ${fontSizeClasses} transition-all`}>
                <p>{currentPage.text}</p>
              </div>

              {/* Thoughtful Parent's Whisper Prompt */}
              {currentPage.parentPrompt && (
                <div className={`p-4 rounded-xl border mt-8 transition-colors ${
                  readerSettings.theme === 'night' 
                    ? 'bg-indigo-950/40 border-indigo-900/60 text-indigo-200' 
                    : 'bg-amber-50/90 border-amber-200/70 text-amber-950'
                }`}>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider mb-1 text-amber-800 dark:text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>همسة دافئة للوالدين أثناء القراءة</span>
                  </div>
                  <p className="text-xs md:text-sm italic leading-relaxed">
                    "{currentPage.parentPrompt}"
                  </p>
                </div>
              )}

            </div>
          ) : (
            /* Discussion Corner & The End */
            <div className="max-w-2xl mx-auto w-full space-y-8 text-center py-4">
              
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>اكتملت الحكاية</span>
                </div>
                
                <h2 className="font-naskh-story text-3xl md:text-4xl font-bold">
                  تمّت الحكاية بحمد الله
                </h2>
                
                <p className="text-sm md:text-base opacity-80 max-w-lg mx-auto">
                  لحظة هادئة لتبادل الحديث مع طفلك واستخلاص العبرة الجميلة معاً.
                </p>
              </div>

              {/* Discussion Corner Questions */}
              {story.discussionQuestions && story.discussionQuestions.length > 0 && (
                <div className={`p-6 rounded-2xl border text-right space-y-4 shadow-sm ${surfaceClasses}`}>
                  <div className="flex items-center gap-2">
                    <MessageCircleQuestion className="w-5 h-5 text-amber-800" />
                    <h3 className="font-naskh-story text-lg font-bold">
                      زاوية الحوار والتأمل بين الوالدين والطفل
                    </h3>
                  </div>

                  <ul className="space-y-3 text-sm md:text-base">
                    {story.discussionQuestions.map((q, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Values reflected */}
              {story.values && story.values.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs uppercase tracking-wider opacity-60 font-bold">
                    القيم الأخلاقية المغروسة في هذه القصة
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {story.values.map((val, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-lg bg-amber-200/50 text-amber-950 text-xs font-bold border border-amber-300/40"
                      >
                        {val}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Restart or finish */}
              <div className="flex justify-center gap-3 pt-4">
                <button
                  onClick={() => setCurrentPageIndex(0)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-800 text-white hover:bg-amber-900 transition-colors shadow-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>قراءة مجدداً</span>
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-stone-200 text-stone-800 hover:bg-stone-300 transition-colors"
                >
                  العودة إلى رفّ القصص
                </button>
              </div>

            </div>
          )}

        </div>

        {/* Bottom Pagination & Navigation Controls */}
        <div className={`px-4 md:px-8 py-3.5 border-t flex items-center justify-between gap-4 shrink-0 transition-colors ${
          readerSettings.theme === 'night' ? 'border-slate-800 bg-slate-950/40' : 'border-[#E8DEC8]/80 bg-white/40'
        }`}>
          
          {/* Previous Page (In RTL: right arrow goes back) */}
          <button
            onClick={() => setCurrentPageIndex(prev => Math.max(0, prev - 1))}
            disabled={currentPageIndex === 0}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg hover:bg-amber-100/60 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
            <span className="hidden sm:inline">السابق</span>
          </button>

          {/* Progress Indicator */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium opacity-70 tabular-nums">
              {currentPageIndex < totalPages ? `صفحة ${currentPageIndex + 1} من ${totalPages}` : 'زاوية الحوار'}
            </span>
            <div className="hidden sm:block w-32 h-1.5 bg-stone-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-600 transition-all duration-300"
                style={{ width: `${((currentPageIndex + 1) / (totalPages + 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* Next Page (In RTL: left arrow goes forward) */}
          <button
            onClick={() => setCurrentPageIndex(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPageIndex === totalPages}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-amber-800 text-white hover:bg-amber-900 disabled:opacity-30 disabled:pointer-events-none transition-colors shadow-xs"
          >
            <span>{currentPageIndex === totalPages - 1 ? 'زاوية الحوار' : 'التالي'}</span>
            <ChevronLeft className="w-4 h-4" />
          </button>

        </div>

      </div>

    </div>
  );
};
