import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Story, StoryPage, ReaderSettings } from '../types/story';
import { ARABIC_AGE_RANGES } from '../data/storyTaxonomy';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  RotateCcw,
  Settings2,
  Sparkles,
  MessageCircleQuestion,
  Bookmark,
  BookmarkCheck,
  Headphones,
  CloudDownload,
} from 'lucide-react';
import { ambientEngine } from '../utils/audioEngine';
import { saveReadingProgress } from '../utils/readingProgress';
import { ensureStoryCachedOffline, resolveOfflinePlayableAudio } from '../utils/offlineMedia';

interface StoryReaderModalProps {
  story: Story;
  initialPageIndex?: number;
  initialAudioTime?: number;
  isDarkMode?: boolean;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (storyId: string) => void;
  onProgressChange?: () => void;
}

const READER_SETTINGS_KEY = 'hikayat_reader_settings_v1';

function loadReaderSettings(isDarkMode: boolean): ReaderSettings {
  const defaultTheme: ReaderSettings['theme'] = isDarkMode ? 'night' : 'parchment';
  try {
    const raw = localStorage.getItem(READER_SETTINGS_KEY);
    if (!raw) {
      return {
        theme: defaultTheme,
        fontSize: 'lg',
        fontFamily: 'naskh',
        ambientSound: 'starlight',
        ambientVolume: 0.35,
        playbackSpeed: 1.0,
      };
    }
    const parsed = JSON.parse(raw);
    return {
      theme: parsed.theme || defaultTheme,
      fontSize: parsed.fontSize || 'lg',
      fontFamily: parsed.fontFamily || 'naskh',
      ambientSound: parsed.ambientSound ?? 'starlight',
      ambientVolume: typeof parsed.ambientVolume === 'number' ? parsed.ambientVolume : 0.35,
      playbackSpeed: typeof parsed.playbackSpeed === 'number' ? parsed.playbackSpeed : 1.0,
    };
  } catch {
    return {
      theme: defaultTheme,
      fontSize: 'lg',
      fontFamily: 'naskh',
      ambientSound: 'starlight',
      ambientVolume: 0.35,
      playbackSpeed: 1.0,
    };
  }
}

