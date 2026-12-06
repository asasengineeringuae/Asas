/**
 * ASAS Arabic / English UI strings — central chrome & shared labels.
 * Prefer this module over new inline ternaries for reusable UI.
 * Content catalogs (services, projects, sectors) keep dual fields in data/*.
 */

export const ui = {
  skipToContent: {en: 'Skip to content', ar: 'انتقل إلى المحتوى'},
  homeAria: {en: 'ASAS home', ar: 'الصفحة الرئيسية لأساس للاستشارات الهندسية وإدارة المشاريع'},
  primaryNav: {en: 'Primary', ar: 'التنقل الرئيسي'},
  openMenu: {en: 'Open menu', ar: 'فتح القائمة'},
  closeMenu: {en: 'Close menu', ar: 'إغلاق القائمة'},
  close: {en: 'Close', ar: 'إغلاق'},
  startProject: {en: 'Start a Project', ar: 'ابدأ مشروعاً'},
  searchProjects: {en: 'Search projects', ar: 'بحث المشاريع'},
  searchSite: {en: 'Search ASAS', ar: 'البحث في أساس'},
  searchPlaceholder: {
    en: 'Search projects, services, sectors…',
    ar: 'ابحث في المشاريع والخدمات والقطاعات…',
  },
  searchHint: {
    en: 'Start typing to search the website.',
    ar: 'ابدأ بالكتابة للبحث في الموقع.',
  },
  searchEmpty: {
    en: 'No results found. Try another keyword.',
    ar: 'لا توجد نتائج. جرّب كلمة أخرى.',
  },
  searchQuick: {en: 'Quick links', ar: 'روابط سريعة'},
  searchPopular: {en: 'Popular searches', ar: 'عمليات بحث شائعة'},
  searchResults: {en: 'Results', ar: 'النتائج'},
  searchEsc: {en: 'Esc to close', ar: 'Esc للإغلاق'},
  engineeringTomorrow: {en: 'Engineering a better tomorrow', ar: 'هندسة لمستقبل أفضل'},
  abuDhabiUae: {en: 'Abu Dhabi, UAE', ar: 'أبوظبي، الإمارات'},
  languageSwitchToEn: {en: 'English', ar: 'English'},
  languageSwitchToAr: {en: 'العربية', ar: 'العربية'},
  switchToEnglish: {en: 'Switch to English', ar: 'التبديل إلى الإنجليزية'},
  switchToArabic: {en: 'Switch to Arabic', ar: 'التبديل إلى العربية'},
  whatsapp: {en: 'WhatsApp', ar: 'واتساب'},
  messageAsas: {en: 'Message ASAS', ar: 'تواصل مع أساس للاستشارات الهندسية وإدارة المشاريع'},
  callUs: {en: 'Call us', ar: 'اتصل بنا'},
  email: {en: 'Email', ar: 'البريد الإلكتروني'},
  abuDhabiOffice: {en: 'Abu Dhabi office', ar: 'مكتب أبوظبي'},
  dubaiOffice: {en: 'Dubai office', ar: 'مكتب دبي'},
  syriaOffice: {en: 'Syria office', ar: 'مكتب سوريا'},
  contactUs: {en: 'Contact', ar: 'تواصل معنا'},
  services: {en: 'Services', ar: 'الخدمات'},
  company: {en: 'Company', ar: 'الشركة'},
  readyToStart: {en: 'Ready to start?', ar: 'هل أنت مستعد للبدء؟'},
  tourSkip: {en: 'Skip', ar: 'تخطي'},
  tourNext: {en: 'Next', ar: 'التالي'},
  tourBack: {en: 'Back', ar: 'رجوع'},
  tourDone: {en: 'Got it', ar: 'تم'},
  tourWelcomeTitle: {en: 'Welcome to ASAS', ar: 'أهلاً بك في أساس'},
  tourWelcomeBody: {
    en: 'A short desktop guide to the main places on the site. It appears only the first time you visit.',
    ar: 'جولة سريعة على الكمبيوتر توضّح أهم أقسام الموقع. تظهر في أول زيارة فقط.',
  },
  tourAboutTitle: {en: 'Start with About', ar: 'ابدأ من «من نحن»'},
  tourAboutBody: {
    en: 'Company profile, the team, photo gallery, and project videos are all under About.',
    ar: 'الملف التعريفي، الفريق، معرض الصور، والفيديوهات كلها تحت قائمة «من نحن».',
  },
  tourServicesTitle: {en: 'Services', ar: 'الخدمات'},
  tourServicesBody: {
    en: 'See the engineering and project-management services ASAS delivers.',
    ar: 'تعرّف على الخدمات الهندسية وإدارة المشاريع التي تقدّمها أساس.',
  },
  tourProjectsTitle: {en: 'Projects', ar: 'المشاريع'},
  tourProjectsBody: {
    en: 'Browse selected work across sectors and locations.',
    ar: 'استعرض نماذج الأعمال حسب القطاع والموقع.',
  },
  tourCtaTitle: {en: 'Start a project', ar: 'ابدأ مشروعاً'},
  tourCtaBody: {
    en: 'Ready to talk? Send a project enquiry from this button.',
    ar: 'جاهز للتواصل؟ أرسل استفسار المشروع من هذا الزر.',
  },
  startNextProject: {
    en: 'Start your next project with ASAS',
    ar: 'ابدأ مشروعك التالي مع أساس للاستشارات الهندسية وإدارة المشاريع',
  },
  shareRequirements: {
    en: 'Share your project requirements and our team will guide you through the next step.',
    ar: 'شاركنا متطلبات مشروعك وسنرشدك إلى الخطوة التالية.',
  },
  projectEnquiry: {en: 'Project Enquiry', ar: 'استفسار مشروع'},
  privacy: {en: 'Privacy Policy', ar: 'الخصوصية'},
  terms: {en: 'Terms', ar: 'الشروط'},
  cookieTitle: {en: 'Cookies', ar: 'ملفات الارتباط'},
  cookieBody: {
    en: 'We use cookies to run the site and, with your permission, to measure visits and improve our services.',
    ar: 'نستخدم ملفات الارتباط لتشغيل الموقع، وبموافقتك لقياس الزيارات وتحسين خدماتنا.',
  },
  cookieAccept: {en: 'Accept cookies', ar: 'قبول ملفات الارتباط'},
  cookieReject: {en: 'Reject optional', ar: 'رفض الاختيارية'},
  cookieManage: {en: 'Manage', ar: 'إدارة'},
  cookieSave: {en: 'Save preferences', ar: 'حفظ التفضيلات'},
  cookieSettings: {en: 'Cookie settings', ar: 'إعدادات ملفات الارتباط'},
  cookieNecessary: {en: 'Necessary', ar: 'ضرورية'},
  cookieNecessaryHint: {
    en: 'Required for security, language and basic site functions.',
    ar: 'مطلوبة للأمان واللغة ووظائف الموقع الأساسية.',
  },
  cookieAnalytics: {en: 'Analytics', ar: 'تحليلات'},
  cookieAnalyticsHint: {
    en: 'Helps us understand how the website is used.',
    ar: 'تساعدنا على فهم كيفية استخدام الموقع.',
  },
  cookieMarketing: {en: 'Marketing', ar: 'تسويق'},
  cookieMarketingHint: {
    en: 'Used for advertising and social measurement, if enabled.',
    ar: 'تُستخدم للإعلان وقياس منصات التواصل إن وُجدت.',
  },
  established2009: {en: 'Established 2009', ar: 'تأسست عام 2009'},
  mirGroup: {en: 'An initiative of Mir Group', ar: 'إحدى مبادرات مجموعة مير'},
  certifications: {en: 'Certifications', ar: 'الاعتمادات'},
  certificationsAria: {
    en: 'ASAS ISO certifications and accreditation',
    ar: 'اعتمادات الأيزو والاعتماد لأساس للاستشارات الهندسية وإدارة المشاريع',
  },
  viewCertificates: {
    en: 'View certificates (PDF)',
    ar: 'عرض الشهادات (PDF)',
  },
  iso9001Alt: {en: 'ISO 9001:2015 Quality Management', ar: 'آيزو 9001:2015 إدارة الجودة'},
  iso14001Alt: {en: 'ISO 14001:2015 Environmental Management', ar: 'آيزو 14001:2015 الإدارة البيئية'},
  iso45001Alt: {en: 'ISO 45001:2018 Occupational Health & Safety', ar: 'آيزو 45001:2018 الصحة والسلامة المهنية'},
  uscbAlt: {en: 'USCB Accreditation Services 5169', ar: 'اعتماد USCB رقم 5169'},
  viewProject: {en: 'View Project', ar: 'عرض المشروع'},
  viewService: {en: 'View service', ar: 'عرض الخدمة'},
  viewAll: {en: 'View all', ar: 'عرض الكل'},
  scrollToTop: {en: 'Scroll to top', ar: 'العودة إلى الأعلى'},
  uae: {en: 'UAE', ar: 'الإمارات'},
  socialMedia: {
    en: 'ASAS social media',
    ar: 'وسائل التواصل الاجتماعي لأساس للاستشارات الهندسية وإدارة المشاريع',
  },
  followAsas: {en: 'Follow ASAS', ar: 'تابع أساس'},
  onLinkedIn: {en: 'ASAS on LinkedIn', ar: 'أساس للاستشارات الهندسية وإدارة المشاريع على LinkedIn'},
  onInstagram: {en: 'ASAS on Instagram', ar: 'أساس للاستشارات الهندسية وإدارة المشاريع على Instagram'},
  onFacebook: {en: 'ASAS on Facebook', ar: 'أساس للاستشارات الهندسية وإدارة المشاريع على Facebook'},
  onYouTube: {en: 'ASAS on YouTube', ar: 'أساس للاستشارات الهندسية وإدارة المشاريع على YouTube'},
  linkedin: {en: 'LinkedIn', ar: 'LinkedIn'},
  instagram: {en: 'Instagram', ar: 'Instagram'},
  facebook: {en: 'Facebook', ar: 'Facebook'},
  youtube: {en: 'YouTube', ar: 'YouTube'},
  abuDhabiOfficeTag: {en: 'ASAS · Abu Dhabi', ar: 'أساس للاستشارات الهندسية وإدارة المشاريع · أبوظبي'},
  clientLogoAlt: {en: 'logo', ar: 'شعار'},
  previous: {en: 'Previous', ar: 'السابق'},
  next: {en: 'Next', ar: 'التالي'},
  home: {en: 'Home', ar: 'الرئيسية'},
  about: {en: 'About', ar: 'عن أساس للاستشارات الهندسية وإدارة المشاريع'},
  careers: {en: 'Careers', ar: 'الوظائف'},
  downloads: {en: 'Downloads', ar: 'التحميلات'},
  sectors: {en: 'Sectors', ar: 'القطاعات'},
  projects: {en: 'Projects', ar: 'المشاريع'},
  gallery: {en: 'Gallery', ar: 'المعرض'},
  photos: {en: 'Photos', ar: 'الصور'},
  videos: {en: 'Videos', ar: 'الفيديو'},
  team: {en: 'Team', ar: 'فريق العمل'},
  portfolio: {en: 'Portfolio', ar: 'المحفظة'},
  companyProfile: {en: 'Company Profile', ar: 'الملف التعريفي'},
  contactShort: {en: 'Contact', ar: 'تواصل'},
};

