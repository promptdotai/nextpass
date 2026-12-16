import { Language } from '../types';

export interface TranslationDictionary {
  brandName: string;
  appSubtitle: string;
  futureTechHub: string;
  searchPlaceholder: string;
  selectLanguage: string;
  themeToggle: string;
  profileAdmin: string;
  tapToAdmin: string;
  connected: string;
  offline: string;

  // 4 Bottom Tabs
  tabRecent: string;
  tabCategory: string;
  tabVideoPdf: string;
  tabFavorite: string;

  // Recent Tab
  featuredHero: string;
  recentPosts: string;
  commentsCount: string;
  noItemsFound: string;

  // Business & AI Categories (Strict 8 categories)
  catAiTools: string;
  catBusinessFinance: string;
  catProductivity: string;
  catStartupGuides: string;
  catAiPrompts: string;
  catTechNews: string;
  catTechBusinessBlog: string;
  catPdfBooks: string;
  catVideoTutorials: string;

  // Legacy Category Aliases (prevents any backward compatibility issues)
  catTools: string;
  catSocial: string;
  catGames: string;
  catTutorials: string;
  catSecurity: string;
  catTechnology: string;
  catAi: string;
  catApps: string;
  catVideos: string;
  catAndroid: string;

  allCategories: string;
  exploreByCategory: string;
  noCategoryItems: string;
  itemsFoundText: string;

  // Video & PDF Tab
  filterVideos: string;
  filterPdfs: string;
  playVideo: string;
  readBook: string;
  watchNow: string;
  downloadPdf: string;
  pages: string;
  author: string;

  // Favorites Tab
  favoritesTitle: string;
  favoritesSubtitle: string;
  noFavoritesYet: string;
  favoritesEmptyHint: string;
  explore: string;
  removeSaved: string;

  // Comments
  comments: string;
  leaveComment: string;
  postComment: string;
  noCommentsYet: string;
  yourName: string;
  anonymousUser: string;
  justNow: string;

  // Actions & Modals
  downloadApk: string;
  downloading: string;
  share: string;
  bookmark: string;
  bookmarked: string;
  readInApp: string;
  close: string;
  back: string;
  cancel: string;
  views: string;
  reads: string;
  size: string;
  version: string;
  rating: string;
  aboutPost: string;
  verifiedApk: string;
  fullPdfDoc: string;
  linkCopied: string;
  options: string;

  // Read Mode
  readMode: string;
  fontSize: string;
  fontNormal: string;
  fontMedium: string;
  fontLarge: string;
  inspirationalQuote: string;

  // Native Ads & Interstitial (Google AdMob / AdSense compliant)
  sponsored: string;
  adTag: string;
  advertisementLabel: string;
  installNow: string;
  adBreak: string;
  skipAd: string;
  continueTo: string;
  waitSeconds: string;
  adHeadline: string;
  adBody: string;

  // Legal & Compliance Pages
  legalPrivacyPolicy: string;
  legalTermsOfService: string;
  legalDisclaimerDmca: string;
  legalAboutContact: string;
  legalTitle: string;
  legalSubtitle: string;
  cookieConsentTitle: string;
  cookieConsentDesc: string;
  cookieAcceptAll: string;
  cookieEssentialOnly: string;
  cookieLearnMore: string;
  contactUsTitle: string;
  contactUsDesc: string;
  formName: string;
  formEmail: string;
  formSubject: string;
  formMessage: string;
  formSubmit: string;
  formSubmitted: string;
  allRightsReserved: string;

  // Admin
  adminTitle: string;
  secretTriggerHint: string;
  scrollToTop?: string;

  // Google Play Official Store & YouTube Flow
  getOnGooglePlay: string;
  visitOfficialApp: string;
  downloadApp: string;
  officialStoreSafeVerified: string;
  officialVerifiedResource: string;
  minRead: string;
  authorEditorial: string;
  relatedArticles: string;
  seoTabTitle: string;
  sitemapGenerated: string;
  downloadSitemap: string;
  gscVerificationLabel: string;
  verifiedOfficialStoreNotice: string;
  verifiedOfficialWebNotice: string;
  redirectingToStore: string;
  watchOnYouTube: string;
  subscribeOnYouTube: string;
}

