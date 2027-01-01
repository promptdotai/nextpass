import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { TranslationDictionary, Language } from '../types';
import { InstallGuideModal } from './InstallGuideModal';

interface InstallAppBannerProps {
  t: TranslationDictionary;
  currentLang: Language;
}

export const InstallAppBanner: React.FC<InstallAppBannerProps> = ({ currentLang }) => {
  if (Capacitor.isNativePlatform()) {
    return null;
  }

  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState(true);
  const [showGuideModal, setShowGuideModal] = useState(false);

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
      } else {
        setShowGuideModal(true);
      }
    } else {
      setShowGuideModal(true);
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
        className="fixed bottom-16 sm:bottom-20 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-40 bg-[#EAE8E1]/95 dark:bg-[#262522]/95 backdrop-blur-md rounded-[12px] p-3 sm:p-3.5 border border-[#E0DDD5] dark:border-[#363430] flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-300"
      >
        {/* Nextpass Icon */}
        <div className="w-11 h-11 shrink-0 rounded-[8px] bg-[#D97757] flex items-center justify-center overflow-hidden p-1.5">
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
          <h4 className="font-serif text-xs sm:text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] truncate">
            {copy.title}
          </h4>
          <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] line-clamp-1 leading-tight mt-0.5">
            {copy.desc}
          </p>
        </div>

        {/* CTA Install Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleInstallClick}
            className="px-3.5 py-2 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] active:scale-95 text-white text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{copy.btn}</span>
          </button>

          {/* Dismiss Button */}
          <button
            onClick={handleDismiss}
            aria-label="Dismiss banner"
            className="p-1.5 rounded-[8px] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Guided In-App Installation Modal */}
      <InstallGuideModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
        currentLang={currentLang}
        isIOS={isIOS}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onDirectInstall={promptInstall}
      />
    </>
  );
};
