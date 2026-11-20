# حكايات الأزمان — Hikayat Al Azman

منصة قصصية عربية هادفة (`RTL`) للأطفال والآباء عند القراءة المشتركة وما قبل النوم، بتصنيفات عمرية وثقافية أصيلة، وبحث متعدد القيم الأخلاقية، ودعم للتسجيلات الصوتية المروية بصوت المطور.

An Arabic-first (`dir="rtl"`), family-focused storytelling web application designed for children and parents reading together, powered by Firebase Cloud Firestore and Firebase Authentication.

---

## Key Features

- **Age-Range Collections (`المراحل العمرية`)**
  - `1-3` — **براعم الهدوء**: Gentle bedtime rhythms and calming tales.
  - `4-6` — **مستكشفو الطفولة**: Stories about sharing, feelings, and everyday manners.
  - `7-9` — **فرسان المعرفة**: Courage, cooperation, wit, and discovery.
  - `10-12` — **روّاد الأفق**: Responsibility, heritage, integrity, and perseverance.
- **Middle Eastern & Islamic Cultural Genres (`التصنيفات الثقافية`)**
  - حكايات السكينة وما قبل النوم *(Bedtime & Calming)*
  - نوادر وعِبر من التراث والحكمة *(Heritage & Wisdom)*
  - فروسية وشهامة ومواقف شجاعة *(Chivalry & Courage)*
  - عجائب الكون وعمارة الأرض *(Science & Wonder)*
  - بر الوالدين وصلة الرحم والإحسان *(Family Piety & Kindness)*
  - مكارم الأخلاق والصدق والأمانة *(Manners, Honesty & Virtue)*
- **Dynamic Moral Values & Multi-Tag Search**
  - Developers assign custom Arabic moral values directly when publishing each story.
  - Families can search by text or combine multiple values to find stories that teach all selected values together.
- **Recorded Audiobook Player & Bedtime Soundscapes**
  - No automated TTS — stories support developer-narrated audio files (MP3/M4A URLs from Firebase Cloud Storage or external hosting) with play/pause, seek bar, and speed controls (`0.75x`, `1x`, `1.25x`).
  - Built-in Web Audio API ambient sound synthesizer (*Starlight*, *Night Rain*, *Campfire*, *Forest Wind*, *Music Box*) with volume control.
- **Parent-Child Reading Experience**
  - Reading modes: **ورق دافئ (Parchment)**, **ليلي هادئ (Bedtime Night)**, and **نهاري (Day)** with adjustable Arabic typography (`Amiri`, `Cairo`, `Tajawal`) and text sizes.
  - Per-page **همسة دافئة للوالدين** *(Parent's Cozy Whisper)* prompts and an end-of-story **زاوية الحوار والتأمل** *(Discussion Corner)*.
  - Local **رفّ العائلة** *(Family Bookshelf)* saved in `localStorage`.
- **Locked Author & Developer Studio (`استوديو المؤلّف`)**
  - Protected by Firebase Authentication (Google Sign-In) and enforced server-side in `firestore.rules` so only verified developer emails (`youssef.2009.sls@gmail.com`, `youssef2010.moustafa@gmail.com`) can create, edit, or delete stories.
  - Supports external cloud-hosted image URLs (e.g., ImgBB, Firebase Storage) for story covers and individual page illustrations.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Backend / Database:** Firebase Cloud Firestore (`stories` collection) & Firebase Authentication (Google Provider)
- **Audio:** HTML5 `<audio>` player for narrated audiobooks + Web Audio API for synthesized ambient soundscapes

---

## Project Structure

```text
├── firebase-applet-config.json   # Firebase client configuration
├── firebase-blueprint.json       # Firestore schema blueprint
├── firestore.rules               # Security rules (public read for published stories, developer-only writes)
├── index.html                    # Arabic RTL root HTML + Google Fonts (Amiri, Cairo, Tajawal)
├── package.json
├── vite.config.ts
└── src/
    ├── App.tsx                   # Main library, filtering, and reader orchestration
    ├── index.css                 # Tailwind CSS & Arabic font utilities
    ├── types/story.ts            # Story, AgeRange, Genre, and ReaderSettings types
    ├── data/
    │   ├── storyTaxonomy.ts      # Arabic age ranges and cultural genres
    │   └── initialStories.ts     # Empty starter list (developer publishes exclusively)
    ├── firebase/
    │   ├── config.ts             # Firebase app, Firestore, Auth initialization & error handling
    │   └── storyRepository.ts    # Firestore CRUD operations
    ├── utils/
    │   └── audioEngine.ts        # Web Audio API ambient sound generator
    └── components/
        ├── Navbar.tsx
        ├── HeroBanner.tsx
        ├── AgeRangeSelector.tsx
        ├── FilterBar.tsx
        ├── StoryCard.tsx
        ├── StoryReaderModal.tsx
        ├── AudioBedtimeSection.tsx
        ├── BookshelfDrawer.tsx
        └── DeveloperStudioModal.tsx
```

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the dev server (port 3000):**
   ```bash
   npm run dev
   ```

3. **Type-check & build for production:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Deploying to Vercel

1. Push this repository to GitHub (ensure `firebase-applet-config.json` is included in the repository).
2. Import the project in **Vercel** with the default Vite settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. **Authorize your Vercel domain in Firebase:**
   - Open **Firebase Console → Authentication → Settings → Authorized domains**.
   - Add your `*.vercel.app` domain (and any custom domain) so Google Sign-In works in **استوديو المؤلّف**.
4. **Media Hosting (Images & Audio):**
   - Upload cover/page illustrations to an image host (e.g., ImgBB) or Firebase Storage and paste the direct image URLs in the Author Studio.
   - Upload narrated MP3/M4A files to Firebase Cloud Storage (ensure Storage rules allow public `read` and developer-only `write`) and paste the download URL into each story.
