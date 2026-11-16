import { AgeRangeId, AgeRangeInfo, GenreId, GenreInfo } from '../types/story';

export const ARABIC_AGE_RANGES: AgeRangeInfo[] = [
  {
    id: '1-3',
    label: 'براعم الهدوء (١ - ٣ سنوات)',
    stage: 'مرحلة المهد والسكينة',
    ageSpan: 'من سنة إلى ٣ سنوات',
    tagline: 'حكايات ما قبل النوم الرقيقة، إيقاعات هادئة وكلمات مألوفة',
    description: 'قصص قصيرة ودافئة بإيقاع مهدئ، تركز على السكينة اليومية والأصوات اللطيفة ودفء العائلة قبل النوم.',
    recommendedGenres: ['bedtime', 'family-piety', 'manners-virtue']
  },
  {
    id: '4-6',
    label: 'مستكشفو الطفولة (٤ - ٦ سنوات)',
    stage: 'مرحلة الفضول والآداب',
    ageSpan: 'من ٤ إلى ٦ سنوات',
    tagline: 'مغامرات لطيفة عن المشاركة والصدق وبناء العادات الحسنة',
    description: 'حكايات خفيفة تعين الطفل على استيعاب المشاعر، والتحلي بآداب التعامل، والمشاركة، وبر الوالدين بروح محببة.',
    recommendedGenres: ['manners-virtue', 'family-piety', 'wisdom-heritage']
  },
  {
    id: '7-9',
    label: 'فرسان المعرفة (٧ - ٩ سنوات)',
    stage: 'مرحلة الفراسة والهمّة',
    ageSpan: 'من ٧ إلى ٩ سنوات',
    tagline: 'مواقف الشجاعة، التعاون، والفطنة وعجائب الاكتشاف',
    description: 'قصص مشوقة تنمي عزة النفس، حب التعلم، الصدق في القول، والتعاون لحل التحديات مع الأصدقاء.',
    recommendedGenres: ['chivalry-courage', 'science-wonder', 'wisdom-heritage']
  },
  {
    id: '10-12',
    label: 'روّاد الأفق (١٠ - ١٢ سنة)',
    stage: 'مرحلة النضج والأصالة',
    ageSpan: 'من ١٠ إلى ١٢ سنة',
    tagline: 'عِبر من التاريخ وعمارة الأرض، والشهامة وحسن التدبير',
    description: 'حكايات عميقة تعالج المسؤولية، قوة الإرادة، الوفاء بالعهد، ومكارم الأخلاق المستمدة من تراثنا وثقافتنا العريقة.',
    recommendedGenres: ['wisdom-heritage', 'chivalry-courage', 'science-wonder']
  }
];

export const ARABIC_GENRES: GenreInfo[] = [
  {
    id: 'bedtime',
    label: 'حكايات السكينة وما قبل النوم',
    description: 'قصص هادئة ومريحة تُسكن خواطر الصغار وتهيئهم لنوم عميق ومطمئن.',
    iconName: 'Moon'
  },
  {
    id: 'wisdom-heritage',
    label: 'نوادر وعِبر من التراث والحكمة',
    description: 'حكايات أصيلة مستوحاة من قصص الحكماء ونوادر الأدب العربي التي تغرس الفطنة والموعظة الحسنة.',
    iconName: 'Scroll'
  },
  {
    id: 'chivalry-courage',
    label: 'فروسية وشهامة ومواقف شجاعة',
    description: 'مواقف تفيض بالمروءة، نجدة المحتاج، الصدع بالحق، والجسارة في مواجهة الصعاب.',
    iconName: 'Shield'
  },
  {
    id: 'science-wonder',
    label: 'عجائب الكون وعمارة الأرض',
    description: 'استكشاف إبداع الخالق في النجوم والبحار والأرض، وغرس حب العلم والتفكر النافع.',
    iconName: 'Compass'
  },
  {
    id: 'family-piety',
    label: 'بر الوالدين وصلة الرحم والإحسان',
    description: 'قصص دافئة تحتفي بالعائلة، إدخال السرور على الوالدين، ولين الجانب للأهل والجيران.',
    iconName: 'Heart'
  },
  {
    id: 'manners-virtue',
    label: 'مكارم الأخلاق والصدق والأمانة',
    description: 'مواقف تغرس الصدق، الأمانة، حفظ السر، الإيثار، والتسامح في الحياة اليومية للأطفال.',
    iconName: 'Sparkles'
  }
];

// Values start completely empty as requested by the user:
// "and the values part should be left blank for now, i as the developer will have the ability to add them as I make the stories"
export const INITIAL_VALUES: string[] = [];
