export type AgeRangeId = '1-3' | '4-6' | '7-9' | '10-12';

export interface AgeRangeInfo {
  id: AgeRangeId;
  label: string;
  stage: string;
  ageSpan: string;
  description: string;
  recommendedGenres: GenreId[];
  tagline: string;
}

export type GenreId = 
  | 'bedtime' 
  | 'wisdom-heritage' 
  | 'chivalry-courage' 
  | 'science-wonder' 
  | 'family-piety' 
  | 'manners-virtue';

export interface GenreInfo {
  id: GenreId;
  label: string;
  description: string;
  iconName: string;
}

export interface StoryPage {
  pageNumber: number;
  text: string;
  parentPrompt?: string; // همسة للوالدين أثناء القراءة
  illustration?: string;
}

export interface Story {
  id: string;
  title: string;
  summary: string;
  ageRange: AgeRangeId;
  genre: GenreId;
  values: string[]; // القيم المنسوبة (يضيفها المطور أثناء إنشاء القصة، وتبدأ فارغة)
  readingTimeMinutes: number;
  coverImage?: string;
  audioUrl?: string; // رابط التسجيل الصوتي المروي بصوت المطور (Firebase Cloud Storage أو رابط صوتي)
  hasAudio: boolean;
  author: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt?: string;
  pages: StoryPage[];
  discussionQuestions: string[]; // زاوية الحوار والتأمل للآباء مع الأبناء
  readingLevel?: string;
  publisherNote?: string;
}

export interface ReaderSettings {
  theme: 'day' | 'night' | 'parchment';
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: 'naskh' | 'cairo' | 'tajawal';
  ambientSound: string;
  ambientVolume: number;
  playbackSpeed: number; // 0.75, 1.0, 1.25, 1.5
}
