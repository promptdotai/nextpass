import React, { useEffect, useRef } from 'react';
import { ExternalLink, Sparkles, Info, ShieldCheck, Zap, Globe } from 'lucide-react';
import { TranslationDictionary, UniversalAdSettings } from '../types';

interface NativeAdCardProps {
  t: TranslationDictionary;
  variant?: 'banner' | 'rectangle';
  adSettings?: UniversalAdSettings;
  slotType?: 'inFeedNative' | 'topStickyBanner' | 'postDetailTop' | 'postDetailBottom' | 'downloadCountdown';
}

export const NativeAdCard: React.FC<NativeAdCardProps> = ({
  t,
  variant = 'banner',
  adSettings,
  slotType = 'inFeedNative',
}) => {
  const isRectangle = variant === 'rectangle';
  const scriptContainerRef = useRef<HTMLDivElement>(null);

  // Check if ads are globally disabled or this specific slot is toggled off
  if (adSettings) {
    if (!adSettings.enabled) return null;
    if (slotType && !adSettings.slots[slotType]) return null;
  }

  // Determine active network mode
  const mode = adSettings?.networkMode || 'google_adsense';

  // Get raw script for current slot if in web mode
  let rawScript = '';
  if (adSettings?.webScripts) {
    if (slotType === 'topStickyBanner') rawScript = adSettings.webScripts.topStickyBannerScript;
    else if (slotType === 'inFeedNative') rawScript = adSettings.webScripts.inFeedNativeScript;
    else if (slotType === 'postDetailTop') rawScript = adSettings.webScripts.postDetailTopScript;
    else if (slotType === 'postDetailBottom') rawScript = adSettings.webScripts.postDetailBottomScript;
    else if (slotType === 'downloadCountdown') rawScript = adSettings.webScripts.downloadCountdownScript;
  }

  // Execute raw script tag safely if present
  useEffect(() => {
    if (!scriptContainerRef.current || !rawScript.trim()) return;
    const container = scriptContainerRef.current;
    container.innerHTML = '';

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = rawScript;

    // Convert string <script> elements into real executable DOM script elements
    const scripts = tempDiv.querySelectorAll('script');
    scripts.forEach((oldScript) => {
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      newScript.textContent = oldScript.textContent;
      oldScript.parentNode?.replaceChild(newScript, oldScript);
    });

    while (tempDiv.firstChild) {
      container.appendChild(tempDiv.firstChild);
    }
  }, [rawScript]);

  // 1. Raw Web / Script Tag execution view (AdSense / Adsterra / Monetag / Custom HTML)
  if (rawScript.trim() && (mode === 'google_adsense' || mode === 'third_party_web')) {
    return (
      <div className="my-6">
        <div
          className={`rounded-2xl p-3 sm:p-4 bg-white dark:bg-[#151F32] border border-blue-500/25 dark:border-blue-500/35 shadow-sm flex flex-col justify-between overflow-hidden ${
            isRectangle ? 'min-h-[250px]' : 'min-h-[100px]'
          }`}
          style={{ contentVisibility: 'auto' }}
        >
          {/* Compliance Header */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2 pb-1 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white font-bold tracking-wider text-[9px] uppercase shadow-sm">
                {t.advertisementLabel || 'Advertisement'}
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-medium text-[10px]">
                {mode === 'google_adsense' ? 'Google AdSense' : 'Ad Network Partner'}
              </span>
            </div>
            <span className="flex items-center gap-1 text-slate-400 cursor-help">
              <Info className="w-3 h-3 text-blue-500" />
              <span className="text-[9px] font-semibold">AdChoices</span>
            </span>
          </div>

          {/* Script mount target */}
          <div
            ref={scriptContainerRef}
            className="flex-1 w-full flex items-center justify-center overflow-hidden min-h-[60px]"
          />
        </div>
      </div>
    );
  }

  // 2. Custom Direct Sponsor / Affiliate Banner
  if (mode === 'custom_direct' && adSettings?.customSponsor) {
    const sponsor = adSettings.customSponsor;
    return (
      <div className="my-6">
        <div
          className={`rounded-2xl p-3.5 sm:p-4 bg-gradient-to-r from-blue-50/80 via-white to-indigo-50/70 dark:from-[#151F32] dark:via-[#192338] dark:to-[#172033] border border-blue-500/30 dark:border-blue-500/40 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
            isRectangle ? 'min-h-[250px]' : 'min-h-[100px]'
          }`}
          style={{ contentVisibility: 'auto' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2 pb-1.5 border-b border-slate-200/50 dark:border-slate-800/60 shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white font-bold tracking-wider text-[9px] uppercase shadow-sm">
                {sponsor.badgeText || t.sponsored || 'Sponsored'}
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-medium text-[10px]">
                Verified Partner
              </span>
            </div>
            <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400 text-[10px] font-semibold">
              <Zap className="w-3 h-3" />
              <span>Direct Sponsor</span>
            </span>
          </div>

          {/* Body */}
          <div className="flex items-center gap-3 flex-1 min-w-0 py-1">
            {sponsor.bannerImageUrl && (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 shadow-sm border border-slate-200/60 dark:border-slate-700/60">
                <img
                  src={sponsor.bannerImageUrl}
                  alt={sponsor.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                {sponsor.title}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                {sponsor.description}
              </p>
            </div>
            <button
              onClick={() => {
                if (sponsor.targetUrl) window.open(sponsor.targetUrl, '_blank', 'noopener,noreferrer');
              }}
              className="shrink-0 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition-transform active:scale-[0.96]"
            >
              <span>{sponsor.ctaText || 'Learn More'}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Google AdMob / Third-Party Web / AdSense Native Partner View
  return (
    <div className="my-6">
      <div
        className={`rounded-2xl p-3.5 sm:p-4 bg-gradient-to-r from-blue-50/70 via-white to-indigo-50/60 dark:from-[#151F32] dark:via-[#18243b] dark:to-[#172136] border border-blue-500/25 dark:border-blue-500/35 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md transition-all flex flex-col justify-between ${
          isRectangle ? 'min-h-[250px]' : 'min-h-[100px]'
        }`}
        style={{ contentVisibility: 'auto' }}
      >
        {/* Ad Header: Clear Advertisement & Sponsored disclosure */}
        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2 pb-1.5 border-b border-slate-200/50 dark:border-slate-800/60 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white font-bold tracking-wider text-[9px] uppercase shadow-sm">
              {t.advertisementLabel || 'Advertisement'}
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-medium text-[10px]">
              {mode === 'google_admob' ? 'AdMob Native Unit' : mode === 'third_party_web' ? 'Global Ad Network' : t.sponsored}
            </span>
          </div>
          <span
            className="flex items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-help"
            title="Google AdSense & AdMob Partner Ad Placement with guaranteed CLS slot height reservation"
          >
            <Info className="w-3 h-3 text-blue-500" />
            <span className="text-[9px] font-semibold">AdChoices</span>
          </span>
        </div>

        {/* Medium Rectangle Extended Content */}
        {isRectangle && (
          <div className="py-2 flex-1 flex flex-col justify-center items-center text-center px-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/25 mb-2">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
              {t.adHeadline}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 max-w-xs">
              {t.adBody}
            </p>
            <div className="mt-2 flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Google Certified Ad Partner</span>
            </div>
          </div>
        )}

        {/* Standard Banner Layout */}
        {!isRectangle && (
          <div className="flex items-center justify-between gap-3 flex-1">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/25">
                {mode === 'third_party_web' ? <Globe className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
              </div>

              <div className="min-w-0">
                <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                  {t.adHeadline}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5 leading-relaxed">
                  {t.adBody}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                window.open('https://play.google.com', '_blank', 'noopener,noreferrer');
              }}
              className="shrink-0 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition-transform active:scale-[0.96]"
            >
              <span>{t.installNow}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Bottom CTA for Rectangle Variant */}
        {isRectangle && (
          <button
            onClick={() => {
              window.open('https://play.google.com', '_blank', 'noopener,noreferrer');
            }}
            className="w-full mt-2 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 transition-transform active:scale-[0.96]"
          >
            <span>{t.installNow}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
