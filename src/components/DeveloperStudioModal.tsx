import React, { useState, useEffect } from 'react';
import { Story, StoryPage, AgeRangeId, GenreId } from '../types/story';
import { ARABIC_AGE_RANGES, ARABIC_GENRES } from '../data/storyTaxonomy';
import { 
  auth, 
  googleProvider, 
  testConnection 
} from '../firebase/config';
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { 
  saveStoryToDb, 
  deleteStoryFromDb 
} from '../firebase/storyRepository';
import { 
  X, 
  Feather, 
  Plus, 
  Trash2, 
  Save, 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  LogIn, 
  LogOut,
  Edit3,
  Sparkles,
  Headphones,
  Tag,
  Lock,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';

interface DeveloperStudioModalProps {
  stories: Story[];
  onClose: () => void;
  onRefreshStories: () => Promise<void>;
}

const AUTHORIZED_DEVELOPER_EMAILS = [
  'youssef.2009.sls@gmail.com',
  'youssef2010.moustafa@gmail.com'
];

export const DeveloperStudioModal: React.FC<DeveloperStudioModalProps> = ({
  stories,
  onClose,
  onRefreshStories,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'editor' | 'manage' | 'info'>('editor');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Check if developer is authenticated & authorized via Firebase Auth
  const isEmailAuthorized = Boolean(
    currentUser?.email &&
    currentUser.emailVerified &&
    AUTHORIZED_DEVELOPER_EMAILS.some(e => e.toLowerCase() === currentUser.email?.toLowerCase())
  );
  const isVerifiedDeveloper = isEmailAuthorized;

  // Story Form State
  const [storyId, setStoryId] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [ageRange, setAgeRange] = useState<AgeRangeId>('4-6');
  const [genre, setGenre] = useState<GenreId>('wisdom-heritage');
  
  // Values: Left blank by default; developer adds them dynamically
  const [storyValues, setStoryValues] = useState<string[]>([]);
  const [newValueInput, setNewValueInput] = useState<string>('');

  const [readingTimeMinutes, setReadingTimeMinutes] = useState<number>(5);
  const [coverImage, setCoverImage] = useState<string>('');
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [author, setAuthor] = useState<string>('يوسف (المطور والمؤلف)');
  const [publisherNote, setPublisherNote] = useState<string>('');
  const [readingLevel, setReadingLevel] = useState<string>('المستوى الأول · قراءة مشتركة وموجهة');
  
  const [pages, setPages] = useState<StoryPage[]>([
    {
      pageNumber: 1,
      text: '',
      parentPrompt: ''
    }
  ]);
  const [discussionQuestions, setDiscussionQuestions] = useState<string[]>([
    'ما العبرة الجميلة التي استخلصناها من هذه الحكاية؟'
  ]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user?.displayName) {
        setAuthor(user.displayName);
      }
    });
    testConnection();
    return () => unsubscribe();
  }, []);

  const handleLoginGoogle = async () => {
    setStatusMessage(null);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (
        res.user.emailVerified &&
        AUTHORIZED_DEVELOPER_EMAILS.some(e => e.toLowerCase() === res.user.email?.toLowerCase())
      ) {
        setStatusMessage({ text: 'تم التحقق من حساب المطور بنجاح. أهلاً بك يا يوسف!', type: 'success' });
      } else {
        setStatusMessage({ 
          text: `عذراً، الحساب (${res.user.email}) ليس الحساب المعتمد للمطور. النشر مقصور على حسابات المطور المعتمدة.`, 
          type: 'error' 
        });
      }
    } catch (err: any) {
      console.warn('Sign-in popup error:', err);
      const code = err?.code || '';
      if (code === 'auth/unauthorized-domain') {
        setStatusMessage({ 
          text: 'هذا النطاق (Domain) غير مضاف بعد في إعدادات Firebase Auth -> Authorized domains.', 
          type: 'error' 
        });
      } else {
        setStatusMessage({ 
          text: 'تعذر إتمام تسجيل الدخول عبر Google. تأكد من السماح للنوافذ المنبثقة وإضافة النطاق في Firebase.', 
          type: 'error' 
        });
      }
    }
  };

  const handleLockStudio = async () => {
    if (currentUser) {
      await signOut(auth);
    }
    setStatusMessage({ text: 'تم قفل استوديو المؤلّف وتسجيل الخروج بنجاح.', type: 'success' });
  };

  // Add custom value tag
  const handleAddValue = () => {
    const trimmed = newValueInput.trim();
    if (!trimmed) return;
    if (!storyValues.includes(trimmed)) {
      setStoryValues(prev => [...prev, trimmed]);
    }
    setNewValueInput('');
  };

  const handleRemoveValue = (valToRemove: string) => {
    setStoryValues(prev => prev.filter(v => v !== valToRemove));
  };

  const handleAddPage = () => {
    setPages(prev => [
      ...prev,
      {
        pageNumber: prev.length + 1,
        text: '',
        parentPrompt: ''
      }
    ]);
  };

  const handleRemovePage = (index: number) => {
    if (pages.length <= 1) return;
    setPages(prev => {
      const filtered = prev.filter((_, i) => i !== index);
      return filtered.map((p, i) => ({ ...p, pageNumber: i + 1 }));
    });
  };

  const handlePageChange = (index: number, field: 'text' | 'parentPrompt' | 'illustration', value: string) => {
    setPages(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleAddDiscussionQ = () => {
    setDiscussionQuestions(prev => [...prev, '']);
  };

  const handleRemoveDiscussionQ = (index: number) => {
    setDiscussionQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const handleDiscussionQChange = (index: number, value: string) => {
    setDiscussionQuestions(prev => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const resetForm = () => {
    setStoryId('');
    setTitle('');
    setSummary('');
    setAgeRange('4-6');
    setGenre('wisdom-heritage');
    setStoryValues([]);
    setReadingTimeMinutes(5);
    setCoverImage('');
    setAudioUrl('');
    setPublisherNote('');
    setPages([
      {
        pageNumber: 1,
        text: '',
        parentPrompt: ''
      }
    ]);
    setDiscussionQuestions(['ما العبرة الجميلة التي استخلصناها من هذه الحكاية؟']);
  };

  const handleLoadStoryForEdit = (s: Story) => {
    setStoryId(s.id);
    setTitle(s.title);
    setSummary(s.summary);
    setAgeRange(s.ageRange);
    setGenre(s.genre);
    setStoryValues(s.values || []);
    setReadingTimeMinutes(s.readingTimeMinutes);
    setCoverImage(s.coverImage || '');
    setAudioUrl(s.audioUrl || '');
    setAuthor(s.author);
    setPublisherNote(s.publisherNote || '');
    setReadingLevel(s.readingLevel || '');
    setPages(s.pages);
    setDiscussionQuestions(s.discussionQuestions || []);
    setActiveTab('editor');
    setStatusMessage({ text: `تم تحميل قصة "${s.title}" للتعديل.`, type: 'success' });
  };

  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerifiedDeveloper) {
      setStatusMessage({ text: 'لا تملك صلاحية النشر. يرجى التحقق من الهوية أولاً.', type: 'error' });
      return;
    }

    if (!title.trim()) {
      setStatusMessage({ text: 'يرجى كتابة عنوان القصة.', type: 'error' });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const generatedId = storyId || ('story-' + Date.now().toString());

    const newStory: Story = {
      id: generatedId,
      title: title.trim(),
      summary: summary.trim(),
      ageRange,
      genre,
      values: storyValues,
      readingTimeMinutes,
      coverImage: coverImage.trim() || 'https://i.ibb.co/3m6kMP3V/hero-storybook-universe-1793274249612.jpg',
      audioUrl: audioUrl.trim() || undefined,
      hasAudio: Boolean(audioUrl.trim()),
      author: author.trim() || 'يوسف (المطور)',
      isPublished: true,
      createdAt: new Date().toISOString(),
      pages: pages
        .filter(p => p.text.trim().length > 0)
        .map(p => ({
          pageNumber: p.pageNumber,
          text: p.text.trim(),
          ...(p.parentPrompt?.trim() ? { parentPrompt: p.parentPrompt.trim() } : {}),
          ...(p.illustration?.trim() ? { illustration: p.illustration.trim() } : {}),
        })),
      discussionQuestions: discussionQuestions.filter(q => q.trim().length > 0),
      publisherNote: publisherNote.trim(),
      readingLevel: readingLevel.trim()
    };

    try {
      await saveStoryToDb(newStory);
      await onRefreshStories();
      setStatusMessage({ 
        text: `تم نشر قصة "${newStory.title}" بنجاح في قاعدة بيانات Cloud Firestore!`, 
        type: 'success' 
      });
      resetForm();
    } catch (err: any) {
      console.error(err);
      setStatusMessage({ 
        text: `خطأ أثناء الحفظ: ${err.message || 'تحقق من اتصال Firebase'}`, 
        type: 'error' 
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteStory = async (id: string, storyTitle: string) => {
    if (!isVerifiedDeveloper) return;
    if (!window.confirm(`هل أنت متأكد من حذف قصة "${storyTitle}"؟`)) return;
    try {
      await deleteStoryFromDb(id);
      await onRefreshStories();
      setStatusMessage({ text: `تم حذف "${storyTitle}".`, type: 'success' });
    } catch (err: any) {
      setStatusMessage({ text: `تعذر الحذف: ${err.message}`, type: 'error' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-4xl max-h-[94vh] bg-[#FAF7F2] dark:bg-[#191512] border border-[#E8DEC8] dark:border-[#352B22] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-stone-900 dark:text-[#F5EFE6] text-right">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E8DEC8] dark:border-[#352B22] bg-white/90 dark:bg-[#1E1814] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-700/60 flex items-center justify-center text-amber-900 dark:text-amber-300">
              <Feather className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-naskh-story text-xl font-bold text-stone-900 dark:text-[#F5EFE6] leading-tight">
                  استوديو المؤلّف ونشر القصص
                </h2>
                {isVerifiedDeveloper ? (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800">
                    <ShieldCheck className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                    <span>متحقق منه</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 rounded-full border border-amber-300 dark:border-amber-700/60">
                    <Lock className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                    <span>مغلق · للمطور فقط</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-stone-500 dark:text-[#A99882]">
                منطقة المطور الحصرية لنشر القصص والتسجيلات الصوتية في Cloud Firestore
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isVerifiedDeveloper && (
              <button
                onClick={handleLockStudio}
                className="flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 transition-colors"
                title="قفل الاستوديو والخروج"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>قفل الاستوديو</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status banner */}
        {statusMessage && (
          <div className={`px-6 py-2.5 text-xs flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-b border-rose-200'
          }`}>
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* LOCKED GATE IF NOT VERIFIED */}
        {!isVerifiedDeveloper ? (
          <div className="flex-1 overflow-y-auto p-8 flex items-center justify-center">
            <div className="max-w-md w-full bg-white dark:bg-[#1E1814] rounded-3xl border border-[#E8DEC8] dark:border-[#352B22] p-8 text-center space-y-6 shadow-sm">
              
              <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/40 border-2 border-amber-300 dark:border-amber-700/60 flex items-center justify-center text-amber-900 dark:text-amber-300 mx-auto shadow-2xs">
                <Lock className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="font-naskh-story text-2xl font-bold text-stone-900 dark:text-[#F5EFE6]">
                  منطقة مخصصة للمؤلّف والمطور
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-[#C8B8A2] leading-relaxed">
                  هذا الاستوديو محمي لمنع أي شخص آخر من نشر أو تعديل القصص. يرجى التحقق من هويتك كمطور التطبيق المعتمد للدخول.
                </p>
              </div>

              {/* Notice if signed in with non-developer email */}
              {currentUser && !isEmailAuthorized && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-xl text-xs text-rose-800 dark:text-rose-200 space-y-1">
                  <div className="font-bold flex items-center justify-center gap-1">
                    <ShieldAlert className="w-4 h-4" />
                    <span>حساب غير مصرح له بالنشر</span>
                  </div>
                  <p>
                    أنت مسجل حالياً بالبريد: <span className="font-mono">{currentUser.email}</span>. النشر متاح فقط لحسابات المطور المعتمدة.
                  </p>
                  <button
                    onClick={() => signOut(auth)}
                    className="text-xs font-bold underline text-rose-900 dark:text-rose-300 block mx-auto pt-1"
                  >
                    تسجيل الخروج للتبديل لحساب المطور
                  </button>
                </div>
              )}

              {/* Primary: Google Login */}
              <div className="space-y-3">
                <button
                  onClick={handleLoginGoogle}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold text-white bg-amber-900 hover:bg-amber-950 dark:bg-amber-700 dark:hover:bg-amber-600 rounded-xl transition-all shadow-xs"
                >
                  <LogIn className="w-4 h-4 text-amber-200" />
                  <span>تسجيل الدخول عبر Google (بحساب المطور)</span>
                </button>
              </div>

            </div>
          </div>
        ) : (
          /* UNLOCKED AUTHOR STUDIO */
          <div className="flex-1 flex flex-col overflow-hidden bg-[#FAF7F2] text-stone-900">
            {/* Tab Navigation */}
            <div className="px-6 pt-3 border-b border-[#E8DEC8] bg-[#F5EEDC]/60 flex items-center gap-2 text-xs font-bold">
              <button
                onClick={() => setActiveTab('editor')}
                className={`py-2 px-4 rounded-t-lg transition-colors border-t border-x ${
                  activeTab === 'editor'
                    ? 'bg-white border-[#E8DEC8] text-amber-950 -mb-px'
                    : 'border-transparent text-stone-600 hover:text-stone-900'
                }`}
              >
                {storyId ? 'تعديل القصة' : 'نشر قصة جديدة'}
              </button>
              <button
                onClick={() => setActiveTab('manage')}
                className={`py-2 px-4 rounded-t-lg transition-colors border-t border-x ${
                  activeTab === 'manage'
                    ? 'bg-white border-[#E8DEC8] text-amber-950 -mb-px'
                    : 'border-transparent text-stone-600 hover:text-stone-900'
                }`}
              >
                إدارة القصص المنشورة ({stories.length})
              </button>
              <button
                onClick={() => setActiveTab('info')}
                className={`py-2 px-4 rounded-t-lg transition-colors border-t border-x ${
                  activeTab === 'info'
                    ? 'bg-white border-[#E8DEC8] text-amber-950 -mb-px'
                    : 'border-transparent text-stone-600 hover:text-stone-900'
                }`}
              >
                السحابة والتخزين الصوتي
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6">
              
              {/* TAB 1: STORY EDITOR */}
              {activeTab === 'editor' && (
                <form onSubmit={handleSaveStory} className="space-y-6 max-w-3xl mx-auto">
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider font-bold text-amber-900">
                      {storyId ? 'تعديل وثيقة القصة الحالية' : 'كتابة قصة جديدة ونسب القيم والتسجيل الصوتي'}
                    </span>
                    {storyId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="text-xs text-stone-500 hover:text-stone-800 underline"
                      >
                        إلغاء والبدء بقصة جديدة
                      </button>
                    )}
                  </div>

                  {/* Title & Author */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-xs font-bold text-stone-700">
                        عنوان القصة *
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="مثال: سر البستان الأخضر / حكاية الفارس الصغير"
                        className="w-full px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 font-naskh-story"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-stone-700">
                        اسم المؤلّف / الراوي
                      </label>
                      <input
                        type="text"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        placeholder="يوسف"
                        className="w-full px-3.5 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700">
                      نبذة موجزة عن القصة (تظهر للوالدين والطفل أثناء التصفح)
                    </label>
                    <textarea
                      rows={2}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="حكاية دافئة تدور حول الصدق وبر الوالدين، يتعلم فيها الطفل..."
                      className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 leading-relaxed"
                    />
                  </div>

                  {/* Age Range & Genre */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-stone-700">
                        المرحلة العمرية
                      </label>
                      <select
                        value={ageRange}
                        onChange={(e) => setAgeRange(e.target.value as AgeRangeId)}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        {ARABIC_AGE_RANGES.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-stone-700">
                        التصنيف التراثي / الثقافي
                      </label>
                      <select
                        value={genre}
                        onChange={(e) => setGenre(e.target.value as GenreId)}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        {ARABIC_GENRES.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-stone-700">
                        مدة القراءة التقديرية (دقائق)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={readingTimeMinutes}
                        onChange={(e) => setReadingTimeMinutes(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Values Attributed */}
                  <div className="space-y-3 p-4 bg-white rounded-xl border border-stone-200/90">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-amber-700" />
                        <span>القيم الأخلاقية المنسوبة لهذه القصة:</span>
                      </label>
                      <span className="text-[11px] text-amber-900 font-semibold">
                        {storyValues.length} قيمة منسوبة
                      </span>
                    </div>

                    {/* Input to type new value */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newValueInput}
                        onChange={(e) => setNewValueInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddValue();
                          }
                        }}
                        placeholder="اكتب قيمة هنا (مثل: الصدق، بر الوالدين، الكرم، الشجاعة، الأمانة، الصبر) ثم اضغط إضافة..."
                        className="flex-1 px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddValue}
                        className="px-3.5 py-1.5 text-xs font-bold text-white bg-amber-800 hover:bg-amber-900 rounded-lg transition-colors"
                      >
                        إضافة قيمة
                      </button>
                    </div>

                    {/* Values list */}
                    {storyValues.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {storyValues.map((val) => (
                      <span
                        key={val}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-100 text-amber-950 text-xs font-bold border border-amber-300"
                      >
                        <span>{val}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveValue(val)}
                          className="hover:text-rose-700 p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-stone-400 italic">
                    لم تُنسب أي قيم لهذه القصة بعد. يمكنك إضافة قيمة أو أكثر لدعم البحث والتصفية المتعددة.
                  </p>
                )}
                  </div>

                  {/* Developer Narrated Audio URL */}
                  <div className="space-y-2 p-4 bg-amber-50/50 rounded-xl border border-amber-200/80">
                    <label className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                      <Headphones className="w-4 h-4 text-amber-800" />
                      <span>رابط التسجيل الصوتي المروي بصوت المطور (Firebase Cloud Storage أو رابط MP3):</span>
                    </label>
                    <input
                      type="text"
                      value={audioUrl}
                      onChange={(e) => setAudioUrl(e.target.value)}
                      placeholder="https://firebasestorage.googleapis.com/... أو رابط ملف التسجيل الصوتي المروي بصوتك"
                      className="w-full px-3.5 py-2 text-xs bg-white border border-amber-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                      dir="ltr"
                    />
                    <p className="text-[11px] text-stone-500">
                      يمكنك رفع ملفك الصوتي في Firebase Cloud Storage (حيث يتيح 5GB مجاناً) ووضع رابطه هنا ليظهر مشغل التسجيل الصوتي للأسرة أثناء القراءة.
                    </p>
                  </div>

                  {/* Cover Image */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-stone-700">
                      رابط صورة غلاف القصة (من أي خدمة استضافة صور مثل ImgBB أو Firebase Storage)
                    </label>
                    <input
                      type="url"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="https://i.ibb.co/..."
                      className="w-full px-3.5 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                      dir="ltr"
                    />
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-stone-500">
                      <span>أغلفة سحابية جاهزة:</span>
                      <button
                        type="button"
                        onClick={() => setCoverImage('https://i.ibb.co/3m6kMP3V/hero-storybook-universe-1793274249612.jpg')}
                        className="underline text-amber-800 hover:text-amber-950"
                      >
                        كتاب النجوم
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => setCoverImage('https://i.ibb.co/dwy88KP2/story-little-dragon-1793274250752.jpg')}
                        className="underline text-amber-800 hover:text-amber-950"
                      >
                        غابة الخريف
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => setCoverImage('https://i.ibb.co/mVcnf0Gk/story-starlight-whale-1793274250523.jpg')}
                        className="underline text-amber-800 hover:text-amber-950"
                      >
                        حوت النجوم
                      </button>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => setCoverImage('https://i.ibb.co/s9K74N8z/story-clever-fox-1793274250617.jpg')}
                        className="underline text-amber-800 hover:text-amber-950"
                      >
                        مغامرة الغابة
                      </button>
                    </div>
                    {coverImage.trim() && (
                      <div className="mt-2 w-40 aspect-[4/3] rounded-lg overflow-hidden border border-stone-200 bg-stone-100">
                        <img
                          src={coverImage.trim()}
                          alt="معاينة غلاف القصة"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* Pages Builder */}
                  <div className="space-y-3 pt-3 border-t border-stone-200">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-800">
                        صفحات الحكاية ({pages.length})
                      </label>
                      <button
                        type="button"
                        onClick={handleAddPage}
                        className="flex items-center gap-1 text-xs font-bold text-amber-900 hover:text-amber-950 bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-300"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة صفحة تالية</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {pages.map((p, idx) => (
                        <div key={idx} className="p-4 bg-white rounded-xl border border-stone-200/90 space-y-2 relative">
                          <div className="flex items-center justify-between text-xs font-bold text-stone-700">
                            <span>الصفحة {p.pageNumber}</span>
                            {pages.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemovePage(idx)}
                                className="text-rose-600 hover:text-rose-800"
                                title="حذف هذه الصفحة"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <textarea
                            rows={3}
                            required
                            value={p.text}
                            onChange={(e) => handlePageChange(idx, 'text', e.target.value)}
                            placeholder={`نص أحداث الصفحة ${p.pageNumber}...`}
                            className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 font-naskh-story leading-relaxed"
                          />

                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-amber-900 flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-amber-600" />
                              <span>همسة دافئة للوالدين (توجيه أو سؤال يطرحه الأب/الأم على الطفل أثناء القراءة):</span>
                            </label>
                            <input
                              type="text"
                              value={p.parentPrompt || ''}
                              onChange={(e) => handlePageChange(idx, 'parentPrompt', e.target.value)}
                              placeholder="مثال: اسأل طفلك بلطف: ما هو التصرف الصحيح في مثل هذا الموقف؟"
                              className="w-full px-3 py-1.5 text-xs bg-amber-50/50 border border-amber-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-stone-600">
                              رابط صورة توضيحية لهذه الصفحة (اختياري):
                            </label>
                            <input
                              type="url"
                              value={p.illustration || ''}
                              onChange={(e) => handlePageChange(idx, 'illustration', e.target.value)}
                              placeholder="https://i.ibb.co/..."
                              className="w-full px-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                              dir="ltr"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Discussion Questions */}
                  <div className="space-y-3 pt-3 border-t border-stone-200">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-800">
                        أسئلة زاوية الحوار والتأمل ({discussionQuestions.length})
                      </label>
                      <button
                        type="button"
                        onClick={handleAddDiscussionQ}
                        className="flex items-center gap-1 text-xs font-bold text-amber-900 hover:text-amber-950 bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-300"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة سؤال حواري</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {discussionQuestions.map((q, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-xs text-stone-400 font-bold w-4">
                            {idx + 1}.
                          </span>
                          <input
                            type="text"
                            value={q}
                            onChange={(e) => handleDiscussionQChange(idx, e.target.value)}
                            placeholder="سؤال محفز للحوار الدافئ بعد إنهاء القصة..."
                            className="flex-1 px-3 py-1.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                          />
                          {discussionQuestions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveDiscussionQ(idx)}
                              className="text-stone-400 hover:text-rose-600 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-200">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-bold text-stone-700 bg-stone-200 hover:bg-stone-300 rounded-lg transition-colors"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex items-center gap-1.5 px-6 py-2.5 text-xs font-bold text-white bg-amber-900 hover:bg-amber-950 rounded-lg transition-colors shadow-xs disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? 'جارٍ النشر في Firestore...' : storyId ? 'تحديث القصة' : 'نشر القصة في المكتبة'}</span>
                    </button>
                  </div>

                </form>
              )}

              {/* TAB 2: MANAGE STORIES */}
              {activeTab === 'manage' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-naskh-story text-lg font-bold text-stone-900">
                      القصص المنشورة في قاعدة البيانات ({stories.length})
                    </h3>
                    <button
                      onClick={() => {
                        resetForm();
                        setActiveTab('editor');
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 rounded-lg border border-amber-300"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>كتابة قصة جديدة</span>
                    </button>
                  </div>

                  {stories.length === 0 ? (
                    <div className="py-12 bg-white rounded-xl border border-stone-200 text-center space-y-2">
                      <p className="text-xs text-stone-500 font-semibold">
                        لا توجد قصص منشورة بعد. ابدأ بنشر أول قصة بصوتك وقيمك التربوية!
                      </p>
                    </div>
                  ) : (
                    <div className="border border-stone-200 rounded-xl overflow-hidden bg-white">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-stone-50 border-b border-stone-200 font-bold text-stone-700">
                          <tr>
                            <th className="p-3">العنوان</th>
                            <th className="p-3">المرحلة</th>
                            <th className="p-3">القيم المنسوبة</th>
                            <th className="p-3">تسجيل مسموع</th>
                            <th className="p-3">الصفحات</th>
                            <th className="p-3 text-left">إجراءات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {stories.map((s) => (
                            <tr key={s.id} className="hover:bg-amber-50/40 transition-colors">
                              <td className="p-3 font-bold text-stone-900 max-w-xs truncate">
                                {s.title}
                              </td>
                              <td className="p-3 text-stone-600">{s.ageRange}</td>
                              <td className="p-3 text-stone-600">
                                {s.values && s.values.length > 0 ? s.values.join('، ') : '—'}
                              </td>
                              <td className="p-3 text-stone-600">
                                {s.hasAudio ? (
                                  <span className="text-emerald-700 font-semibold">متوفر</span>
                                ) : (
                                  <span className="text-stone-400">قيد التسجيل</span>
                                )}
                              </td>
                              <td className="p-3 text-stone-600 tabular-nums">
                                {s.pages.length} صفحات
                              </td>
                              <td className="p-3 text-left space-x-2 space-x-reverse">
                                <button
                                  onClick={() => handleLoadStoryForEdit(s)}
                                  className="p-1 text-amber-700 hover:text-amber-900"
                                  title="تعديل القصة"
                                >
                                  <Edit3 className="w-4 h-4 inline" />
                                </button>
                                <button
                                  onClick={() => handleDeleteStory(s.id, s.title)}
                                  className="p-1 text-rose-600 hover:text-rose-800"
                                  title="حذف القصة"
                                >
                                  <Trash2 className="w-4 h-4 inline" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: CLOUD & AUDIO STORAGE INFO */}
              {activeTab === 'info' && (
                <div className="space-y-6 max-w-2xl mx-auto">
                  <div className="p-5 rounded-2xl bg-white border border-stone-200 space-y-4 shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-900">
                        <Database className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-naskh-story text-lg font-bold text-stone-900">
                          قاعدة بيانات Cloud Firestore والتخزين الصوتي
                        </h3>
                        <p className="text-xs text-stone-500">
                          المشروع السحابي: famous-augury-500009-c7
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-stone-100">
                      <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                        <span className="text-stone-500 block mb-1">قراءة Firestore اليومية المجانية</span>
                        <span className="font-bold text-stone-800">50,000 عملية قراءة / يومياً</span>
                      </div>
                      <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                        <span className="text-stone-500 block mb-1">سعة تخزين الكتب الصوتية المسموعة</span>
                        <span className="font-bold text-stone-800">5 جيجابايت مجاناً (Cloud Storage)</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-xs space-y-2">
                      <div className="font-bold text-amber-950 flex items-center gap-1.5">
                        <Headphones className="w-4 h-4 text-amber-800" />
                        <span>كيفية ربط تسجيلك الصوتي لكل قصة:</span>
                      </div>
                      <p className="text-stone-600 leading-relaxed">
                        قم برفع ملف القصة المسجل بصوتك (بصيغة MP3 أو M4A) إلى سلة Firebase Storage أو أي استضافة سحابية خاصة بك، ثم ضع الرابط المباشر في خانة "رابط التسجيل الصوتي المروي" في استوديو المؤلّف. سيتولى التطبيق تشغيله فوراً بآليات تحكم كاملة وتسريع القراءة للأسرة.
                      </p>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
