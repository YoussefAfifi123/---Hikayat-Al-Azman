import React, { useState } from 'react';
import { Download, Share, PlusSquare, X, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstalled, isIOS, canInstallNatively, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState<boolean>(false);

  if (isInstalled) return null;
  if (!canInstallNatively && !isIOS) return null;

  const handleClick = async () => {
    if (canInstallNatively) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors border bg-amber-100/90 text-amber-950 border-amber-300 hover:bg-amber-200 dark:bg-amber-900/35 dark:text-amber-200 dark:border-amber-700/60 dark:hover:bg-amber-900/55"
        title="تثبيت التطبيق على الهاتف للقراءة دون إنترنت"
      >
        <Download className="w-3.5 h-3.5 text-amber-800 dark:text-amber-300 shrink-0" />
        <span>تثبيت التطبيق</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border p-5 space-y-4 text-right shadow-2xl bg-[#FAF7F2] border-[#E8DEC8] text-stone-900 dark:bg-[#1E1814] dark:border-[#382D24] dark:text-[#F5EFE6]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-amber-700 dark:text-amber-400" />
                <h3 className="font-naskh-story text-lg font-bold">
                  تثبيت حكايات الأزمان على الآيفون
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 rounded-lg text-stone-500 hover:text-stone-800 dark:text-[#C8B8A2] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-600 dark:text-[#C8B8A2] leading-relaxed">
              لتثبيت المكتبة على شاشة هاتفك والوصول للقصص المحفوظة حتى عند انقطاع الإنترنت:
            </p>

            <ol className="space-y-3 text-xs leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200 flex items-center justify-center font-bold shrink-0">
                  ١
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  <span>اضغط على زر المشاركة</span>
                  <Share className="w-4 h-4 text-amber-700 dark:text-amber-400 inline" />
                  <span>في شريط متصفح سفاري بالأسفل.</span>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200 flex items-center justify-center font-bold shrink-0">
                  ٢
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  <span>اختر</span>
                  <PlusSquare className="w-4 h-4 text-amber-700 dark:text-amber-400 inline" />
                  <strong className="text-amber-950 dark:text-amber-200">إضافة إلى الشاشة الرئيسية</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200 flex items-center justify-center font-bold shrink-0">
                  ٣
                </span>
                <span>اضغط «إضافة» في الأعلى لتفتح المكتبة كالتطبيقات تماماً.</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-amber-900 text-white hover:bg-amber-950 dark:bg-amber-700 dark:hover:bg-amber-600 transition-colors"
            >
              فهمت، شكراً
            </button>
          </div>
        </div>
      )}
    </>
  );
};
