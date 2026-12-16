import React, { useState, useEffect } from 'react';
import { Download, X, Share, PlusSquare } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { TranslationDictionary, Language } from '../types';

interface InstallAppBannerProps {
  t: TranslationDictionary;
  currentLang: Language;
}

export const InstallAppBanner: React.FC<InstallAppBannerProps> = ({ currentLang }) => {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState(true);
  const [showGuideModal, setShowGuideModal] = useState<'ios' | 'desktop' | null>(null);

  useEffect(() => {
    // Check if dismissed recently (persisted for 24 hours)
    const dismissedTime = localStorage.getItem('nextpass_pwa_dismissed_time');
    if (dismissedTime) {
      const elapsed = Date.now() - parseInt(dismissedTime, 10);
      if (elapsed < 24 * 60 * 60 * 1000) {
        setIsDismissed(true);
        return;
      }
    }

    // Show banner if not installed and browser supports installation or is iOS/mobile
    const isMobile =
      /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent.toLowerCase()) ||
      window.innerWidth <= 768;

    if (!isInstalled && (isInstallable || isIOS || isMobile)) {
      // Slight delay so it doesn't appear jarringly on the first paint
      const timer = setTimeout(() => setIsDismissed(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [isInstalled, isInstallable, isIOS]);

  const handleDismiss = () => {
    setIsDismissed(true);
    localStorage.setItem('nextpass_pwa_dismissed_time', Date.now().toString());
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await promptInstall();
      if (success) {
        setIsDismissed(true);
      }
    } else if (isIOS) {
      setShowGuideModal('ios');
    } else {
      setShowGuideModal('desktop');
    }
  };

  if (isInstalled || isDismissed) {
    return null;
  }

  // Localized text mappings
  const copy = {
    en: {
      title: 'Install Nextpass App',
      desc: 'Add to home screen for faster speeds, offline mode & verified app resources.',
      btn: 'Install App',
      iosTitle: 'Install on iPhone / iPad',
      iosStep1: 'Tap the Share icon in Safari toolbar at the bottom.',
      iosStep2: 'Scroll down and tap "Add to Home Screen".',
      desktopTitle: 'Install on Desktop / Android',
      desktopStep1: 'Click the Install icon (⊕) or menu (⋮) in your browser address bar.',
      desktopStep2: 'Select "Install Nextpass" or "Add to Home Screen".',
      close: 'Got it',
    },
    am: {
      title: 'የNextpass መተግበሪያን ይጫኑ',
      desc: 'ለፈጣን አጠቃቀም፣ ያለኢንተርኔት ንባብ እና ፈጣን የAPK ማውረድ ወደ ስልክዎ ስክሪን ይጨምሩ።',
      btn: 'አፑን ጫን',
      iosTitle: 'በiPhone / iPad ላይ ለመጫን',
      iosStep1: 'በSafari ታችኛው ክፍል የሚገኘውን የShare ምልክት ይጫኑ።',
      iosStep2: 'ወደ ታች ዝቅ ብለው "Add to Home Screen" የሚለውን ይምረጡ።',
      desktopTitle: 'በኮምፒውተር / አንድሮይድ ላይ ለመጫን',
      desktopStep1: 'በአሳሽዎ አድራሻ አሞሌ ላይ የሚገኘውን የInstall ምልክት (⊕) ወይም ሜኑ (⋮) ይጫኑ።',
      desktopStep2: '"Install Nextpass" ወይም "Add to Home Screen" የሚለውን ይምረጡ።',
      close: 'ገባኝ',
    },
    om: {
      title: 'Appii Nextpass Fe\'aa',
      desc: 'Saffisa dabaluuf, toora malee dubbisuuf fi qajeeltoo buufachuuf gara iskiriiniitti dabaladhaa.',
      btn: 'Appii Fe\'i',
      iosTitle: 'iPhone / iPad irratti fe\'uuf',
      iosStep1: 'Mallattoo Qoodi (Share) kan Safari jala jiru tuqaa.',
      iosStep2: 'Gadi siqaa "Add to Home Screen" kan jedhu filadhaa.',
      desktopTitle: 'Kompitarra / Android irratti fe\'uuf',
      desktopStep1: 'Mallattoo Fe\'i (⊕) ykn meeniyuu (⋮) kan biraawuzarii tuqaa.',
      desktopStep2: '"Install Nextpass" ykn "Add to Home Screen" kan jedhu filadhaa.',
      close: 'Hubadheera',
    },
    ti: {
      title: 'ናይ Nextpass ኣፕሊኬሽን ጫኑ',
      desc: 'ንዝቐልጠፈ ኣሰራርሓን ብዘይ ኢንተርኔት ንባብን ናብ ስክሪንኩም ወስኹዎ።',
      btn: 'ኣፕ ጫን',
      iosTitle: 'ኣብ iPhone / iPad ንምጽዓን',
      iosStep1: 'ኣብ ታሕቲ ሳፋሪ ዘሎ ናይ ምልኣኽ (Share) ምልክት ጠውቑ።',
      iosStep2: 'ንድሕሪት ወሪድኩም "Add to Home Screen" ዝብል ምረጹ።',
      desktopTitle: 'ኣብ ኮምፒተር / ኣንድሮይድ ንምጽዓን',
      desktopStep1: 'ኣብ ኣድራሻ ባር ዘሎ ናይ ምጽዓን ምልክት (⊕) ወይ ሜኑ (⋮) ጠውቑ።',
      desktopStep2: '"Install Nextpass" ወይ "Add to Home Screen" ዝብል ምረጹ።',
      close: 'ተረዲኡኒ',
    },
    ar: {
      title: 'تثبيت تطبيق نيكست باس',
      desc: 'أضفه إلى شاشتك الرئيسية للوصول السريع، القراءة دون اتصال، وتنزيل الأدوات فوراً.',
      btn: 'تثبيت التطبيق',
      iosTitle: 'التثبيت على آيفون / آيباد',
      iosStep1: 'اضغط على زر المشاركة (Share) في أسفل متصفح سفاري.',
      iosStep2: 'مرر لأسفل واختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).',
      desktopTitle: 'التثبيت على الحاسوب / أندرويد',
      desktopStep1: 'اضغط على أيقونة التثبيت (⊕) أو قائمة المتصفح (⋮) في شريط العنوان.',
      desktopStep2: 'اختر "تثبيت Nextpass" أو "إضافة إلى الشاشة الرئيسية".',
      close: 'فهمت',
    },
  }[currentLang] || {
    title: 'Install Nextpass App',
    desc: 'Add to home screen for faster speeds, offline mode & verified app resources.',
    btn: 'Install App',
    iosTitle: 'Install on iPhone / iPad',
    iosStep1: 'Tap the Share icon in Safari toolbar at the bottom.',
    iosStep2: 'Scroll down and tap "Add to Home Screen".',
    desktopTitle: 'Install on Desktop / Android',
    desktopStep1: 'Click the Install icon (⊕) or menu (⋮) in your browser address bar.',
    desktopStep2: 'Select "Install Nextpass" or "Add to Home Screen".',
    close: 'Got it',
  };

  return (
    <>
      {/* Sleek Floating Install Banner */}
      <aside
        aria-label={copy.title}
        className="fixed bottom-16 sm:bottom-20 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-40 bg-white/95 dark:bg-[#151F32]/95 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 shadow-2xl border border-blue-500/30 flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300"
      >
        {/* Nextpass Icon */}
        <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-600/30 overflow-hidden p-1.5">
          <img
            src="/pwa-192x192.png"
            alt="Nextpass Logo"
            className="w-full h-full object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
        </div>

        {/* Text Details */}
        <div className="flex-1 min-w-0 pr-1">
          <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
            {copy.title}
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 leading-tight mt-0.5">
            {copy.desc}
          </p>
        </div>

        {/* CTA Install Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleInstallClick}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-bold shadow-md shadow-blue-600/25 transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{copy.btn}</span>
          </button>

          {/* Dismiss Button */}
          <button
            onClick={handleDismiss}
            aria-label="Dismiss banner"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Guided In-App Installation Modal (iOS & Desktop) */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#151F32] p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Share className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{showGuideModal === 'ios' ? copy.iosTitle : copy.desktopTitle}</span>
              </h3>
              <button
                onClick={() => setShowGuideModal(null)}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/50 dark:border-blue-800/50">
                <Share className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{showGuideModal === 'ios' ? copy.iosStep1 : copy.desktopStep1}</span>
              </div>
              <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/50 dark:border-blue-800/50">
                <PlusSquare className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{showGuideModal === 'ios' ? copy.iosStep2 : copy.desktopStep2}</span>
              </div>
            </div>

            <button
              onClick={() => setShowGuideModal(null)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/30 transition-all active:scale-95"
            >
              {copy.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