export const StoryReaderModal: React.FC<StoryReaderModalProps> = ({
  story,
  initialPageIndex = 0,
  initialAudioTime = 0,
  isDarkMode = true,
  onClose,
  isSaved,
  onToggleSave,
  onProgressChange,
}) => {
  const totalPages = story.pages.length;
  const safeInitialPage = Math.max(0, Math.min(initialPageIndex, totalPages));

  const [currentPageIndex, setCurrentPageIndex] = useState<number>(safeInitialPage);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(() =>
    loadReaderSettings(isDarkMode)
  );

  // Audio player state & offline cache state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSavedAudioRef = useRef<number>(0);
  const hasRestoredAudioTimeRef = useRef<boolean>(false);

  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(initialAudioTime || 0);
  const [duration, setDuration] = useState<number>(0);
  const [resolvedAudioSrc, setResolvedAudioSrc] = useState<string>(story.audioUrl || '');
  const [isCachedOffline, setIsCachedOffline] = useState<boolean>(false);
  const [pageImageFailed, setPageImageFailed] = useState<boolean>(false);

  const isLastPage = currentPageIndex === totalPages;
  const currentPage: StoryPage | undefined = story.pages[currentPageIndex];
  const ageInfo = ARABIC_AGE_RANGES.find((a) => a.id === story.ageRange);

  useEffect(() => {
    setPageImageFailed(false);
  }, [currentPageIndex, currentPage?.illustration]);

  // Persist reader settings
  useEffect(() => {
    try {
      localStorage.setItem(READER_SETTINGS_KEY, JSON.stringify(readerSettings));
    } catch {
      // ignore
    }
  }, [readerSettings]);

  // Cache story media (covers, illustrations, audio) for offline playback
  useEffect(() => {
    let active = true;
    let revokeAudioUrl: () => void = () => {};

    ensureStoryCachedOffline(story).then((ok) => {
      if (active && ok) {
        setIsCachedOffline(true);
      }
    });

    if (story.audioUrl) {
      resolveOfflinePlayableAudio(story.audioUrl).then(({ src, revoke, fromCache }) => {
        if (!active) {
          revoke();
          return;
        }
        revokeAudioUrl = revoke;
        setResolvedAudioSrc(src);
        if (fromCache) {
          setIsCachedOffline(true);
        }
      });
    }

    return () => {
      active = false;
      revokeAudioUrl();
    };
  }, [story]);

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

  // Save reading progress on page changes
  const persistProgress = useCallback(
    (pageIdx: number, audioSec: number) => {
      saveReadingProgress({
        storyId: story.id,
        pageIndex: pageIdx,
        totalPages,
        audioTime: audioSec,
      });
      onProgressChange?.();
    },
    [story.id, totalPages, onProgressChange]
  );

  useEffect(() => {
    persistProgress(currentPageIndex, audioRef.current?.currentTime || currentTime);
  }, [currentPageIndex, persistProgress]);

  const handleClose = useCallback(() => {
    persistProgress(currentPageIndex, audioRef.current?.currentTime || currentTime);
    onClose();
  }, [currentPageIndex, currentTime, persistProgress, onClose]);

  const handleAmbientChange = (soundId: string) => {
    setReaderSettings((prev) => ({ ...prev, ambientSound: soundId }));
    if (soundId === 'none') {
      ambientEngine.stop();
    } else {
      ambientEngine.play(soundId, readerSettings.ambientVolume);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === ' ') {
        if (currentPageIndex < totalPages) {
          e.preventDefault();
          setCurrentPageIndex((prev) => prev + 1);
        }
      } else if (e.key === 'ArrowRight') {
        if (currentPageIndex > 0) {
          e.preventDefault();
          setCurrentPageIndex((prev) => prev - 1);
        }
      } else if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPageIndex, totalPages, handleClose]);

  // Audio narration controls
  const togglePlayAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
      persistProgress(currentPageIndex, audioRef.current.currentTime);
    } else {
      audioRef.current.playbackRate = readerSettings.playbackSpeed;
      audioRef.current
        .play()
        .then(() => {
          setIsPlayingAudio(true);
        })
        .catch((err) => {
          console.warn('Audio play notice:', err);
        });
    }
  };

  const handleSpeedChange = (speed: number) => {
    setReaderSettings((s) => ({ ...s, playbackSpeed: speed }));
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration || 0);
    audioRef.current.playbackRate = readerSettings.playbackSpeed;
    if (
      !hasRestoredAudioTimeRef.current &&
      initialAudioTime > 0 &&
      initialAudioTime < (audioRef.current.duration || Infinity)
    ) {
      audioRef.current.currentTime = initialAudioTime;
      setCurrentTime(initialAudioTime);
      hasRestoredAudioTimeRef.current = true;
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const t = audioRef.current.currentTime;
    setCurrentTime(t);
    setDuration(audioRef.current.duration || 0);

    if (Math.abs(t - lastSavedAudioRef.current) >= 2) {
      lastSavedAudioRef.current = t;
      persistProgress(currentPageIndex, t);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = targetTime;
      setCurrentTime(targetTime);
      persistProgress(currentPageIndex, targetTime);
    }
  };

  const formatSeconds = (sec: number) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Warm Bedroom Themes
  const themeClasses = {
    day: 'bg-[#FDFBF7] text-stone-900 border-[#E8DEC8]',
    night: 'bg-[#16120F] text-[#F2E9DC] border-[#352B22]',
    parchment: 'bg-[#F5EEDC] text-amber-950 border-[#DECEB0]',
  }[readerSettings.theme];

  const surfaceClasses = {
    day: 'bg-white/80 border-stone-200 text-stone-900',
    night: 'bg-[#211B16]/90 border-[#382D24] text-[#F2E9DC]',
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

  const isNight = readerSettings.theme === 'night';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6 bg-stone-950/75 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Audio element using offline cached Blob URL when available */}
      {story.audioUrl && (
        <audio
          ref={audioRef}
          src={resolvedAudioSrc || story.audioUrl}
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => setIsPlayingAudio(false)}
        />
      )}

      <div className={`w-full h-full md:max-w-4xl md:max-h-[92vh] md:rounded-3xl border shadow-2xl flex flex-col overflow-hidden transition-colors duration-300 ${themeClasses}`}>
        
        {/* Top Header of Reader */}
        <div
          className={`px-4 md:px-6 py-3.5 border-b flex items-center justify-between gap-4 shrink-0 transition-colors ${
            isNight ? 'border-[#352B22] bg-[#120E0C]/80' : 'border-[#E8DEC8]/80 bg-white/40'
          }`}
        >
          
          {/* Story title & age & offline badge */}
          <div className="min-w-0 flex items-center gap-2 flex-wrap">
            <span className="font-naskh-story text-lg md:text-xl font-bold truncate">
              {story.title}
            </span>
            <span className="text-xs opacity-65 hidden sm:inline">
              · {ageInfo?.label}
            </span>
            {isCachedOffline && (
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                  isNight ? 'bg-emerald-950/60 text-emerald-300' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                <CloudDownload className="w-3 h-3" />
                <span className="hidden sm:inline">متاحة دون إنترنت</span>
              </span>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onToggleSave(story.id)}
              className={`p-2 rounded-lg transition-colors ${
                isNight
                  ? 'hover:bg-[#2A221B] text-[#D6C7B2]'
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

            <button
              onClick={() => setSettingsOpen(!settingsOpen)}
              className={`p-2 rounded-lg transition-colors ${
                isNight
                  ? 'hover:bg-[#2A221B] text-[#D6C7B2]'
                  : 'hover:bg-amber-100/70 text-stone-700'
              }`}
              title="إعدادات القراءة (الخطوط، الوضع الليلي الدافئ، أصوات السكينة)"
            >
              <Settings2 className="w-4 h-4" />
            </button>

            <button
              onClick={handleClose}
              className={`p-2 rounded-lg transition-colors ${
                isNight
                  ? 'hover:bg-[#2A221B] text-[#D6C7B2]'
                  : 'hover:bg-amber-100/70 text-stone-700'
              }`}
              title="إغلاق القصة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

        </div>

        {/* Developer Narrated Audio Bar */}
        {story.hasAudio && story.audioUrl && (
          <div
            className={`px-4 md:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 text-xs transition-colors ${
              isNight
                ? 'bg-[#221A13] border-[#382D24] text-amber-100'
                : 'bg-amber-100/70 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-center gap-2">
              <button
                onClick={togglePlayAudio}
                className="w-8 h-8 rounded-full bg-amber-700 hover:bg-amber-600 text-white flex items-center justify-center shadow-xs transition-transform active:scale-95"
              >
                {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 mr-0.5" />}
              </button>
              <span className="font-bold flex items-center gap-1">
                <Headphones className="w-3.5 h-3.5 text-amber-500" />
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
                className="w-full accent-amber-600 cursor-pointer"
              />
              <span className="text-[10px] tabular-nums">{formatSeconds(duration)}</span>
            </div>

            {/* Speed toggle */}
            <div className="flex items-center gap-1">
              {[0.75, 1.0, 1.25].map((rate) => (
                <button
                  key={rate}
                  onClick={() => handleSpeedChange(rate)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    readerSettings.playbackSpeed === rate
                      ? 'bg-amber-700 text-white'
                      : isNight
                      ? 'bg-[#2E241C] text-[#D6C7B2] hover:bg-[#3A2E24]'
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
          <div
            className={`p-4 border-b space-y-4 text-xs transition-colors ${
              isNight ? 'bg-[#1C1612] border-[#352B22]' : 'bg-[#FAF4E6] border-[#E8DEC8]'
            }`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Theme Selector */}
              <div className="space-y-1.5">
                <span className="font-bold uppercase tracking-wider opacity-70">
                  أجواء القراءة
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setReaderSettings((s) => ({ ...s, theme: 'night' }))}
                    className={`flex-1 py-1.5 px-2 rounded-md border text-center transition-colors font-semibold ${
                      readerSettings.theme === 'night'
                        ? 'bg-amber-700 border-amber-600 text-white font-bold'
                        : isNight
                        ? 'bg-[#2A221B] border-[#3E3228] text-[#D6C7B2]'
                        : 'bg-white/60 border-stone-200 text-stone-800'
                    }`}
                  >
                    ليلي دافئ
                  </button>
                  <button
                    onClick={() => setReaderSettings((s) => ({ ...s, theme: 'parchment' }))}
                    className={`flex-1 py-1.5 px-2 rounded-md border text-center transition-colors font-semibold ${
                      readerSettings.theme === 'parchment'
                        ? 'bg-amber-700 border-amber-600 text-white font-bold'
                        : isNight
                        ? 'bg-[#2A221B] border-[#3E3228] text-[#D6C7B2]'
                        : 'bg-white/60 border-stone-200 text-stone-800'
                    }`}
                  >
                    ورق دافئ
                  </button>
                  <button
                    onClick={() => setReaderSettings((s) => ({ ...s, theme: 'day' }))}
                    className={`flex-1 py-1.5 px-2 rounded-md border text-center transition-colors font-semibold ${
                      readerSettings.theme === 'day'
                        ? 'bg-amber-800 border-amber-700 text-white font-bold'
                        : isNight
                        ? 'bg-[#2A221B] border-[#3E3228] text-[#D6C7B2]'
                        : 'bg-white/60 border-stone-200 text-stone-800'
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
                  {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => setReaderSettings((s) => ({ ...s, fontSize: size }))}
                      className={`flex-1 py-1.5 px-2 rounded-md border text-center transition-colors font-semibold ${
                        readerSettings.fontSize === size
                          ? 'bg-amber-700 border-amber-600 text-white font-bold'
                          : isNight
                          ? 'bg-[#2A221B] border-[#3E3228] text-[#D6C7B2]'
                          : 'bg-white/60 border-stone-200 text-stone-800'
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
                  onChange={(e) =>
                    setReaderSettings((s) => ({
                      ...s,
                      fontFamily: e.target.value as ReaderSettings['fontFamily'],
                    }))
                  }
                  className={`w-full py-1.5 px-2.5 rounded-md border focus:outline-none font-semibold ${
                    isNight
                      ? 'bg-[#2A221B] border-[#3E3228] text-[#F2E9DC]'
                      : 'bg-white/70 border-stone-200 text-stone-800'
                  }`}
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
                  className={`w-full py-1.5 px-2.5 rounded-md border focus:outline-none font-semibold ${
                    isNight
                      ? 'bg-[#2A221B] border-[#3E3228] text-[#F2E9DC]'
                      : 'bg-white/70 border-stone-200 text-stone-800'
                  }`}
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
        <div className="flex-1 overflow-y-auto px-5 md:px-14 py-6 md:py-8 flex flex-col">
          
          {!isLastPage && currentPage ? (
            <div className="max-w-2xl mx-auto my-auto w-full space-y-6">
              
              {/* Page illustration if provided (uncropped full view) */}
              {currentPage.illustration && !pageImageFailed && (
                <div
                  className={`rounded-2xl overflow-hidden shadow-sm border p-2 flex items-center justify-center ${
                    isNight
                      ? 'bg-[#120E0C]/80 border-[#382D24]'
                      : 'bg-white/60 border-stone-200/60'
                  }`}
                >
                  <img
                    key={currentPage.illustration}
                    src={currentPage.illustration}
                    alt={`رسم توضيحي للصفحة ${currentPage.pageNumber}`}
                    referrerPolicy="no-referrer"
                    className="w-auto max-w-full max-h-[46vh] md:max-h-[52vh] h-auto object-contain rounded-xl"
                    onError={() => setPageImageFailed(true)}
                  />
                </div>
              )}

              {/* Story text */}
              <div className={`${fontClasses} ${fontSizeClasses} transition-all`}>
                <p>{currentPage.text}</p>
              </div>

              {/* Thoughtful Parent's Whisper Prompt */}
              {currentPage.parentPrompt && (
                <div
                  className={`p-4 rounded-xl border mt-8 transition-colors ${
                    isNight
                      ? 'bg-[#231B14] border-amber-800/40 text-amber-100'
                      : 'bg-amber-50/90 border-amber-200/70 text-amber-950'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider mb-1 ${
                      isNight ? 'text-amber-300' : 'text-amber-800'
                    }`}
                  >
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
            <div className="max-w-2xl mx-auto my-auto w-full space-y-8 text-center py-4">
              
              <div className="space-y-3">
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${
                    isNight ? 'bg-amber-900/45 text-amber-200' : 'bg-amber-100 text-amber-900'
                  }`}
                >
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
                    <MessageCircleQuestion className={`w-5 h-5 ${isNight ? 'text-amber-400' : 'text-amber-800'}`} />
                    <h3 className="font-naskh-story text-lg font-bold">
                      زاوية الحوار والتأمل بين الوالدين والطفل
                    </h3>
                  </div>

                  <ul className="space-y-3 text-sm md:text-base">
                    {story.discussionQuestions.map((q, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            isNight ? 'bg-amber-900/50 text-amber-200' : 'bg-amber-100 text-amber-900'
                          }`}
                        >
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
                        className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                          isNight
                            ? 'bg-amber-900/30 text-amber-200 border-amber-700/40'
                            : 'bg-amber-200/50 text-amber-950 border-amber-300/40'
                        }`}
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
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-800 text-white hover:bg-amber-700 transition-colors shadow-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>قراءة مجدداً</span>
                </button>
                <button
                  onClick={handleClose}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    isNight
                      ? 'bg-[#2A221B] text-[#F2E9DC] hover:bg-[#362B22]'
                      : 'bg-stone-200 text-stone-800 hover:bg-stone-300'
                  }`}
                >
                  العودة إلى رفّ القصص
                </button>
              </div>

            </div>
          )}

        </div>

        {/* Bottom Pagination & Navigation Controls */}
        <div
          className={`px-4 md:px-8 py-3.5 border-t flex items-center justify-between gap-4 shrink-0 transition-colors ${
            isNight ? 'border-[#352B22] bg-[#120E0C]/80' : 'border-[#E8DEC8]/80 bg-white/40'
          }`}
        >
          
          {/* Previous Page (In RTL: right arrow goes back) */}
          <button
            onClick={() => setCurrentPageIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentPageIndex === 0}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg hover:bg-amber-100/60 dark:hover:bg-[#2A221B] disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
            <span className="hidden sm:inline">السابق</span>
          </button>

          {/* Progress Indicator */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium opacity-75 tabular-nums">
              {currentPageIndex < totalPages
                ? `صفحة ${currentPageIndex + 1} من ${totalPages}`
                : 'زاوية الحوار'}
            </span>
            <div
              className={`hidden sm:block w-32 h-1.5 rounded-full overflow-hidden ${
                isNight ? 'bg-[#2E241C]' : 'bg-stone-200'
              }`}
            >
              <div
                className="h-full bg-amber-600 transition-all duration-300"
                style={{ width: `${((currentPageIndex + 1) / (totalPages + 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* Next Page (In RTL: left arrow goes forward) */}
          <button
            onClick={() => setCurrentPageIndex((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPageIndex === totalPages}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-amber-800 text-white hover:bg-amber-700 disabled:opacity-30 disabled:pointer-events-none transition-colors shadow-xs"
          >
            <span>{currentPageIndex === totalPages - 1 ? 'زاوية الحوار' : 'التالي'}</span>
            <ChevronLeft className="w-4 h-4" />
          </button>

        </div>

      </div>

    </div>
  );
};
