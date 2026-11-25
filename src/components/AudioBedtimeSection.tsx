import React, { useState } from 'react';
import { Story } from '../types/story';
import { ambientEngine } from '../utils/audioEngine';
import { 
  Volume2, 
  Moon, 
  Sparkles, 
  CloudRain, 
  Flame, 
  Trees, 
  Music,
  Headphones
} from 'lucide-react';

interface AudioBedtimeSectionProps {
  bedtimeStories: Story[];
  onOpenStory: (story: Story) => void;
  onOpenAuthorStudio: () => void;
}

export const AudioBedtimeSection: React.FC<AudioBedtimeSectionProps> = ({
  bedtimeStories,
  onOpenStory,
  onOpenAuthorStudio,
}) => {
  const [activeAmbient, setActiveAmbient] = useState<string>('none');
  const [ambientVolume, setAmbientVolume] = useState<number>(0.4);

  const ambientOptions = [
    { id: 'starlight', label: 'ألحان النجوم', icon: Sparkles, desc: 'نغمات سكينة مهدئة للأعصاب' },
    { id: 'rain', label: 'مطر لطيف', icon: CloudRain, desc: 'حفيف قطرات الماء على أوراق الشجر' },
    { id: 'campfire', label: 'موقد دافئ', icon: Flame, desc: 'دفء الخشب الهادئ' },
    { id: 'forest', label: 'نسيم الغابة', icon: Trees, desc: 'حفيف الريح بين الأغصان' },
    { id: 'musicbox', label: 'صندوق الموسيقى', icon: Music, desc: 'لحن كلاسيكي لنوم هانئ' },
  ];

  const handleToggleAmbient = (soundId: string) => {
    if (activeAmbient === soundId) {
      ambientEngine.stop();
      setActiveAmbient('none');
    } else {
      ambientEngine.play(soundId, ambientVolume);
      setActiveAmbient(soundId);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setAmbientVolume(newVol);
    ambientEngine.setVolume(newVol);
  };

  return (
    <section className="bg-gradient-to-br from-[#231A14] via-[#1B1410] to-[#120E0B] text-[#F5EFE6] rounded-3xl p-6 md:p-10 border border-[#3E3024] shadow-xl space-y-8 text-right">
      
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
          <Moon className="w-4 h-4 text-amber-300" />
          <span>أجواء ما قبل النوم والتسجيلات المسموعة</span>
        </div>
        <h2 className="font-naskh-story text-2xl md:text-3xl font-bold text-[#FAF4EC]">
          أصوات السكينة الطبيعية لمرافقة قراءة الآباء لأبنائهم.
        </h2>
        <p className="text-xs sm:text-sm md:text-base text-[#D6C7B2] leading-relaxed">
          يمكن للوالدين تشغيل خلفية صوتية هادئة بلمسة واحدة أثناء القراءة في غرفة مظلمة لتهيئة الصغار لنوم عميق، مع إمكانية تشغيل التسجيل الصوتي المروي بصوت المطور.
        </p>
      </div>

      {/* Ambient Sound Controller Deck */}
      <div className="bg-white/5 border border-amber-200/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-200">
            <Volume2 className="w-4 h-4 text-amber-300" />
            <span>مُولّد أصوات السكينة والخلفية الهادئة (يعمل دون إنترنت)</span>
          </div>

          {activeAmbient !== 'none' && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#D6C7B2]">درجة الصوت:</span>
              <input
                type="range"
                min="0.05"
                max="1"
                step="0.05"
                value={ambientVolume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-24 accent-amber-400 cursor-pointer"
              />
              <button
                onClick={() => {
                  ambientEngine.stop();
                  setActiveAmbient('none');
                }}
                className="text-xs text-rose-300 hover:text-rose-200 underline font-bold"
              >
                كتم
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {ambientOptions.map((opt) => {
            const Icon = opt.icon;
            const isActive = activeAmbient === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => handleToggleAmbient(opt.id)}
                className={`p-3.5 rounded-xl border text-right transition-all flex flex-col justify-between ${
                  isActive
                    ? 'bg-amber-500/20 border-amber-400/80 text-white shadow-xs ring-1 ring-amber-400/50'
                    : 'bg-white/5 border-amber-200/10 text-[#E5D7C3] hover:bg-white/10 hover:border-amber-300/30'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-amber-300' : 'text-amber-400/70'}`} />
                  {isActive && (
                    <span className="text-[10px] font-bold text-amber-300">يعمل</span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold truncate">{opt.label}</div>
                  <div className="text-[10px] text-[#B8A791] truncate">{opt.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bedtime Stories Carousel / Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-naskh-story text-lg font-bold text-[#FAF4EC]">
            قصص السكينة وما قبل النوم
          </h3>
          <span className="text-xs text-[#B8A791]">
            إيقاع هادئ يريح البال
          </span>
        </div>

        {bedtimeStories.length === 0 ? (
          <div className="bg-white/5 border border-amber-200/10 rounded-2xl p-6 text-center space-y-2">
            <p className="text-xs text-[#D6C7B2]">
              لم تُنشر قصص في تصنيف ما قبل النوم بعد. يمكنك نشر أول قصة مهدئة من استوديو المؤلّف.
            </p>
            <button
              onClick={onOpenAuthorStudio}
              className="text-xs text-amber-300 hover:text-amber-200 underline font-bold"
            >
              افتح استوديو المؤلّف لنشر قصة نوم
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bedtimeStories.slice(0, 3).map((story) => (
              <div
                key={story.id}
                onClick={() => onOpenStory(story)}
                className="bg-white/5 border border-amber-200/10 rounded-2xl p-4 hover:bg-white/10 hover:border-amber-400/50 transition-all cursor-pointer group flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="text-[11px] text-amber-300 font-bold">
                    المرحلة {story.ageRange} · {story.readingTimeMinutes} دقيقة
                  </div>
                  <h4 className="font-naskh-story text-base font-bold text-white group-hover:text-amber-200 transition-colors line-clamp-1">
                    {story.title}
                  </h4>
                  <p className="text-xs text-[#D6C7B2] line-clamp-2 leading-relaxed">
                    {story.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-amber-200/10 flex items-center justify-between text-xs font-bold text-amber-300">
                  <span className="flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5" />
                    <span>{story.hasAudio ? 'استمع للتسجيل الصوتي' : 'قراءة القصة'}</span>
                  </span>
                  <span className="text-white/60 group-hover:-translate-x-1 transition-transform">
                    ←
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </section>
  );
};
