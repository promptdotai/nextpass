import React, { useRef, useEffect } from 'react';
import { ShieldCheck, Lock, FileText, AlertTriangle, Mail } from 'lucide-react';
import { TranslationDictionary } from '../types';
import { LegalTabType } from './LegalModal';

interface LegalFooterProps {
  onOpenLegal: (tab: LegalTabType) => void;
  onOpenAdmin?: () => void;
  t: TranslationDictionary;
}

export const LegalFooter: React.FC<LegalFooterProps> = ({ onOpenLegal, onOpenAdmin, t }) => {
  const privacyTapCountRef = useRef(0);
  const privacyResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const privacyOpenModalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (privacyResetTimerRef.current) clearTimeout(privacyResetTimerRef.current);
      if (privacyOpenModalTimerRef.current) clearTimeout(privacyOpenModalTimerRef.current);
    };
  }, []);

  const handlePrivacyTap = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (privacyOpenModalTimerRef.current) {
      clearTimeout(privacyOpenModalTimerRef.current);
      privacyOpenModalTimerRef.current = null;
    }

    if (privacyResetTimerRef.current) {
      clearTimeout(privacyResetTimerRef.current);
    }
    privacyResetTimerRef.current = setTimeout(() => {
      privacyTapCountRef.current = 0;
      privacyResetTimerRef.current = null;
    }, 3000);

    privacyTapCountRef.current += 1;
    const count = privacyTapCountRef.current;

    if (count >= 7 && onOpenAdmin) {
      privacyTapCountRef.current = 0;
      if (privacyResetTimerRef.current) {
        clearTimeout(privacyResetTimerRef.current);
        privacyResetTimerRef.current = null;
      }
      onOpenAdmin();
    } else if (count === 1) {
      privacyOpenModalTimerRef.current = setTimeout(() => {
        onOpenLegal('privacy');
        privacyOpenModalTimerRef.current = null;
      }, 350);
    }
  };

  return (
    <footer className="mt-8 pt-6 pb-6 border-t border-[#E0DDD5] dark:border-[#363430] text-center space-y-4">
      {/* Brand & Mission Tagline */}
      <div className="flex flex-col items-center gap-1.5 px-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-[6px] bg-[#D97757] overflow-hidden shrink-0 border border-[#E0DDD5] dark:border-[#363430]">
            <img
              src="/assets/aistudio/nextpass_icon.png"
              alt="Nextpass Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-serif font-bold text-sm text-[#1A1918] dark:text-[#F0EFEA] tracking-tight">
            Nextpass
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-[6px] bg-[#D97757]/12 text-[#D97757] font-bold border border-[#D97757]/25">
            AI & Business
          </span>
        </div>
        <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] max-w-sm leading-relaxed">
          {t.appSubtitle}
        </p>
      </div>

      {/* Compliance & Legal Navigation Links */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold px-4 text-[#5C5A55] dark:text-[#A8A49B]">
        <button
          onClick={handlePrivacyTap}
          className="hover:text-[#D97757] flex items-center gap-1 transition-colors active:scale-[0.98]"
        >
          <Lock className="w-3 h-3 text-[#D97757]" />
          <span>{t.legalPrivacyPolicy}</span>
        </button>

        <span className="text-[#E0DDD5] dark:text-[#363430]" aria-hidden="true">·</span>

        <button
          onClick={() => onOpenLegal('terms')}
          className="hover:text-[#D97757] flex items-center gap-1 transition-colors active:scale-[0.98]"
        >
          <FileText className="w-3 h-3 text-[#D97757]" />
          <span>{t.legalTermsOfService}</span>
        </button>

        <span className="text-[#E0DDD5] dark:text-[#363430]" aria-hidden="true">·</span>

        <button
          onClick={() => onOpenLegal('dmca')}
          className="hover:text-[#D97757] flex items-center gap-1 transition-colors active:scale-[0.98]"
        >
          <AlertTriangle className="w-3 h-3 text-[#D97757]" />
          <span>{t.legalDisclaimerDmca}</span>
        </button>

        <span className="text-[#E0DDD5] dark:text-[#363430]" aria-hidden="true">·</span>

        <button
          onClick={() => onOpenLegal('about_contact')}
          className="hover:text-[#D97757] flex items-center gap-1 transition-colors active:scale-[0.98]"
        >
          <Mail className="w-3 h-3 text-[#D97757]" />
          <span>{t.legalAboutContact}</span>
        </button>
      </div>

      {/* Trust & Safety Badges */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-4 pt-1">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] text-[10px] font-medium text-[#5C5A55] dark:text-[#A8A49B] border border-[#E0DDD5] dark:border-[#363430]">
          <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
          <span>Google Play Data Safety</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] text-[10px] font-medium text-[#5C5A55] dark:text-[#A8A49B] border border-[#E0DDD5] dark:border-[#363430]">
          <span>AdMob & AdSense Safe</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] text-[10px] font-medium text-[#5C5A55] dark:text-[#A8A49B] border border-[#E0DDD5] dark:border-[#363430]">
          <span>GDPR / CCPA</span>
        </span>
      </div>

      {/* Copyright Line */}
      <div className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] px-4">
        © 2026 Nextpass AI Hub. {t.allRightsReserved}
      </div>
    </footer>
  );
};
