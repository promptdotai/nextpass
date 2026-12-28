import React, { useState, useEffect } from 'react';
import { ShieldCheck, ChevronRight, Check } from 'lucide-react';
import { TranslationDictionary } from '../types';

interface CookieConsentBannerProps {
  onOpenPrivacy: () => void;
  t: TranslationDictionary;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onOpenPrivacy,
  t,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem('nextpass_cookie_consent');
      if (!consent) {
        // Small delay so it appears smoothly after the splash screen
        const timer = setTimeout(() => setIsVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // quiet
    }
  }, []);

  if (!isVisible) return null;

  const handleAcceptAll = () => {
    try {
      localStorage.setItem('nextpass_cookie_consent', 'accepted_all');
      localStorage.setItem('nextpass_ad_personalization', 'true');
    } catch {
      // quiet
    }
    setIsVisible(false);
  };

  const handleEssentialOnly = () => {
    try {
      localStorage.setItem('nextpass_cookie_consent', 'essential_only');
      localStorage.setItem('nextpass_ad_personalization', 'false');
    } catch {
      // quiet
    }
    setIsVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie and Privacy Consent"
      className="fixed bottom-20 inset-x-3 sm:inset-x-auto sm:right-4 sm:max-w-md z-40 animate-in slide-in-from-bottom-5 duration-300"
    >
      <div className="p-4 rounded-[12px] bg-[#EAE8E1]/95 dark:bg-[#262522]/95 backdrop-blur-md border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] flex flex-col gap-3">
        {/* Header row */}
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-[8px] bg-[#D97757] text-white flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-serif font-bold text-xs sm:text-sm text-[#1A1918] dark:text-[#F0EFEA] leading-tight">
              {t.cookieConsentTitle}
            </h4>
            <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] mt-1 leading-relaxed">
              {t.cookieConsentDesc}{' '}
              <button
                onClick={onOpenPrivacy}
                className="text-[#D97757] hover:text-[#C66647] underline font-semibold inline-flex items-center gap-0.5"
              >
                <span>{t.cookieLearnMore}</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </p>
          </div>
        </div>

        {/* Buttons row */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            onClick={handleEssentialOnly}
            className="px-3 py-1.5 rounded-[8px] text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B] hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A] transition-colors active:scale-[0.98]"
          >
            {t.cookieEssentialOnly}
          </button>
          <button
            onClick={handleAcceptAll}
            className="px-3.5 py-1.5 rounded-[8px] text-xs font-semibold bg-[#D97757] hover:bg-[#C66647] text-white flex items-center gap-1 active:scale-[0.98] transition-all"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{t.cookieAcceptAll}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