export const LANGUAGES: { id: Language; label: string; nativeName: string; dir: 'ltr' | 'rtl' }[] = [
  { id: 'en', label: 'English', nativeName: 'English', dir: 'ltr' },
  { id: 'am', label: 'Amharic', nativeName: 'አማርኛ', dir: 'ltr' },
  { id: 'om', label: 'Afaan Oromo', nativeName: 'Afaan Oromoo', dir: 'ltr' },
  { id: 'ti', label: 'Tigrinya', nativeName: 'ትግርኛ', dir: 'ltr' },
  { id: 'ar', label: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
];

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    brandName: 'Nextpass',
    appSubtitle: 'AI Tools, Business & Finance Hub & Startup Guides',
    futureTechHub: 'Business & AI Hub',
    searchPlaceholder: 'Search AI tools, business finance, startup guides...',
    selectLanguage: 'Language',
    themeToggle: 'Toggle Theme',
    profileAdmin: 'Profile / Compliance & Admin',
    tapToAdmin: 'more taps to Admin',
    connected: 'Supabase Connected',
    offline: 'Offline Mode',

    tabRecent: 'Recent',
    tabCategory: 'Categories',
    tabVideoPdf: 'Video & PDF',
    tabFavorite: 'Favorite',

    featuredHero: 'Featured Insight',
    recentPosts: 'Latest Business & AI Insights',
    commentsCount: 'Comments',
    noItemsFound: 'No content found matching your search.',

    // Business & AI Categories
    catAiTools: 'AI Tools',
    catBusinessFinance: 'Business & Finance',
    catProductivity: 'Productivity',
    catStartupGuides: 'Startup Guides',
    catAiPrompts: 'AI Prompts',
    catTechNews: 'Tech News',
    catTechBusinessBlog: 'Tech & Business Blog',
    catPdfBooks: 'E-Books (PDF)',
    catVideoTutorials: 'Video Tutorials',

    // Legacy Aliases
    catTools: 'AI Tools',
    catSocial: 'Tech News',
    catGames: 'Productivity',
    catTutorials: 'Startup Guides',
    catSecurity: 'Business & Finance',
    catTechnology: 'Tech News',
    catAi: 'AI Tools',
    catApps: 'AI Tools',
    catVideos: 'Video Tutorials',
    catAndroid: 'Business & Finance',

    allCategories: 'Business & AI Categories',
    exploreByCategory: 'Curated AI tools, startup guides, digital finance, and verified media',
    noCategoryItems: 'No content published in this category yet.',
    itemsFoundText: 'insights and tools available',

    filterVideos: 'Video Tutorials',
    filterPdfs: 'E-Books (PDF)',
    playVideo: 'Watch Tutorial',
    readBook: 'Read Guide',
    watchNow: 'Watch Now',
    downloadPdf: 'Download PDF',
    pages: 'pages',
    author: 'Author',

    favoritesTitle: 'Your Saved Library',
    favoritesSubtitle: 'Bookmarks saved locally for offline study & quick reference',
    noFavoritesYet: 'No saved items yet',
    favoritesEmptyHint: 'Tap the bookmark icon on any guide, tool, or video to save it here.',
    explore: 'Explore Insights',
    removeSaved: 'Remove Bookmark',

    comments: 'Discussion & Feedback',
    leaveComment: 'Share constructive insight or question...',
    postComment: 'Submit',
    noCommentsYet: 'No discussions yet. Be the first to start the conversation!',
    yourName: 'Your Name (Optional)',
    anonymousUser: 'Nextpass Professional',
    justNow: 'Just now',

    downloadApk: 'Download APK',
    downloading: 'Downloading...',
    share: 'Share',
    bookmark: 'Save',
    bookmarked: 'Saved',
    readInApp: 'Read In-App',
    close: 'Close',
    back: 'Back',
    cancel: 'Cancel',
    views: 'views',
    reads: 'reads',
    size: 'Size',
    version: 'Version',
    rating: 'Rating',
    aboutPost: 'About this resource',
    verifiedApk: 'Official Verified APK (Google Play Safe)',
    fullPdfDoc: 'Full Digital Publication',
    linkCopied: 'Link copied to clipboard!',
    options: 'Options',

    readMode: 'Reader Mode',
    fontSize: 'Font Size',
    fontNormal: 'A',
    fontMedium: 'A+',
    fontLarge: 'A++',
    inspirationalQuote: '«Continuous progress begins with actionable intelligence. Nextpass equips forward-thinking founders and professionals with verified tools.»',

    sponsored: 'Sponsored',
    adTag: 'AD',
    advertisementLabel: 'Advertisement',
    installNow: 'Learn More / Open',
    adBreak: 'Short Ad Break',
    skipAd: 'Skip Ad',
    continueTo: 'Continue to',
    waitSeconds: 'seconds remaining...',
    adHeadline: 'Nextpass AI Cloud & Enterprise Digital Solutions',
    adBody: 'High-speed cloud processing, verified finance tools, and secure Android resources.',

    // Compliance & Legal
    legalPrivacyPolicy: 'Privacy Policy',
    legalTermsOfService: 'Terms of Service',
    legalDisclaimerDmca: 'Disclaimer & DMCA',
    legalAboutContact: 'About Us & Contact',
    legalTitle: 'Compliance & Legal Center',
    legalSubtitle: 'Google Play Data Safety, AdMob/AdSense & GDPR/CCPA Standards',
    cookieConsentTitle: 'Cookie & Privacy Consent',
    cookieConsentDesc: 'Nextpass uses cookies and device identifiers to deliver relevant content, measure analytics, and serve authorized Google AdSense and AdMob ads.',
    cookieAcceptAll: 'Accept All',
    cookieEssentialOnly: 'Essential Only',
    cookieLearnMore: 'Privacy Policy',
    contactUsTitle: 'Contact Nextpass Team',
    contactUsDesc: 'Have questions, partnership inquiries, or a copyright notification? Reach out directly.',
    formName: 'Full Name',
    formEmail: 'Email Address',
    formSubject: 'Subject',
    formMessage: 'Message',
    formSubmit: 'Send Message',
    formSubmitted: 'Thank you! Your message has been received by our compliance team.',
    allRightsReserved: 'All rights reserved.',

    adminTitle: 'Nextpass Administration & Content Manager',
    secretTriggerHint: 'Tap the profile icon 5 times or navigate to ?admin=true',

    // Google Play & YouTube Flow
    getOnGooglePlay: 'Get on Google Play',
    visitOfficialApp: 'Visit Official App',
    downloadApp: 'Download',
    officialStoreSafeVerified: 'Official & Verified Resource',
    officialVerifiedResource: 'Official & Verified Resource',
    minRead: 'min read',
    authorEditorial: 'Nextpass Editorial',
    relatedArticles: 'Related Articles & Insights',
    seoTabTitle: 'SEO & Search Console',
    sitemapGenerated: 'Dynamic Sitemap XML Ready',
    downloadSitemap: 'Download sitemap.xml',
    gscVerificationLabel: 'Google Search Console Verification Token',
    verifiedOfficialStoreNotice: 'Verified Official Link • Redirects to Google Play',
    verifiedOfficialWebNotice: 'Verified Official Link • Redirects to Developer Website',
    redirectingToStore: 'Redirecting to Official Store...',
    watchOnYouTube: 'Watch on YouTube',
    subscribeOnYouTube: 'Watch & Subscribe on YouTube',
  },

  am: {
    brandName: 'Nextpass',
    appSubtitle: 'የAI መሳሪያዎች፣ የቢዝነስ ፋይናንስ እና ስታርትአፕ ማዕከል',
    futureTechHub: 'የቢዝነስ እና AI ማዕከል',
    searchPlaceholder: 'የAI መሳሪያዎች፣ የቢዝነስ እና ፋይናንስ፣ ስታርትአፕ ፈልግ...',
    selectLanguage: 'ቋንቋ ይምረጡ',
    themeToggle: 'ገጽታ ቀይር',
    profileAdmin: 'መገለጫ / ህጋዊ መመሪያዎች እና አድሚን',
    tapToAdmin: 'ጠቅታ ይቀራል ወደ አድሚን',
    connected: 'Supabase ተገናኝቷል',
    offline: 'ከመስመር ውጭ (Offline)',

    tabRecent: 'የቅርብ ጊዜ',
    tabCategory: 'ምድቦች',
    tabVideoPdf: 'ቪዲዮ እና PDF',
    tabFavorite: 'ተወዳጆች',

    featuredHero: 'ተመራጭ መረጃ',
    recentPosts: 'የቅርብ ጊዜ የቢዝነስ እና AI መረጃዎች',
    commentsCount: 'አስተያየቶች',
    noItemsFound: 'ምንም የተገኘ መረጃ የለም።',

    // Business & AI Categories
    catAiTools: 'የAI መሳሪያዎች',
    catBusinessFinance: 'ቢዝነስ እና ፋይናንስ',
    catProductivity: 'ምርታማነት',
    catStartupGuides: 'የስታርትአፕ መመሪያዎች',
    catAiPrompts: 'የAI ጥያቄዎች (Prompts)',
    catTechNews: 'የቴክኖሎጂ ዜናዎች',
    catPdfBooks: 'የኢ-መጽሐፍት (PDF)',
    catVideoTutorials: 'የቪዲዮ ትምህርቶች',

    // Legacy Aliases
    catTools: 'የAI መሳሪያዎች',
    catSocial: 'የቴክኖሎጂ ዜናዎች',
    catGames: 'ምርታማነት',
    catTutorials: 'የስታርትአፕ መመሪያዎች',
    catSecurity: 'ቢዝነስ እና ፋይናንስ',
    catTechnology: 'የቴክኖሎጂ ዜናዎች',
    catAi: 'የAI መሳሪያዎች',
    catApps: 'የAI መሳሪያዎች',
    catVideos: 'የቪዲዮ ትምህርቶች',
    catAndroid: 'ቢዝነስ እና ፋይናንስ',

    allCategories: 'የቢዝነስ እና AI ምድቦች',
    exploreByCategory: 'የተመረጡ የAI መሳሪያዎች፣ የስታርትአፕ መመሪያዎች እና የፋይናንስ መረጃዎች',
    noCategoryItems: 'በዚህ ምድብ ውስጥ እስካሁን ምንም መረጃ አልተጫነም።',
    itemsFoundText: 'መረጃዎችና መሳሪያዎች ተገኝተዋል',

    filterVideos: 'የቪዲዮ ትምህርቶች',
    filterPdfs: 'የኢ-መጽሐፍት (PDF)',
    playVideo: 'ትምህርት ተመልከት',
    readBook: 'መመሪያ አንብብ',
    watchNow: 'አሁን ተመልከት',
    downloadPdf: 'PDF አውርድ',
    pages: 'ገጾች',
    author: 'ደራሲ',

    favoritesTitle: 'የተቀመጡ ተወዳጆች',
    favoritesSubtitle: 'ለበኋላ ያኖሯቸው የቢዝነስ እና AI መረጃዎች',
    noFavoritesYet: 'እስካሁን ምንም አልተቀመጠም',
    favoritesEmptyHint: 'የሚወዱትን መረጃ ወይም መጽሐፍ በልብ ምልክቱ በማስቀመጥ እዚህ ማግኘት ይችላሉ።',
    explore: 'መረጃዎችን አስስ',
    removeSaved: 'ከተወዳጅ አስወጣ',

    comments: 'ውይይት እና አስተያየት',
    leaveComment: 'አስተያየትዎን ወይም ጥያቄዎን ያስፍሩ...',
    postComment: 'ላክ',
    noCommentsYet: 'እስካሁን ምንም አስተያየት አልተሰጠም። እርስዎ የመጀመሪያው ይሁኑ!',
    yourName: 'ስምዎ (አማራጭ)',
    anonymousUser: 'የNextpass ተጠቃሚ',
    justNow: 'አሁን',

    downloadApk: 'APK አውርድ',
    downloading: 'በማውረድ ላይ...',
    share: 'አጋራ',
    bookmark: 'አስቀምጥ',
    bookmarked: 'ተቀምጧል',
    readInApp: 'በመተግበሪያው አንብብ',
    close: 'ዝጋ',
    back: 'ተመለስ',
    cancel: 'ይቅር',
    views: 'ዕይታዎች',
    reads: 'አንባቢዎች',
    size: 'መጠን',
    version: 'ሥሪት',
    rating: 'ደረጃ',
    aboutPost: 'ስለ መረጃው',
    verifiedApk: 'ይፋዊ ደህንነቱ የተረጋገጠ APK',
    fullPdfDoc: 'ሙሉ ዲጂታል ሰነድ',
    linkCopied: 'ሊንኩ ተገልብጧል!',
    options: 'ተጨማሪ አማራጮች',

    readMode: 'የንባብ ሁነታ',
    fontSize: 'የፊደል መጠን',
    fontNormal: 'መደበኛ',
    fontMedium: 'መካከለኛ',
    fontLarge: 'ትልቅ',
    inspirationalQuote: '«እውቀት የነጻነት እና የስልጣኔ መሰረት ናት። ማንበብ የነፍስ ምግብ ነው፤ አዕምሮን ያሰፋል፣ አዲስ እይታን ያጎናጽፋል።»',

    sponsored: 'ስፖንሰር የተደረገ',
    adTag: 'ማስታወቂያ',
    advertisementLabel: 'ማስታወቂያ (AD)',
    installNow: 'ተጨማሪ እይ / ክፈት',
    adBreak: 'አጭር ማስታወቂያ',
    skipAd: 'ዝለል',
    continueTo: 'ቀጥል ወደ',
    waitSeconds: 'ሰከንዶች ይጠብቁ...',
    adHeadline: 'የNextpass ፈጣን የደመና ቴክኖሎጂ እና የቢዝነስ አፖች',
    adBody: 'ደህንነታቸው የተጠበቁ የAI መሳሪያዎች፣ የቢዝነስ ሶፍትዌሮች እና መጻሕፍት በቀጥታ በስልክዎ ላይ።',

    // Compliance & Legal
    legalPrivacyPolicy: 'የግላዊነት ፖሊሲ',
    legalTermsOfService: 'የአገልግሎት ውሎች',
    legalDisclaimerDmca: 'ማስተባበያ እና የDMCA ፖሊሲ',
    legalAboutContact: 'ስለ እኛ እና አድራሻ',
    legalTitle: 'ህጋዊ እና የፖሊሲ ማዕከል',
    legalSubtitle: 'የGoogle Play እና AdMob/AdSense ህጋዊ ጥበቃ መመሪያዎች',
    cookieConsentTitle: 'የኩኪ እና ግላዊነት ምርጫ',
    cookieConsentDesc: 'Nextpass ተጠቃሚዎች ተስማሚ ማስታወቂያዎችን እና የተሻሻለ አገልግሎት እንዲያገኙ ኩኪዎችን እና የመሳሪያ መለያዎችን ይጠቀማል።',
    cookieAcceptAll: 'ሁሉንም ተቀበል',
    cookieEssentialOnly: 'አስፈላጊውን ብቻ',
    cookieLearnMore: 'የግላዊነት ፖሊሲ',
    contactUsTitle: 'ያግኙን',
    contactUsDesc: 'ማንኛውም ጥያቄ፣ የንግድ አጋርነት ወይም የቅጂ መብት ጥያቄ ካለዎት ይጻፉልን።',
    formName: 'ሙሉ ስም',
    formEmail: 'የኢሜይል አድራሻ',
    formSubject: 'ርዕስ',
    formMessage: 'መልእክት',
    formSubmit: 'መልእክት ላክ',
    formSubmitted: 'እናመሰግናለን! መልእክትዎ ለNextpass የህግ እና ድጋፍ ክፍል ደርሷል።',
    allRightsReserved: 'መብቱ በህግ የተጠበቀ ነው።',

    adminTitle: 'Nextpass አድሚን ዳሽቦርድ',
    secretTriggerHint: 'የመገለጫ ምልክቱን 5 ጊዜ በመጫን ወይም በ/admin ይግቡ',

    // Google Play & YouTube Flow
    getOnGooglePlay: 'ከGoogle Play ያግኙ',
    visitOfficialApp: 'ወደ ይፋዊው አፕ ይሂዱ',
    downloadApp: 'አውርድ',
    officialStoreSafeVerified: 'ይፋዊ እና የተረጋገጠ መረጃ/ፋይል',
    officialVerifiedResource: 'ይፋዊ እና የተረጋገጠ መረጃ/ፋይል',
    catTechBusinessBlog: 'የቴክ እና ቢዝነስ ብሎግ',
    minRead: 'ደቂቃ ንባብ',
    authorEditorial: 'የNextpass አዘጋጅ ክፍል',
    relatedArticles: 'ተዛማጅ ጽሑፎች እና መረጃዎች',
    seoTabTitle: 'SEO እና Search Console',
    sitemapGenerated: 'የሳይትማፕ XML ተዘጋጅቷል',
    downloadSitemap: 'sitemap.xml አውርድ',
    gscVerificationLabel: 'የGoogle Search Console ማረጋገጫ ኮድ',
    verifiedOfficialStoreNotice: 'የተረጋገጠ ይፋዊ አገናኝ • ወደ Google Play ያቀናል',
    verifiedOfficialWebNotice: 'የተረጋገጠ ይፋዊ አገናኝ • ወደ አልሚው ድረ-ገጽ ያቀናል',
    redirectingToStore: 'ወደ ይፋዊው መደብር በማቀናት ላይ...',
    watchOnYouTube: 'በYouTube ይመልከቱ',
    subscribeOnYouTube: 'በYouTube ይመልከቱ እና ሰብስክራይብ ያድርጉ',
  },

  om: {
    brandName: 'Nextpass',
    appSubtitle: 'Meeshaalee AI, Daldala fi Qajeelfama Ijaarsa Daldalaa',
    futureTechHub: 'Wiirtuu Daldalaa fi AI',
    searchPlaceholder: 'Meeshaalee AI, faayinaansii fi daldala barbaadi...',
    selectLanguage: 'Afaan Filadhu',
    themeToggle: 'Bifa Jijjiiri',
    profileAdmin: 'Piroofayilii / Seera fi Admin',
    tapToAdmin: 'tuqaalee gara Adminitti hafan',
    connected: 'Supabase Walqabateera',
    offline: 'Offline',

    tabRecent: 'Haaraa',
    tabCategory: 'Ramaddii',
    tabVideoPdf: 'Viidiyoo fi PDF',
    tabFavorite: 'Jaallatamoo',

    featuredHero: 'Odeeffannoo Filatamaa',
    recentPosts: 'Odeeffannoo Daldalaa fi AI Dhiyoo',
    commentsCount: 'Yaadota',
    noItemsFound: 'Wanti barbaaddan hin argamne.',

    // Business & AI Categories
    catAiTools: 'Meeshaalee AI',
    catBusinessFinance: 'Daldala fi Faayinaansii',
    catProductivity: 'Oomishtummaa',
    catStartupGuides: 'Qajeelfama Ijaarsa Daldalaa',
    catAiPrompts: 'Ajajawwan AI (Prompts)',
    catTechNews: 'Oduu Teeknoolojii',
    catPdfBooks: 'E-Kitaabota (PDF)',
    catVideoTutorials: 'Barnoota Viidiyoo',

    // Legacy Aliases
    catTools: 'Meeshaalee AI',
    catSocial: 'Oduu Teeknoolojii',
    catGames: 'Oomishtummaa',
    catTutorials: 'Qajeelfama Ijaarsa Daldalaa',
    catSecurity: 'Daldala fi Faayinaansii',
    catTechnology: 'Oduu Teeknoolojii',
    catAi: 'Meeshaalee AI',
    catApps: 'Meeshaalee AI',
    catVideos: 'Barnoota Viidiyoo',
    catAndroid: 'Daldala fi Faayinaansii',

    allCategories: 'Ramaddii Daldalaa fi AI',
    exploreByCategory: 'Meeshaalee AI, qajeelfama daldalaa fi kitaabota ramaddiin sakatta\'aa',
    noCategoryItems: 'Ramaddii kana keessatti wanti maxxanfame hin jiru.',
    itemsFoundText: 'odeeffannoon argamaniiru',

    filterVideos: 'Barnoota Viidiyoo',
    filterPdfs: 'E-Kitaabota (PDF)',
    playVideo: 'Barnoota Ilaali',
    readBook: 'Qajeelfama Dubbisi',
    watchNow: 'Amma Ilaali',
    downloadPdf: 'PDF Buufadhu',
    pages: 'fuulawwan',
    author: 'Barreessaa',

    favoritesTitle: 'Kan Jaallataman',
    favoritesSubtitle: 'Barruulee fi meeshaalee boodaaf olkaa’aman',
    noFavoritesYet: 'Ammaaf homtuu hin olkaa’amne',
    favoritesEmptyHint: 'Mallattoo onnee cuquusuun appii fi barruulee asitti olkaa’uu dandeessu.',
    explore: 'Odeeffannoo Sakatta\'i',
    removeSaved: 'Olkaa’aa irraa Haqi',

    comments: 'Yaadota fi Marii',
    leaveComment: 'Yaada keessan asitti barreessaa...',
    postComment: 'Ergi',
    noCommentsYet: 'Hanga ammaatti yaanni hin kennamne. Jalqabaa ta’aa!',
    yourName: 'Maqaa Kee (Filannoo)',
    anonymousUser: 'Fayyadamaa Nextpass',
    justNow: 'Amma',

    downloadApk: 'APK Buufadhu',
    downloading: 'Buufamaa jira...',
    share: 'Qoodi',
    bookmark: 'Olkaayi',
    bookmarked: 'Olkaa’ameera',
    readInApp: 'Appii Keessatti Dubbisi',
    close: 'Cufi',
    back: 'Duubatti',
    cancel: 'Dhiisi',
    views: 'ilaalamaniiru',
    reads: 'dubbifamaniiru',
    size: 'Hammamtaa',
    version: 'Gosa',
    rating: 'Sadarkaa',
    aboutPost: 'Waa’ee Odeeffannoo Kanaa',
    verifiedApk: 'APK Qulqullinni Mirkanaa\'e',
    fullPdfDoc: 'Sanada PDF Guutuu',
    linkCopied: 'Geessituun garagalfameera!',
    options: 'Filannoowwan',

    readMode: 'Haala Dubbisaa',
    fontSize: 'Guddina Qubee',
    fontNormal: 'A',
    fontMedium: 'A+',
    fontLarge: 'A++',
    inspirationalQuote: '«Beekumsi bu\'uura bilisummaa fi guddinaati. Dubbisuun sammuu gabbisa.»',

    sponsored: 'Ispoonsara',
    adTag: 'Beeksisa',
    advertisementLabel: 'Beeksisa (AD)',
    installNow: 'Bani / Dabalata',
    adBreak: 'Beeksisa Gabaabaa',
    skipAd: 'Darbi',
    continueTo: 'Itti Fufi gara',
    waitSeconds: 'sakandii eegaa...',
    adHeadline: 'Nextpass Kilaawudii fi Meeshaalee Daldala Dijitaalaa',
    adBody: 'Appiiwwan AI fi kitaabota PDF amansiisoo kallattiin bilbila keessan irratti buufadhaa.',

    // Compliance & Legal
    legalPrivacyPolicy: 'Imaammata Qulqullina Dhuunfaa',
    legalTermsOfService: 'Waliigaltee Tajaajilaa',
    legalDisclaimerDmca: 'Ibsa fi Seera DMCA',
    legalAboutContact: 'Waa’ee Keenya fi Qunnamtii',
    legalTitle: 'Wiirtuu Seeraa fi Imaammataa',
    legalSubtitle: 'Ulaagaalee Google Play fi AdMob/AdSense Guutuu',
    cookieConsentTitle: 'Hayyama Kuukii fi Qulqullina Dhuunfaa',
    cookieConsentDesc: 'Nextpass beeksisa Google AdSense fi AdMob sirrii ta\'e dhiyeessuuf kuukiitti fayyadama.',
    cookieAcceptAll: 'Hundumaa Fudhadhu',
    cookieEssentialOnly: 'Barbaachisaa Qofa',
    cookieLearnMore: 'Imaammata Qulqullina Dhuunfaa',
    contactUsTitle: 'Nu Qunnamaa',
    contactUsDesc: 'Gaaffii ykn yaada qabdaniif nu qunnamaa.',
    formName: 'Maqaa Guutuu',
    formEmail: 'Teessoo Imeeyilii',
    formSubject: 'Mata Duree',
    formMessage: 'Ergaa',
    formSubmit: 'Ergaa Ergi',
    formSubmitted: 'Galatoomaa! Ergaan keessan nu gaheera.',
    allRightsReserved: 'Mirgi hundi seeraan eegamaadha.',

    adminTitle: 'Nextpass Admin Daashboordii',
    secretTriggerHint: 'Mallattoo piroofaayilii si’a 5 tuqaa ykn /admin fayyadamaa',

    // Google Play & YouTube Flow
    getOnGooglePlay: 'Google Play Irraa Buufadhaa',
    visitOfficialApp: 'Gara Appii Qajeelaatti Imalaa',
    downloadApp: 'Buufadhu',
    officialStoreSafeVerified: 'Qabeenya Qajeelaa fi Mirkanaa\'e',
    officialVerifiedResource: 'Qabeenya Qajeelaa fi Mirkanaa\'e',
    catTechBusinessBlog: 'Biloogii Teek fi Daldalaa',
    minRead: 'Daqiiqaa',
    authorEditorial: 'Gulaala Nextpass',
    relatedArticles: 'Barreeffamoota Walqabatan',
    seoTabTitle: 'SEO fi Search Console',
    sitemapGenerated: 'Sitemap XML Qophaa\'eera',
    downloadSitemap: 'sitemap.xml Buufadhu',
    gscVerificationLabel: 'Koodii Mirkaneessa Google Search Console',
    verifiedOfficialStoreNotice: 'Geessituu Qajeelaa Mirkanaa\'e • Gara Google Playtti Geessa',
    verifiedOfficialWebNotice: 'Geessituu Qajeelaa Mirkanaa\'e • Gara Marsariitii Hojjettootaatti Geessa',
    redirectingToStore: 'Gara kuusaa appitti geessaa jira...',
    watchOnYouTube: 'YouTube Irratti Daawwadhaa',
    subscribeOnYouTube: 'YouTube Irratti Daawwadhaatii Subscribe Godhaa',
  },

  ti: {
    brandName: 'Nextpass',
    appSubtitle: 'መሳርሒታት AI፣ ቢዝነስን መምርሒታት ስታርትኣፕን',
    futureTechHub: 'ናይ ቢዝነስን AI ማእከል',
    searchPlaceholder: 'መሳርሒታት AI፣ ቢዝነስን ፋይናንስን ድለይ...',
    selectLanguage: 'ቋንቋ ምረጽ',
    themeToggle: 'ገጽታ ቀይር',
    profileAdmin: 'መግለጺ / ሕጊን ኣድሚንን',
    tapToAdmin: 'ጠውቂ ይተርፍ ናብ ኣድሚን',
    connected: 'Supabase ተተሓሒዙ',
    offline: 'Offline',

    tabRecent: 'ናይ ቀረባ',
    tabCategory: 'ምድባት',
    tabVideoPdf: 'ቪዲዮን PDFን',
    tabFavorite: 'ዝፈተዉ',

    featuredHero: 'ፍሉይ ሓበሬታ',
    recentPosts: 'ናይ ቀረባ እዋን ቢዝነስን AI ጽሑፋት',
    commentsCount: 'ርእይቶታት',
    noItemsFound: 'ዝተረኽበ ሓበሬታ የለን።',

    // Business & AI Categories
    catAiTools: 'መሳርሒታት AI',
    catBusinessFinance: 'ቢዝነስን ፋይናንስን',
    catProductivity: 'ፍሪያትነት',
    catStartupGuides: 'መምርሒ ስታርትኣፕ',
    catAiPrompts: 'ናይ AI ሕቶታት (Prompts)',
    catTechNews: 'ናይ ቴክኖሎጂ ዜናታት',
    catPdfBooks: 'ናይ PDF መጻሕፍቲ',
    catVideoTutorials: 'ናይ ቪዲዮ ትምህርትታት',

    // Legacy Aliases
    catTools: 'መሳርሒታት AI',
    catSocial: 'ናይ ቴክኖሎጂ ዜናታት',
    catGames: 'ፍሪያትነት',
    catTutorials: 'መምርሒ ስታርትኣፕ',
    catSecurity: 'ቢዝነስን ፋይናንስን',
    catTechnology: 'ናይ ቴክኖሎጂ ዜናታት',
    catAi: 'መሳርሒታት AI',
    catApps: 'መሳርሒታት AI',
    catVideos: 'ናይ ቪዲዮ ትምህርትታት',
    catAndroid: 'ቢዝነስን ፋይናንስን',

    allCategories: 'ምድባት ቢዝነስን AIን',
    exploreByCategory: 'ዝተመርጹ ናይ AI መሳርሒታትን ናይ ስታርትኣፕ መምርሒታትን ብምድብ ርኣዩ',
    noCategoryItems: 'ኣብዚ ምድብ ክሳብ ሕጂ ዝተጻዕነ ሓበሬታ የለን።',
    itemsFoundText: 'ሓበሬታታት ተረኺቦም',

    filterVideos: 'ናይ ቪዲዮ ትምህርትታት',
    filterPdfs: 'ናይ PDF መጻሕፍቲ',
    playVideo: 'ትምህርቲ ርአ',
    readBook: 'መምርሒ ኣንብብ',
    watchNow: 'ሕጂ ተዓዘብ',
    downloadPdf: 'PDF ኣውርድ',
    pages: 'ገጻት',
    author: 'ደራሲ',

    favoritesTitle: 'ዝተዓቀቡ ፍቱዋት',
    favoritesSubtitle: 'ንደሓር ዝተዓቀቡ ጽሑፋት፣ ኣፕስን መጻሕፍትን',
    noFavoritesYet: 'ክሳብ ሕጂ ዝተዓቀበ የለን',
    favoritesEmptyHint: 'ናይ ልቢ ምልክት ብምጥዋቕ ዝፈተኽዎ ኣብዚ ክትዕቅቡ ትኽእሉ ኢኹም።',
    explore: 'ሓበሬታታት ዳህስስ',
    removeSaved: 'ካብ ፍቱዋት ኣውጽእ',

    comments: 'ርእይቶታትን ምይይጥን',
    leaveComment: 'ርእይቶኹም ኣብዚ ጸሓፉ...',
    postComment: 'ስደድ',
    noCommentsYet: 'ክሳብ ሕጂ ዝተዋህበ ርእይቶ የለን። ቀዳማይ ኩን!',
    yourName: 'ስምካ (ናይ ምርጫ)',
    anonymousUser: 'ተጠቃሚ Nextpass',
    justNow: 'ሕጂ',

    downloadApk: 'APK ኣውርድ',
    downloading: 'ይወርድ ኣሎ...',
    share: 'ኣካፍል',
    bookmark: 'ዕቀብ',
    bookmarked: 'ተዓቒቡ',
    readInApp: 'ኣብ ውሽጢ መተግበሪ ኣንብብ',
    close: 'ዕጾ',
    back: 'ተመለስ',
    cancel: 'ይቕረታ',
    views: 'ተራእዩ',
    reads: 'ተነቢቡ',
    size: 'መጠን',
    version: 'ስሪት',
    rating: 'ደረጃ',
    aboutPost: 'ብዛዕባ እዚ ሓበሬታ',
    verifiedApk: 'ውሑስን ዝተረጋገጸን APK',
    fullPdfDoc: 'ምሉእ ዲጂታል ሰነድ',
    linkCopied: 'ሊንክ ተቐዲሑ ኣሎ!',
    options: 'ተወሳኺ ምርጫታት',

    readMode: 'ናይ ንባብ ሁነታ',
    fontSize: 'መጠን ፊደል',
    fontNormal: 'A',
    fontMedium: 'A+',
    fontLarge: 'A++',
    inspirationalQuote: '«ፍልጠት መሰረት ናጽነትን ስልጣነን እዩ። ንባብ ንኣእምሮ የሀብትሞ።»',

    sponsored: 'ስፖንሰር ዝተገብረ',
    adTag: 'መወዓውዒ',
    advertisementLabel: 'መወዓውዒ (AD)',
    installNow: 'ተወሳኺ ርአ / ኽፈት',
    adBreak: 'ሓጺር መወዓውዒ',
    skipAd: 'ሕለፍ',
    continueTo: 'ቀጽል ናብ',
    waitSeconds: 'ካልኢታት ተጸበ...',
    adHeadline: 'ናይ Nextpass ቅልጡፍ ናይ ቢዝነስ ኣፕስን ክላውድን',
    adBody: 'ውሑሳትን ቫይረስ ዘይብሎምን ናይ AI መሳርሒታትን መጻሕፍትን ብቐጥታ ኣብ ሞባይልካ።',

    // Compliance & Legal
    legalPrivacyPolicy: 'ፖሊሲ ውልቃዊ ድሕንነት',
    legalTermsOfService: 'ውዕል ኣገልግሎት',
    legalDisclaimerDmca: 'መተሓሳሰቢን DMCA ፖሊሲን',
    legalAboutContact: 'ብዛዕባናን ርክብን',
    legalTitle: 'ሕጋዊን ፖሊሲን ማእከል',
    legalSubtitle: 'ናይ Google Playን AdMob/AdSenseን ሕግታት ምኽባር',
    cookieConsentTitle: 'ናይ ኩኪን ድሕንነትን ምርጫ',
    cookieConsentDesc: 'Nextpass ንተጠቃሚ ዝምጥን መወዓውዒ ንምቕራብ ኩኪታትን መለለይ መሳርሒታትን ይጥቀም።',
    cookieAcceptAll: 'ንኹሉ ተቐበል',
    cookieEssentialOnly: 'ኣገዳሲ ጥራይ',
    cookieLearnMore: 'ፖሊሲ ድሕንነት',
    contactUsTitle: 'ተወከሱና',
    contactUsDesc: 'ዝኾነ ሕቶ ወይ ርእይቶ ምስ ዝህልወኩም ጸሓፉልና።',
    formName: 'ምሉእ ስም',
    formEmail: 'ኢመይል ኣድራሻ',
    formSubject: 'ኣርእስቲ',
    formMessage: 'መልእኽቲ',
    formSubmit: 'መልእኽቲ ስደድ',
    formSubmitted: 'የቐንየልና! መልእኽትኹም በጺሑና ኣሎ።',
    allRightsReserved: 'ኩሉ መሰል ብሕጊ ዝተሓለወ እዩ።',

    adminTitle: 'Nextpass ኣድሚን ዳሽቦርድ',
    secretTriggerHint: 'ምልክት መግለጺ 5 ግዜ ጠውቑ ወይ ብ/admin እተዉ',

    // Google Play & YouTube Flow
    getOnGooglePlay: 'ካብ Google Play ውሰዱ',
    visitOfficialApp: 'ናብቲ ወግዓዊ ኣፕ ኪዱ',
    downloadApp: 'ኣውርድ',
    officialStoreSafeVerified: 'ወግዓዊን ዝተረጋገጸን ሓበሬታ',
    officialVerifiedResource: 'ወግዓዊን ዝተረጋገጸን ሓበሬታ',
    catTechBusinessBlog: 'ናይ ቴክን ቢዝነስን ብሎግ',
    minRead: 'ደቒቕ ንባብ',
    authorEditorial: 'ኤዲቶሪያል Nextpass',
    relatedArticles: 'ተዛመድቲ ጽሑፋት',
    seoTabTitle: 'SEOን Search Consoleን',
    sitemapGenerated: 'ሳይትማፕ XML ተዳልዩ ኣሎ',
    downloadSitemap: 'sitemap.xml ኣውርድ',
    gscVerificationLabel: 'ናይ Google Search Console መረጋገጺ ኮድ',
    verifiedOfficialStoreNotice: 'ዝተረጋገጸ ወግዓዊ መላገቢ • ናብ Google Play የመልክት',
    verifiedOfficialWebNotice: 'ዝተረጋገጸ ወግዓዊ መላገቢ • ናብ ወግዓዊ መርበብ ሓበሬታ የመልክት',
    redirectingToStore: 'ናብ ወግዓዊ መደብር የቕንዕ ኣሎ...',
    watchOnYouTube: 'ኣብ YouTube ተዓዘቡ',
    subscribeOnYouTube: 'ኣብ YouTube ተዓዘቡን Subscribe ግበሩን',
  },

  ar: {
    brandName: 'نكست باس (Nextpass)',
    appSubtitle: 'أدوات الذكاء الاصطناعي، ريادة الأعمال والمالية وأدلة الشركات الناشئة',
    futureTechHub: 'مركز الأعمال والذكاء الاصطناعي',
    searchPlaceholder: 'ابحث في أدوات الذكاء الاصطناعي، المالية، الشركات الناشئة...',
    selectLanguage: 'اختر اللغة',
    themeToggle: 'تغيير المظهر',
    profileAdmin: 'الملف الشخصي / الشفافية والامتثال',
    tapToAdmin: 'نقرات متبقية للمسؤول',
    connected: 'متصل مع Supabase',
    offline: 'وضع غير متصل',

    tabRecent: 'الأحدث',
    tabCategory: 'الفئات',
    tabVideoPdf: 'فيديو و PDF',
    tabFavorite: 'المفضلة',

    featuredHero: 'محتوى مميز',
    recentPosts: 'أحدث مقالات الذكاء الاصطناعي وريادة الأعمال',
    commentsCount: 'تعليقات',
    noItemsFound: 'لم يتم العثور على محتوى يطابق بحثك.',

    // Business & AI Categories
    catAiTools: 'أدوات الذكاء الاصطناعي',
    catBusinessFinance: 'الأعمال والمالية',
    catProductivity: 'الإنتاجية وإدارة الوقت',
    catStartupGuides: 'أدلة الشركات الناشئة',
    catAiPrompts: 'أوامر الذكاء الاصطناعي (Prompts)',
    catTechNews: 'أخبار التكنولوجيا والابتكار',
    catPdfBooks: 'الكتب الرقمية (PDF)',
    catVideoTutorials: 'دروس الفيديو وشروحات عملية',

    // Legacy Aliases
    catTools: 'أدوات الذكاء الاصطناعي',
    catSocial: 'أخبار التكنولوجيا والابتكار',
    catGames: 'الإنتاجية وإدارة الوقت',
    catTutorials: 'أدلة الشركات الناشئة',
    catSecurity: 'الأعمال والمالية',
    catTechnology: 'أخبار التكنولوجيا والابتكار',
    catAi: 'أدوات الذكاء الاصطناعي',
    catApps: 'أدوات الذكاء الاصطناعي',
    catVideos: 'دروس الفيديو وشروحات عملية',
    catAndroid: 'الأعمال والمالية',

    allCategories: 'فئات الأعمال والذكاء الاصطناعي',
    exploreByCategory: 'استكشف أدوات الذكاء الاصطناعي والحلول المالية وأدلة الشركات الناشئة',
    noCategoryItems: 'لا يوجد محتوى منشور في هذا القسم حتى الآن.',
    itemsFoundText: 'موارد ومقالات متاحة',

    filterVideos: 'دروس الفيديو',
    filterPdfs: 'كتب وأدلة PDF',
    playVideo: 'مشاهدة الشرح',
    readBook: 'قراءة الدليل',
    watchNow: 'شاهد الآن',
    downloadPdf: 'تحميل PDF',
    pages: 'صفحة',
    author: 'المؤلف',

    favoritesTitle: 'مكتبتك المحفوظة',
    favoritesSubtitle: 'مقالات وأدلة محفوظة للرجوع إليها بدون إنترنت',
    noFavoritesYet: 'لا توجد عناصر محفوظة حتى الآن',
    favoritesEmptyHint: 'اضغط على زر القلب في أي محتوى لإضافته إلى مكتبتك المفضلة.',
    explore: 'استكشف الموارد',
    removeSaved: 'إزالة من المحفوظات',

    comments: 'النقاش والتعليقات',
    leaveComment: 'اكتب استفسارك أو تعليقك البناء...',
    postComment: 'إرسال',
    noCommentsYet: 'لا توجد تعليقات بعد. كن أول من يشارك في النقاش!',
    yourName: 'اسمك (اختياري)',
    anonymousUser: 'مستخدم نكست باس',
    justNow: 'الآن',

    downloadApk: 'تحميل ملف APK',
    downloading: 'جاري التحميل...',
    share: 'مشاركة',
    bookmark: 'حفظ',
    bookmarked: 'محفوظ',
    readInApp: 'قراءة داخل التطبيق',
    close: 'إغلاق',
    back: 'رجوع',
    cancel: 'إلغاء',
    views: 'مشاهدة',
    reads: 'قراءة',
    size: 'الحجم',
    version: 'الإصدار',
    rating: 'التقييم',
    aboutPost: 'حول هذا المورد',
    verifiedApk: 'ملف APK رسمي وآمن 100% متوافق مع متجر Google Play',
    fullPdfDoc: 'كتاب ودليل رقمي كامل',
    linkCopied: 'تم نسخ الرابط إلى الحافظة!',
    options: 'خيارات إضافية',

    readMode: 'وضع القراءة المريح',
    fontSize: 'حجم الخط',
    fontNormal: 'A',
    fontMedium: 'A+',
    fontLarge: 'A++',
    inspirationalQuote: '«المعرفة هي أساس التقدم المستمر. تمنحك نكست باس تجربة قراءة فريدة وموثوقة لتطوير الذات والمستقبل.»',

    sponsored: 'إعلان ممول',
    adTag: 'إعلان',
    advertisementLabel: 'إعلان رسمي',
    installNow: 'عرض المزيد / فتح',
    adBreak: 'فاصل إعلاني قصير',
    skipAd: 'تخطي الإعلان',
    continueTo: 'متابعة إلى',
    waitSeconds: 'ثوانٍ متبقية...',
    adHeadline: 'تخزين سحابي وحلول ذكاء اصطناعي للمؤسسات عبر نكست باس',
    adBody: 'تطبيقات أندرويد موثوقة وخالية من البرمجيات الضارة وأدوات رقمية مباشرة على هاتفك.',

    // Compliance & Legal
    legalPrivacyPolicy: 'سياسة الخصوصية',
    legalTermsOfService: 'شروط الاستخدام',
    legalDisclaimerDmca: 'إخلاء المسؤولية وحقوق الملكية (DMCA)',
    legalAboutContact: 'من نحن والاتصال',
    legalTitle: 'مركز الشفافية والامتثال القانوني',
    legalSubtitle: 'متوافق مع سياسات Google Play و AdMob / AdSense و GDPR',
    cookieConsentTitle: 'إعدادات ملفات تعريف الارتباط والخصوصية',
    cookieConsentDesc: 'تستخدم منصة نكست باس ملفات تعريف الارتباط ومعرفات الأجهزة لتخصيص المحتوى وتحليل الزيارات وتقديم إعلانات موثوقة عبر شبكتي Google AdSense و AdMob.',
    cookieAcceptAll: 'قبول الكل',
    cookieEssentialOnly: 'الملفات الأساسية فقط',
    cookieLearnMore: 'سياسة الخصوصية',
    contactUsTitle: 'تواصل مع فريق نكست باس',
    contactUsDesc: 'هل لديك استفسار، اقتراح لشراكة تجارية، أو إشعار بحقوق الملكية الفكرية؟ نسعد بالتواصل معك.',
    formName: 'الاسم الكامل',
    formEmail: 'البريد الإلكتروني',
    formSubject: 'الموضوع',
    formMessage: 'نص الرسالة',
    formSubmit: 'إرسال الرسالة',
    formSubmitted: 'شكراً لتواصلك! تم استلام رسالتك وسيقوم فريق الامتثال بالرد قريباً.',
    allRightsReserved: 'جميع الحقوق محفوظة.',

    adminTitle: 'لوحة تحكم نكست باس',
    secretTriggerHint: 'انقر على أيقونة المستخدم 5 مرات للدخول إلى لوحة التحكم',

    // Google Play & YouTube Flow
    getOnGooglePlay: 'تثبيت من Google Play',
    visitOfficialApp: 'زيارة التطبيق الرسمي',
    downloadApp: 'تحميل',
    officialStoreSafeVerified: 'مصدر رسمي ومعتمد',
    officialVerifiedResource: 'مصدر رسمي ومعتمد',
    catTechBusinessBlog: 'مدونة التكنولوجيا والأعمال',
    minRead: 'دقائق قراءة',
    authorEditorial: 'فريق تحرير نكست باس',
    relatedArticles: 'مقالات وتحليلات ذات صلة',
    seoTabTitle: 'سيو و Search Console',
    sitemapGenerated: 'خريطة الموقع XML جاهزة',
    downloadSitemap: 'تحميل sitemap.xml',
    gscVerificationLabel: 'رمز التحقق من Google Search Console',
    verifiedOfficialStoreNotice: 'رابط رسمي معتمد • ينقلك إلى متجر Google Play',
    verifiedOfficialWebNotice: 'رابط رسمي معتمد • ينقلك إلى موقع المطور الرسمي',
    redirectingToStore: 'جاري نقلك إلى المتجر الرسمي...',
    watchOnYouTube: 'مشاهدة على YouTube',
    subscribeOnYouTube: 'مشاهدة والاشتراك عبر YouTube',
  },
};
