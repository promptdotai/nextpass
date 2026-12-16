import React from 'react';
import { ShieldCheck, Lock, FileText, AlertTriangle, Mail } from 'lucide-react';
import { TranslationDictionary } from '../types';
import { LegalTabType } from './LegalModal';

interface LegalFooterProps {
  onOpenLegal: (tab: LegalTabType) => void;
  t: TranslationDictionary;
}

export const LegalFooter: React.FC<LegalFooterProps> = ({ onOpenLegal, t }) => {
  return (
    <footer className="mt-8 pt-6 pb-6 border-t border-slate-200/60 dark:border-slate-800/80 text-center space-y-4">
      {/* Brand & Mission Tagline */}
      <div className="flex flex-col items-center gap-1.5 px-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-600 overflow-hidden shadow-sm shrink-0">
            <img
              src="/assets/aistudio/nextpass_icon.png"
              alt="Nextpass Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-tight">
            Nextpass
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold border border-blue-500/20">
            AI & Business
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
          {t.appSubtitle}
        </p>
      </div>

      {/* Compliance & Legal Navigation Links */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold px-4 text-slate-600 dark:text-slate-300">
        <button
          onClick={() => onOpenLegal('privacy')}
          className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition-colors active:scale-[0.98]"
        >
          <Lock className="w-3 h-3 text-blue-600 dark:text-blue-400" />
          <span>{t.legalPrivacyPolicy}</span>
        </button>

        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>

        <button
          onClick={() => onOpenLegal('terms')}
          className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition-colors active:scale-[0.98]"
        >
          <FileText className="w-3 h-3 text-blue-600 dark:text-blue-400" />
          <span>{t.legalTermsOfService}</span>
        </button>

        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>

        <button
          onClick={() => onOpenLegal('dmca')}
          className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition-colors active:scale-[0.98]"
        >
          <AlertTriangle className="w-3 h-3 text-amber-500" />
          <span>{t.legalDisclaimerDmca}</span>
        </button>

        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>

        <button
          onClick={() => onOpenLegal('about_contact')}
          className="hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition-colors active:scale-[0.98]"
        >
          <Mail className="w-3 h-3 text-blue-600 dark:text-blue-400" />
          <span>{t.legalAboutContact}</span>
        </button>
      </div>

      {/* Trust & Safety Badges */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-4 pt-1">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#151F32] text-[10px] font-medium text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800">
          <ShieldCheck className="w-3 h-3 text-emerald-500" />
          <span>Google Play Data Safety</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#151F32] text-[10px] font-medium text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800">
          <span>AdMob & AdSense Safe</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-[#151F32] text-[10px] font-medium text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800">
          <span>GDPR / CCPA</span>
        </span>
      </div>

      {/* Copyright Line */}
      <div className="text-[11px] text-slate-400 dark:text-slate-500 px-4">
        © 2026 Nextpass AI Hub. {t.allRightsReserved}
      </div>
    </footer>
  );
};
