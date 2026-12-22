import React from 'react';
import { X, Smartphone, Share, PlusSquare, MoreVertical, Download, CheckCircle2, Sparkles } from 'lucide-react';
import { Language } from '../types';

interface InstallGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
  isIOS?: boolean;
  isInstallable?: boolean;
  isInstalled?: boolean;
  onDirectInstall?: () => Promise<boolean>;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  isIOS = false,
  isInstallable = false,
  isInstalled = false,
  onDirectInstall,
}) => {
  if (!isOpen) return null;

  const isRtl = currentLang === 'ar';

  // 5-Language Localized Content
  const content = {
    en: {
      title: 'Install Nextpass',
      subtitle: 'Add Nextpass to your home screen for instant loading, offline access, and a full native app experience.',
      alreadyTitle: 'Nextpass is Already Installed!',
      alreadyDesc: 'You can launch Nextpass directly from your home screen or application launcher.',
      openApp: 'Great, Understood',
      badge: 'Official Web App • Fast & Safe',
      step1Title: 'Step 1: Open Browser Menu',
      step1Desc: 'Tap the three-dots menu (⋮ or ⋯) in your browser toolbar (usually top-right or bottom-right).',
      step1IosDesc: 'Tap the Share button in Safari’s bottom navigation bar.',
      step2Title: 'Step 2: Add to Home Screen',
      step2Desc: 'Select "Install app" or "Add to Home screen" from the menu options.',
      step2IosDesc: 'Scroll down the share sheet and tap "Add to Home Screen (+)".',
      directBtn: 'Trigger Install Prompt',
      closeBtn: 'Got it',
      tip: 'Requires zero download storage space • Always up to date',
    },
    am: {
      title: 'Nextpass ን በስልክዎ ላይ ይጫኑ',
      subtitle: 'ለፈጣን አጠቃቀም፣ ያለኢንተርኔት ንባብ እና እንደ እውነተኛ አፕሊኬሽን ለመጠቀም Nextpass ን ወደ ስክሪንዎ ይጨምሩ።',
      alreadyTitle: 'Nextpass አስቀድሞ በስልክዎ ላይ ተጭኗል!',
      alreadyDesc: 'Nextpass ን በቀጥታ ከስልክዎ ዋና ስክሪን ወይም ከመተግበሪያዎች ዝርዝር ውስጥ መክፈት ይችላሉ።',
      openApp: 'ጥሩ፣ ተረድቻለሁ',
      badge: 'ቀላልና ፈጣን አፕ • ደህንነቱ የተጠበቀ',
      step1Title: 'ደረጃ 1: የአሳሹን ሜኑ ይክፈቱ',
      step1Desc: 'በአሳሽዎ የላይኛው ወይም የታችኛው ክፍል የሚገኘውን ባለ ሦስት ነጥብ ሜኑ (⋮ ወይም ⋯) ይጫኑ።',
      step1IosDesc: 'በSafari ታችኛው ክፍል የሚገኘውን የShare (ማጋሪያ) ምልክት ይጫኑ።',
      step2Title: 'ደረጃ 2: ወደ ስክሪን ይጨምሩ',
      step2Desc: 'ከሚመጡት አማራጮች ውስጥ "Install app" ወይም "Add to Home screen" የሚለውን ይምረጡ።',
      step2IosDesc: 'ወደ ታች ዝቅ ብለው "Add to Home Screen (+)" የሚለውን ይምረጡ።',
      directBtn: 'አፑን አሁኑኑ ጫን',
      closeBtn: 'ገባኝ',
      tip: 'ምንም ተጨማሪ ማህደረ ትውስታ (Storage) አይጠይቅም • ሁልጊዜ ወቅታዊ ነው',
    },
    om: {
      title: 'Nextpass Bilbila Keessan Irratti Fe\'aa',
      subtitle: 'Saffisa olaanaaf, toora malee dubbisuuf fi akka appii guutuutti fayyadamuuf gara iskiriinii jalqabaatti dabaladhaa.',
      alreadyTitle: 'Nextpass Duruu Fe\'ameera!',
      alreadyDesc: 'Nextpass kallattiin iskiriinii bilbila keessanii irraa banuu dandeessu.',
      openApp: 'Tole, Hubadheera',
      badge: 'Appii Saffisaa • Nageenyi Isaa Kan Eegame',
      step1Title: 'Tarkaanfii 1: Meeniyuu Biraawuzarii Banaa',
      step1Desc: 'Biraawuzarii keessan gubbaa ykn jala mallattoo tuqaa sadii (⋮ ykn ⋯) tuqaa.',
      step1IosDesc: 'Safari jala mallattoo Qoodi (Share) kan jiru tuqaa.',
      step2Title: 'Tarkaanfii 2: Gara Iskiriiniitti Dabaladhaa',
      step2Desc: 'Filannoowwan keessaa "Install app" ykn "Add to Home screen" kan jedhu filadhaa.',
      step2IosDesc: 'Gadi siqaa "Add to Home Screen (+)" kan jedhu filadhaa.',
      directBtn: 'Amma Fe\'i',
      closeBtn: 'Hubadheera',
      tip: 'Bakka guddaa hin qabatu • Yeroo hunda haarawaadha',
    },
    ti: {
      title: 'Nextpass ኣብ ሞባይልኩም ጫኑ',
      subtitle: 'ንዝቐልጠፈ ኣሰራርሓ፣ ብዘይ ኢንተርኔት ንባብን ከም ምሉእ ኣፕሊኬሽን ንምጥቃምን ናብ ስክሪንኩም ወስኹዎ።',
      alreadyTitle: 'Nextpass ድሮ ተጻዒኑ ኣሎ!',
      alreadyDesc: 'Nextpass ብቐጥታ ካብ ናይ ሞባይልኩም ስክሪን ክትከፍትዎ ትኽእሉ ኢኹም።',
      openApp: 'ጽቡቕ፣ ተረዲኡኒ',
      badge: 'ቅልጡፍ ኣፕ • ድሕንነቱ ዝተሓለወ',
      step1Title: 'ደረጃ 1: ናይ ብራውዘር ሜኑ ኽፈቱ',
      step1Desc: 'ኣብ ብራውዘርኩም ዘሎ ሰለስተ ነጥቢ ዘለዎ ሜኑ (⋮ ወይ ⋯) ጠውቑ።',
      step1IosDesc: 'ኣብ ታሕቲ ሳፋሪ ዘሎ ናይ Share ምልክት ጠውቑ።',
      step2Title: 'ደረጃ 2: ናብ ስክሪን ወስኹ',
      step2Desc: 'ካብ ዝመጹ መማረጺታት "Install app" ወይ "Add to Home screen" ዝብል ምረጹ።',
      step2IosDesc: 'ንድሕሪት ወሪድኩም "Add to Home Screen (+)" ዝብል ምረጹ።',
      directBtn: 'ሕጂ ጫን',
      closeBtn: 'ተረዲኡኒ',
      tip: 'ተወሳኺ ቦታ ኣይወስድን • ኩሉ ግዜ ሓዳስ እዩ',
    },
    ar: {
      title: 'تثبيت تطبيق نيكست باس (Nextpass)',
      subtitle: 'أضف التطبيق إلى شاشتك الرئيسية للوصول فائق السرعة، القراءة بدون إنترنت، وتجربة تطبيق أصيل متكامل.',
      alreadyTitle: 'تطبيق Nextpass مثبت بالفعل على جهازك!',
      alreadyDesc: 'يمكنك فتح التطبيق مباشرة من الشاشة الرئيسية أو قائمة التطبيقات في أي وقت.',
      openApp: 'حسناً، فهمت',
      badge: 'تطبيق ويب رسمي موثق • آمن وخفيف',
      step1Title: 'الخطوة 1: افتح قائمة المتصفح',
      step1Desc: 'اضغط على أيقونة القائمة ذات النقاط الثلاث (⋮ أو ⋯) في شريط أدوات المتصفح.',
      step1IosDesc: 'اضغط على زر المشاركة (Share) في شريط التنقل السفلي في متصفح سفاري.',
      step2Title: 'الخطوة 2: أضف إلى الشاشة الرئيسية',
      step2Desc: 'اختر "تثبيت التطبيق" (Install app) أو "إضافة إلى الشاشة الرئيسية" (Add to Home screen).',
      step2IosDesc: 'مرر لأسفل القائمة واضغط على "إضافة إلى الصفحة الرئيسية (+)".',
      directBtn: 'تثبيت التطبيق الآن',
      closeBtn: 'حسناً، فهمت',
      tip: 'لا يستهلك مساحة التخزين • يتحدث تلقائياً بأحدث المزايا',
    },
  }[currentLang] || {
    title: 'Install Nextpass',
    subtitle: 'Add Nextpass to your home screen for instant loading, offline access, and a full native app experience.',
    alreadyTitle: 'Nextpass is Already Installed!',
    alreadyDesc: 'You can launch Nextpass directly from your home screen or application launcher.',
    openApp: 'Great, Understood',
    badge: 'Official Web App • Fast & Safe',
    step1Title: 'Step 1: Open Browser Menu',
    step1Desc: 'Tap the three-dots menu (⋮ or ⋯) in your browser toolbar (usually top-right or bottom-right).',
    step1IosDesc: 'Tap the Share button in Safari’s bottom navigation bar.',
    step2Title: 'Step 2: Add to Home Screen',
    step2Desc: 'Select "Install app" or "Add to Home screen" from the menu options.',
    step2IosDesc: 'Scroll down the share sheet and tap "Add to Home Screen (+)".',
    directBtn: 'Trigger Install Prompt',
    closeBtn: 'Got it',
    tip: 'Requires zero download storage space • Always up to date',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        className={`relative w-full max-w-md rounded-3xl bg-white dark:bg-[#111A2E] text-slate-900 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 overflow-hidden my-auto animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200 ${
          isRtl ? 'rtl text-right' : 'ltr text-left'
        }`}
      >
        {/* Glow Accent Top Bar */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-400" />

        {/* Top Header: Brand Icon, Title, and Close Button */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 overflow-hidden ring-2 ring-blue-500/30 shrink-0">
              <img
                src="/assets/aistudio/nextpass_icon.png"
                alt="Nextpass App Icon"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLElement).style.display = 'none';
                }}
              />
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 id="pwa-install-title" className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  {isInstalled ? content.alreadyTitle : content.title}
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-full mt-0.5 border border-blue-500/20">
                <Sparkles className="w-2.5 h-2.5" />
                {content.badge}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Subtitle / Description */}
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          {isInstalled ? content.alreadyDesc : content.subtitle}
        </p>

        {/* 2-Step Guided Instructions (if not installed) */}
        {!isInstalled ? (
          <div className="space-y-3 mb-5">
            {/* Step 1 Card */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#152238] border border-slate-200/80 dark:border-slate-800/80 flex items-start gap-3 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5 border border-blue-500/20">
                {isIOS ? <Share className="w-4 h-4" /> : <MoreVertical className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">
                  {content.step1Title}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {isIOS ? content.step1IosDesc : content.step1Desc}
                </p>
              </div>
            </div>

            {/* Step 2 Card */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#152238] border border-slate-200/80 dark:border-slate-800/80 flex items-start gap-3 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5 border border-blue-500/20">
                {isIOS ? <PlusSquare className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">
                  {content.step2Title}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {isIOS ? content.step2IosDesc : content.step2Desc}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center gap-3 mb-5">
            <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-500" />
            <span className="text-xs font-semibold leading-relaxed">
              {content.alreadyDesc}
            </span>
          </div>
        )}

        {/* Feature / Tip footer */}
        <div className="text-[10px] text-slate-400 dark:text-slate-500 text-center mb-4 flex items-center justify-center gap-1.5 font-medium">
          <Sparkles className="w-3 h-3 text-blue-500" />
          <span>{content.tip}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          {/* If browser currently has active install prompt available, provide instant 1-click trigger */}
          {isInstallable && onDirectInstall && !isInstalled && (
            <button
              onClick={async () => {
                const installed = await onDirectInstall();
                if (installed) {
                  onClose();
                }
              }}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{content.directBtn}</span>
            </button>
          )}

          <button
            onClick={onClose}
            className={`w-full py-3 rounded-2xl font-bold text-xs transition-all active:scale-[0.98] ${
              isInstallable && !isInstalled
                ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30'
            }`}
          >
            {isInstalled ? content.openApp : content.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
