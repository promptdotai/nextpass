import React, { useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Globe,
  Check,
  User,
  X,
  Shield,
  FileText,
  AlertTriangle,
  Mail,
  Sliders,
  Smartphone,
  Download,
} from 'lucide-react';
import { Language, SupabaseConfig, TranslationDictionary } from '../types';
import { LANGUAGES } from '../services/translations';
import { LegalTabType } from './LegalModal';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { InstallGuideModal } from './InstallGuideModal';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
  onOpenLegal: (tab: LegalTabType) => void;
  supabaseConfig: SupabaseConfig;
  currentLang: Language;
  onSelectLang: (lang: Language) => void;
  t: TranslationDictionary;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  isDark,
  onToggleTheme,
  onOpenAdmin,
  onOpenLegal,
  supabaseConfig,
  currentLang,
  onSelectLang,
  t,
}) => {
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [profileTapCount, setProfileTapCount] = useState(0);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();

  const handleInstallClick = async () => {
    setIsProfileMenuOpen(false);
    if (isInstalled) {
      setShowInstallGuide(true);
      return;
    }
    if (isInstallable) {
      const success = await promptInstall();
      if (!success) {
        setShowInstallGuide(true);
      }
    } else {
      setShowInstallGuide(true);
    }
  };

  // Profile icon 5-tap detection to unlock Admin directly
  const handleProfileTap = () => {
    const nextCount = profileTapCount + 1;
    setProfileTapCount(nextCount);
    if (nextCount >= 5) {
      setProfileTapCount(0);
      setIsProfileMenuOpen(false);
      onOpenAdmin();
    } else {
      setTimeout(() => setProfileTapCount(0), 2000);
      setIsProfileMenuOpen(!isProfileMenuOpen);
    }
  };

  const activeLangObj = LANGUAGES.find((l) => l.id === currentLang) || LANGUAGES[0];

  return (
    <header className="sticky top-0 z-30 w-full bg-white/85 dark:bg-[#0B1120]/85 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/80 transition-colors shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5">
        {/* Top 3-Zone Row: Search | Nextpass Brand in Center | Lang, Theme & Profile on Right */}
        <div className="flex items-center justify-between gap-2">
          {/* Left Zone: Search Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setIsSearchExpanded(!isSearchExpanded)}
              className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-100/80 hover:bg-slate-200/80 dark:bg-[#151F32] dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all active:scale-[0.96] border border-slate-200/60 dark:border-slate-700/60 shadow-sm"
              aria-label="Search"
              title={t.searchPlaceholder}
            >
              <Search className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </button>
          </div>

          {/* Center Zone: Futuristic Nextpass Logo & Title */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 cursor-pointer select-none group active:scale-[0.98] transition-transform duration-150"
          >
            {/* Official 3D Nextpass App Icon */}
            <div className="relative w-8 h-8 rounded-xl overflow-hidden shadow-md shadow-blue-500/25 ring-2 ring-blue-500/30 shrink-0 transform group-hover:scale-105 transition-transform bg-blue-600">
              <img
                src="/assets/aistudio/nextpass_icon.png"
                alt="Nextpass Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col items-start leading-none">
              <div className="flex items-center gap-1">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white uppercase font-sans">
                  Nextpass
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
              </div>
              <span className="text-[9px] font-semibold tracking-wider text-blue-600 dark:text-blue-400 uppercase">
                {t.futureTechHub}
              </span>
            </div>
          </div>

          {/* Right Zone: 5-Language Switcher, Theme & Profile/Admin */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* 5-Language Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsLangMenuOpen(!isLangMenuOpen);
                  setIsProfileMenuOpen(false);
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50/80 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs font-semibold transition-all active:scale-[0.96] border border-blue-500/20 shadow-sm"
                title={t.selectLanguage}
              >
                <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span className="hidden sm:inline font-medium">{activeLangObj.nativeName}</span>
              </button>

              {isLangMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsLangMenuOpen(false)}
                  />
                  <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-52 rounded-2xl bg-white dark:bg-[#151F32] border border-slate-200/80 dark:border-slate-700/80 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-2.5 py-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700/60 mb-1">
                      {t.selectLanguage}
                    </div>
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.id}
                        onClick={() => {
                          onSelectLang(lang.id);
                          setIsLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs transition-all active:scale-[0.98] ${
                          currentLang === lang.id
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        <div className="flex flex-col text-left rtl:text-right">
                          <span className="text-xs font-semibold">{lang.nativeName}</span>
                          <span className="text-[10px] text-slate-400">{lang.label}</span>
                        </div>
                        {currentLang === lang.id && (
                          <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* PWA Install Button (when install prompt is ready) */}
            {isInstallable && !isInstalled && (
              <button
                onClick={async () => {
                  const success = await promptInstall();
                  if (!success) {
                    setShowInstallGuide(true);
                  }
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-500/25 active:scale-[0.96] transition-all animate-pulse"
                title="Install Nextpass App"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Install App</span>
              </button>
            )}

            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className="w-8 h-8 rounded-xl flex items-center justify-center bg-slate-100/80 hover:bg-slate-200/80 dark:bg-[#151F32] dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all active:scale-[0.96] border border-slate-200/60 dark:border-slate-700/60 shadow-sm"
              title={t.themeToggle}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {/* User Profile / Compliance & Admin Menu Trigger */}
            <div className="relative">
              <button
                onClick={handleProfileTap}
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all active:scale-[0.96] border shadow-sm ${
                  profileTapCount > 0
                    ? 'bg-blue-600 text-white border-blue-500 animate-pulse'
                    : 'bg-blue-50/80 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-500/20 hover:bg-blue-100 dark:hover:bg-blue-900/50'
                }`}
                title={profileTapCount > 0 ? `${5 - profileTapCount} ${t.tapToAdmin}` : t.profileAdmin}
              >
                <User className="w-4 h-4" />
              </button>

              {/* Profile & Legal Menu Popover */}
              {isProfileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-64 rounded-2xl bg-white dark:bg-[#151F32] border border-slate-200/80 dark:border-slate-700/80 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
                    <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-700/60">
                      <span className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider block">
                        Nextpass AI Hub
                      </span>
                      <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                        {t.legalSubtitle}
                      </span>
                    </div>

                    {/* PWA / App Install option */}
                    <div className="pt-1">
                      <button
                        onClick={handleInstallClick}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs text-blue-600 dark:text-blue-400 bg-blue-50/60 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors font-medium active:scale-[0.98]"
                      >
                        <div className="flex items-center gap-2">
                          <Smartphone className="w-3.5 h-3.5 shrink-0" />
                          <span>{isInstalled ? 'App Installed' : 'Install Nextpass (APK/PWA)'}</span>
                        </div>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-blue-600 text-white font-bold">
                          {isInstalled ? 'Open' : isInstallable ? 'Install' : 'How To'}
                        </span>
                      </button>
                    </div>

                    {/* Legal Items */}
                    <div className="pt-1">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenLegal('privacy');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Shield className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>{t.legalPrivacyPolicy}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenLegal('terms');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>{t.legalTermsOfService}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenLegal('dmca');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>{t.legalDisclaimerDmca}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenLegal('about_contact');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>{t.legalAboutContact}</span>
                      </button>
                    </div>

                    {/* Admin Divider */}
                    <div className="pt-1 border-t border-slate-100 dark:border-slate-700/60">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenAdmin();
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <Sliders className="w-3.5 h-3.5 text-slate-500" />
                          <span>Admin & DB Manager</span>
                        </div>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {supabaseConfig.isConnected ? 'Live DB' : 'Offline'}
                        </span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Expandable Search Input Row */}
        {(isSearchExpanded || searchQuery) && (
          <div className="mt-2.5 relative animate-in slide-in-from-top-2 duration-150">
            <div className="absolute inset-y-0 left-0 rtl:right-0 rtl:left-auto pl-3 rtl:pr-3 rtl:pl-0 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4 text-blue-500" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              autoFocus
              className="w-full pl-9 pr-9 rtl:pr-9 rtl:pl-9 py-2.5 rounded-xl text-sm bg-slate-100/90 dark:bg-[#151F32] border border-slate-200/80 dark:border-slate-700/80 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none text-slate-900 dark:text-white placeholder-slate-400 transition-all shadow-inner"
            />
            {searchQuery ? (
              <button
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 rtl:left-0 rtl:right-auto pr-3 rtl:pl-3 rtl:pr-0 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setIsSearchExpanded(false)}
                className="absolute inset-y-0 right-0 rtl:left-0 rtl:right-auto pr-3 rtl:pl-3 rtl:pr-0 flex items-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* 2-Step PWA / APK Install Guide Modal */}
      <InstallGuideModal
        isOpen={showInstallGuide}
        onClose={() => setShowInstallGuide(false)}
        currentLang={currentLang}
        isIOS={isIOS}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onDirectInstall={promptInstall}
      />
    </header>
  );
};
