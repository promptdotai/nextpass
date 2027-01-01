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
import { Capacitor } from '@capacitor/core';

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
  const isNative = Capacitor.isNativePlatform();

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
    <header className="sticky top-0 z-30 w-full pt-[env(safe-area-inset-top)] bg-[#EAE8E1]/95 dark:bg-[#262522]/95 backdrop-blur-md border-b border-[#E0DDD5] dark:border-[#363430] transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5">
        {/* Top Row: Nextpass Brand on Top-Left | Search, Lang, Theme & Profile on Right */}
        <div className="flex items-center justify-between gap-2">
          {/* Top-Left Zone: Editorial Nextpass Logo & Title with Warm Terracotta Branding */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 cursor-pointer select-none group active:scale-[0.98] transition-transform duration-150 shrink-0"
          >
            <div className="relative w-8 h-8 rounded-[8px] overflow-hidden border border-[#D97757]/40 shrink-0 bg-[#D97757] flex items-center justify-center shadow-xs">
              <img
                src="/icon-512.png"
                alt="Nextpass Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col items-start leading-none">
              <span className="font-serif font-bold text-[17px] tracking-tight text-[#1A1918] dark:text-[#F0EFEA] whitespace-nowrap">
                Nextpass
              </span>
              <span className="text-[10px] font-medium tracking-wide text-[#5C5A55] dark:text-[#A8A49B] mt-0.5 whitespace-nowrap">
                {t.futureTechHub}
              </span>
            </div>
          </div>

          {/* Right Zone: Search, 5-Language Switcher, Install, Theme & Profile/Admin */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Search Toggle Button */}
            <button
              onClick={() => setIsSearchExpanded(!isSearchExpanded)}
              className="w-9 h-9 rounded-[8px] flex items-center justify-center bg-[#F5F4EF] hover:bg-[#E0DDD5]/70 dark:bg-[#1C1B19] dark:hover:bg-[#363430] text-[#1A1918] dark:text-[#F0EFEA] transition-colors active:scale-[0.97] border border-[#E0DDD5] dark:border-[#363430]"
              aria-label="Search"
              title={t.searchPlaceholder}
            >
              <Search className="w-4 h-4 text-[#D97757]" />
            </button>

            {/* 5-Language Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsLangMenuOpen(!isLangMenuOpen);
                  setIsProfileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-[#F5F4EF] hover:bg-[#E0DDD5]/70 dark:bg-[#1C1B19] dark:hover:bg-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs font-medium transition-colors active:scale-[0.97] border border-[#E0DDD5] dark:border-[#363430] whitespace-nowrap shrink-0"
                title={t.selectLanguage}
              >
                <Globe className="w-3.5 h-3.5 text-[#D97757]" />
                <span className="hidden sm:inline">{activeLangObj.nativeName}</span>
              </button>

              {isLangMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsLangMenuOpen(false)}
                  />
                  <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-52 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 shadow-sm">
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] tracking-wide border-b border-[#E0DDD5] dark:border-[#363430] mb-1">
                      {t.selectLanguage}
                    </div>
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.id}
                        onClick={() => {
                          onSelectLang(lang.id);
                          setIsLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] text-xs transition-colors active:scale-[0.98] ${
                          currentLang === lang.id
                            ? 'bg-[#D97757]/15 text-[#D97757] font-semibold'
                            : 'text-[#1A1918] dark:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                        }`}
                      >
                        <div className="flex flex-col text-left rtl:text-right">
                          <span className="text-xs font-semibold">{lang.nativeName}</span>
                          <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">{lang.label}</span>
                        </div>
                        {currentLang === lang.id && (
                          <Check className="w-4 h-4 text-[#D97757] shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* PWA Install Button (only on web browser when install prompt is ready) */}
            {!isNative && isInstallable && !isInstalled && (
              <button
                onClick={async () => {
                  const success = await promptInstall();
                  if (!success) {
                    setShowInstallGuide(true);
                  }
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-semibold active:scale-[0.97] transition-colors whitespace-nowrap shrink-0"
                title="Install Nextpass App"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Install App</span>
              </button>
            )}

            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className="w-9 h-9 rounded-[8px] flex items-center justify-center bg-[#F5F4EF] hover:bg-[#E0DDD5]/70 dark:bg-[#1C1B19] dark:hover:bg-[#363430] text-[#1A1918] dark:text-[#F0EFEA] transition-colors active:scale-[0.97] border border-[#E0DDD5] dark:border-[#363430]"
              title={t.themeToggle}
              aria-label={t.themeToggle}
            >
              {isDark ? <Sun className="w-4 h-4 text-[#D97757]" /> : <Moon className="w-4 h-4 text-[#5C5A55]" />}
            </button>

            {/* User Profile / Compliance & Admin Menu Trigger */}
            <div className="relative">
              <button
                onClick={handleProfileTap}
                className={`w-9 h-9 rounded-[8px] flex items-center justify-center transition-colors active:scale-[0.97] border ${
                  profileTapCount > 0
                    ? 'bg-[#D97757] text-white border-[#D97757]'
                    : 'bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#1A1918] dark:text-[#F0EFEA] border-[#E0DDD5] dark:border-[#363430] hover:bg-[#E0DDD5]/70 dark:hover:bg-[#363430]'
                }`}
                title={profileTapCount > 0 ? `${5 - profileTapCount} ${t.tapToAdmin}` : t.profileAdmin}
                aria-label={t.profileAdmin}
              >
                <User className="w-4 h-4 text-[#D97757]" />
              </button>

              {/* Profile & Legal Menu Popover */}
              {isProfileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 rtl:left-0 rtl:right-auto mt-2 w-64 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1 shadow-sm">
                    <div className="px-2.5 py-1.5 border-b border-[#E0DDD5] dark:border-[#363430]">
                      <span className="font-serif font-bold text-xs text-[#1A1918] dark:text-[#F0EFEA] block">
                        Nextpass AI Hub
                      </span>
                      <span className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] font-medium">
                        {t.legalSubtitle}
                      </span>
                    </div>

                    {/* PWA / App Install option (hidden in native app) */}
                    {!isNative && (
                      <div className="pt-1">
                        <button
                          onClick={handleInstallClick}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] text-xs text-[#1A1918] dark:text-[#F0EFEA] bg-[#F5F4EF] dark:bg-[#1C1B19] hover:border-[#D97757] border border-[#E0DDD5] dark:border-[#363430] transition-colors font-medium active:scale-[0.98]"
                        >
                          <div className="flex items-center gap-2">
                            <Smartphone className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
                            <span className="truncate">{isInstalled ? 'App Installed' : 'Install Nextpass (APK/PWA)'}</span>
                          </div>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-[6px] bg-[#D97757] text-white font-semibold shrink-0">
                            {isInstalled ? 'Open' : isInstallable ? 'Install' : 'How To'}
                          </span>
                        </button>
                      </div>
                    )}

                    {/* Legal Items */}
                    <div className="pt-1 space-y-0.5">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenLegal('privacy');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs text-[#1A1918] dark:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19] transition-colors"
                      >
                        <Shield className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
                        <span>{t.legalPrivacyPolicy}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenLegal('terms');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs text-[#1A1918] dark:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19] transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
                        <span>{t.legalTermsOfService}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenLegal('dmca');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs text-[#1A1918] dark:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19] transition-colors"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
                        <span>{t.legalDisclaimerDmca}</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenLegal('about_contact');
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-[8px] text-xs text-[#1A1918] dark:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
                        <span>{t.legalAboutContact}</span>
                      </button>
                    </div>

                    {/* Admin Divider */}
                    <div className="pt-1 border-t border-[#E0DDD5] dark:border-[#363430]">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenAdmin();
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] text-xs font-semibold text-[#1A1918] dark:text-[#F0EFEA] hover:bg-[#D97757]/12 hover:text-[#D97757] transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <Sliders className="w-3.5 h-3.5 text-[#5C5A55] dark:text-[#A8A49B]" />
                          <span>Admin & DB Manager</span>
                        </div>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-[6px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#5C5A55] dark:text-[#A8A49B]">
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
            <div className="absolute inset-y-0 left-0 rtl:right-0 rtl:left-auto pl-3 rtl:pr-3 rtl:pl-0 flex items-center pointer-events-none text-[#5C5A55]">
              <Search className="w-4 h-4 text-[#D97757]" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              autoFocus
              className="w-full pl-9 pr-9 rtl:pr-9 rtl:pl-9 py-2.5 rounded-[8px] text-sm bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] focus:border-[#D97757] focus:ring-1 focus:ring-[#D97757] focus:outline-none text-[#1A1918] dark:text-[#F0EFEA] placeholder-[#5C5A55] dark:placeholder-[#A8A49B] transition-colors"
            />
            {searchQuery ? (
              <button
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 rtl:left-0 rtl:right-auto pr-3 rtl:pl-3 rtl:pr-0 flex items-center text-[#5C5A55] hover:text-[#1A1918] dark:text-[#A8A49B] dark:hover:text-[#F0EFEA]"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setIsSearchExpanded(false)}
                className="absolute inset-y-0 right-0 rtl:left-0 rtl:right-auto pr-3 rtl:pl-3 rtl:pr-0 flex items-center text-[#5C5A55] hover:text-[#1A1918] dark:text-[#A8A49B] dark:hover:text-[#F0EFEA]"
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