export const navLabels = {
  Home: {en: 'Home', ar: 'الرئيسية'},
  About: {en: 'About', ar: 'من نحن'},
  Services: {en: 'Services', ar: 'الخدمات'},
  Projects: {en: 'Projects', ar: 'المشاريع'},
  Gallery: {en: 'Gallery', ar: 'المعرض'},
  Photos: {en: 'Photos', ar: 'الصور'},
  Videos: {en: 'Videos', ar: 'الفيديو'},
  Portfolio: {en: 'Portfolio', ar: 'المحفظة'},
  'Company Profile': {en: 'Company Profile', ar: 'الملف التعريفي'},
  Sectors: {en: 'Sectors', ar: 'القطاعات'},
  Team: {en: 'Team', ar: 'فريق العمل'},
  Careers: {en: 'Careers', ar: 'الوظائف'},
  Blog: {en: 'Blog', ar: 'المدونة'},
  Contact: {en: 'Contact', ar: 'تواصل'},
  Downloads: {en: 'Downloads', ar: 'التحميلات'},
  'Project Enquiry': {en: 'Project Enquiry', ar: 'استفسار مشروع'},
};

/** @param {keyof typeof ui} key @param {'en'|'ar'} locale */
export function t(key, locale = 'en') {
  const entry = ui[key];
  if (!entry) return key;
  return locale === 'ar' ? entry.ar : entry.en;
}

/** @param {keyof typeof navLabels} key @param {'en'|'ar'} locale */
export function tNav(key, locale = 'en') {
  const entry = navLabels[key];
  if (!entry) return key;
  return locale === 'ar' ? entry.ar : entry.en;
}

export function isAr(locale) {
  return locale === 'ar';
}
