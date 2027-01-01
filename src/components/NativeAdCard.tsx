import React, { useEffect, useRef } from 'react';
import { ExternalLink, Sparkles, Info, ShieldCheck, Zap, Globe } from 'lucide-react';
import { TranslationDictionary, UniversalAdSettings } from '../types';
import { recordAdImpression, recordAdClick } from '../services/analyticsService';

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

  // Track ad impression when slot is enabled
  useEffect(() => {
    if (adSettings?.enabled && adSettings.slots[slotType]) {
      recordAdImpression(slotType);
    }
  }, [slotType, adSettings?.enabled]);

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
          className={`rounded-[12px] p-3.5 sm:p-4 bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex flex-col justify-between overflow-hidden ${
            isRectangle ? 'min-h-[250px]' : 'min-h-[100px]'
          }`}
          style={{ contentVisibility: 'auto' }}
        >
          {/* Compliance Header */}
          <div className="flex items-center justify-between text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mb-2 pb-1.5 border-b border-[#E0DDD5] dark:border-[#363430] shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-[6px] bg-[#D97757] text-white font-bold tracking-wider text-[9px] uppercase">
                {t.advertisementLabel || 'Advertisement'}
              </span>
              <span className="text-[#5C5A55] dark:text-[#A8A49B] font-medium text-[10px]">
                {mode === 'google_adsense' ? 'Google AdSense' : 'Ad Network Partner'}
              </span>
            </div>
            <span className="flex items-center gap-1 text-[#5C5A55] dark:text-[#A8A49B] cursor-help">
              <Info className="w-3 h-3 text-[#D97757]" />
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
          className={`rounded-[12px] p-3.5 sm:p-4 bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] transition-all flex flex-col justify-between ${
            isRectangle ? 'min-h-[250px]' : 'min-h-[100px]'
          }`}
          style={{ contentVisibility: 'auto' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mb-2 pb-1.5 border-b border-[#E0DDD5] dark:border-[#363430] shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-[6px] bg-[#D97757] text-white font-bold tracking-wider text-[9px] uppercase">
                {sponsor.badgeText || t.sponsored || 'Sponsored'}
              </span>
              <span className="text-[#5C5A55] dark:text-[#A8A49B] font-medium text-[10px]">
                Verified Partner
              </span>
            </div>
            <span className="flex items-center gap-1 text-[#D97757] text-[10px] font-semibold">
              <Zap className="w-3 h-3" />
              <span>Direct Sponsor</span>
            </span>
          </div>

          {/* Body */}
          <div className="flex items-center gap-3 flex-1 min-w-0 py-1">
            {sponsor.bannerImageUrl && (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-[8px] overflow-hidden bg-[#F5F4EF] dark:bg-[#1C1B19] shrink-0 border border-[#E0DDD5] dark:border-[#363430]">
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
              <h4 className="font-serif font-bold text-xs sm:text-sm text-[#1A1918] dark:text-[#F0EFEA] truncate">
                {sponsor.title}
              </h4>
              <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] line-clamp-2 mt-0.5 leading-relaxed">
                {sponsor.description}
              </p>
            </div>
            <button
              onClick={() => {
                recordAdClick(slotType, sponsor.targetUrl);
                if (sponsor.targetUrl) window.open(sponsor.targetUrl, '_blank', 'noopener,noreferrer');
              }}
              className="shrink-0 px-3.5 py-2 bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-semibold rounded-[8px] flex items-center gap-1.5 transition-all active:scale-[0.96]"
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
        className={`rounded-[12px] p-3.5 sm:p-4 bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] transition-all flex flex-col justify-between ${
          isRectangle ? 'min-h-[250px]' : 'min-h-[100px]'
        }`}
        style={{ contentVisibility: 'auto' }}
      >
        {/* Ad Header: Clear Advertisement & Sponsored disclosure */}
        <div className="flex items-center justify-between text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mb-2 pb-1.5 border-b border-[#E0DDD5] dark:border-[#363430] shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-[6px] bg-[#D97757] text-white font-bold tracking-wider text-[9px] uppercase">
              {t.advertisementLabel || 'Advertisement'}
            </span>
            <span className="text-[#5C5A55] dark:text-[#A8A49B] font-medium text-[10px]">
              {mode === 'google_admob' ? 'AdMob Native Unit' : mode === 'third_party_web' ? 'Global Ad Network' : t.sponsored}
            </span>
          </div>
          <span
            className="flex items-center gap-1 text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] cursor-help"
            title="Google AdSense & AdMob Partner Ad Placement with guaranteed CLS slot height reservation"
          >
            <Info className="w-3 h-3 text-[#D97757]" />
            <span className="text-[9px] font-semibold">AdChoices</span>
          </span>
        </div>

        {/* Medium Rectangle Extended Content */}
        {isRectangle && (
          <div className="py-2 flex-1 flex flex-col justify-center items-center text-center px-2">
            <div className="w-12 h-12 rounded-[8px] bg-[#D97757] text-white flex items-center justify-center mb-2">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-sm text-[#1A1918] dark:text-[#F0EFEA] line-clamp-1">
              {t.adHeadline}
            </h4>
            <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] line-clamp-2 mt-1 max-w-xs">
              {t.adBody}
            </p>
            <div className="mt-2 flex items-center gap-1 text-[11px] text-[#D97757] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Google Certified Ad Partner</span>
            </div>
          </div>
        )}

        {/* Standard Banner Layout */}
        {!isRectangle && (
          <div className="flex items-center justify-between gap-3 flex-1">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-[8px] bg-[#D97757] text-white flex items-center justify-center shrink-0">
                {mode === 'third_party_web' ? <Globe className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
              </div>

              <div className="min-w-0">
                <h4 className="font-serif font-bold text-xs sm:text-sm text-[#1A1918] dark:text-[#F0EFEA] truncate">
                  {t.adHeadline}
                </h4>
                <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] line-clamp-1 mt-0.5 leading-relaxed">
                  {t.adBody}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                recordAdClick(slotType, 'https://play.google.com');
                window.open('https://play.google.com', '_blank', 'noopener,noreferrer');
              }}
              className="shrink-0 px-3.5 py-2 bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-semibold rounded-[8px] flex items-center gap-1.5 transition-all active:scale-[0.96]"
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
              recordAdClick(slotType, 'https://play.google.com');
              window.open('https://play.google.com', '_blank', 'noopener,noreferrer');
            }}
            className="w-full mt-2 py-2.5 bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-semibold rounded-[8px] flex items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
          >
            <span>{t.installNow}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
