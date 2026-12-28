import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, HelpCircle, ExternalLink, Zap } from 'lucide-react';
import { TranslationDictionary, UniversalAdSettings } from '../types';

interface InterstitialAdModalProps {
  isOpen: boolean;
  targetActionName: string;
  onComplete: () => void;
  onCancel: () => void;
  t?: TranslationDictionary;
  adSettings?: UniversalAdSettings;
}

export const InterstitialAdModal: React.FC<InterstitialAdModalProps> = ({
  isOpen,
  targetActionName,
  onComplete,
  onCancel,
  t,
  adSettings,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [canSkip, setCanSkip] = useState(false);
  const [showDeveloperTip, setShowDeveloperTip] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(4);
      setCanSkip(false);
      return;
    }

    setSecondsLeft(4);
    setCanSkip(false);

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanSkip(true);
          return 0;
        }
        if (prev === 2) {
          setCanSkip(true);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const mode = adSettings?.networkMode || 'google_adsense';
  const customSponsor = adSettings?.customSponsor;
  const isCustomDirect = mode === 'custom_direct' && Boolean(customSponsor);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1918]/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm rounded-[12px] bg-[#F5F4EF] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] overflow-hidden p-5">
        {/* Top bar with ad label and countdown */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[6px] bg-[#D97757]/15 text-[#D97757] border border-[#D97757]/30">
              {isCustomDirect ? customSponsor?.badgeText || 'Sponsor Ad' : t?.adBreak || 'Ad Break'}
            </span>
            <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] font-medium">
              {mode === 'google_admob' ? 'Google AdMob' : isCustomDirect ? 'Verified Partner' : 'AdSense Network'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDeveloperTip(!showDeveloperTip)}
              className="text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] p-1"
              title="Ad network configuration hook"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <div className="text-xs font-mono font-bold text-[#D97757] bg-[#D97757]/12 border border-[#D97757]/30 px-2 py-0.5 rounded-[8px]">
              {secondsLeft > 0 ? `${secondsLeft}s` : 'Ready!'}
            </div>
          </div>
        </div>

        {/* Ad creative illustration */}
        {isCustomDirect && customSponsor ? (
          <div className="relative rounded-[12px] overflow-hidden bg-[#EAE8E1] dark:bg-[#1C1B19] p-5 text-center mb-4 border border-[#E0DDD5] dark:border-[#363430]">
            {customSponsor.bannerImageUrl ? (
              <div className="w-20 h-20 mx-auto mb-3 rounded-[10px] overflow-hidden border border-[#E0DDD5] dark:border-[#363430]">
                <img
                  src={customSponsor.bannerImageUrl}
                  alt={customSponsor.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-16 h-16 mx-auto mb-3 rounded-[10px] bg-[#D97757] flex items-center justify-center">
                <Zap className="w-8 h-8 text-white" />
              </div>
            )}

            <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] mb-1 line-clamp-1">
              {customSponsor.title}
            </h3>
            <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] leading-relaxed max-w-xs mx-auto line-clamp-2">
              {customSponsor.description}
            </p>

            {customSponsor.targetUrl && (
              <button
                onClick={() => window.open(customSponsor.targetUrl, '_blank', 'noopener,noreferrer')}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-semibold transition-colors"
              >
                <span>{customSponsor.ctaText || 'Learn More'}</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>
        ) : (
          <div className="relative rounded-[12px] overflow-hidden bg-[#EAE8E1] dark:bg-[#1C1B19] p-5 text-center mb-4 border border-[#E0DDD5] dark:border-[#363430]">
            <div className="w-16 h-16 mx-auto mb-3 rounded-[10px] bg-[#D97757] flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-white" />
            </div>

            <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] mb-1">
              Nextpass High-Speed Hub
            </h3>
            <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] leading-relaxed max-w-xs mx-auto">
              Experience verified Android app discoveries and in-app multimedia reading on Nextpass.
            </p>

            <div className="mt-4 flex items-center justify-center gap-1 text-[11px] text-[#D97757] font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Nextpass Verified & Secure</span>
            </div>
          </div>
        )}

        {/* Developer tip drawer */}
        {showDeveloperTip && (
          <div className="mb-4 p-3 rounded-[10px] bg-[#EAE8E1] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[11px] text-[#5C5A55] dark:text-[#A8A49B] leading-relaxed">
            <p className="font-semibold text-[#D97757] mb-1">AdMob / Ad Network Hook:</p>
            <p className="font-mono text-[10px] text-[#1A1918] dark:text-[#F0EFEA] bg-[#F5F4EF] dark:bg-[#262522] p-2 rounded-[8px] border border-[#E0DDD5] dark:border-[#363430] break-all">
              {mode === 'google_admob'
                ? `Ad Unit ID: ${adSettings?.mobileAds?.interstitialAdUnitId || 'ca-app-pub-xxx/yyy'}\nApp ID: ${adSettings?.mobileAds?.appId || 'ca-app-pub-xxx~yyy'}`
                : `Active Mode: ${mode}\nCooldown: ${adSettings?.guard?.interstitialCooldownSeconds || 60}s`}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          {canSkip ? (
            <button
              onClick={onComplete}
              className="w-full py-3 px-4 rounded-[8px] font-semibold text-sm bg-[#D97757] hover:bg-[#C66647] text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <span>{t?.continueTo ? `${t.continueTo} ${targetActionName}` : `Continue to ${targetActionName}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-full py-3 px-4 rounded-[8px] text-center text-xs text-[#5C5A55] dark:text-[#A8A49B] bg-[#EAE8E1] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] font-medium">
              {t?.waitSeconds ? `${t.waitSeconds}: ${secondsLeft}s` : `Please wait ${secondsLeft} seconds...`}
            </div>
          )}

          <button
            onClick={onCancel}
            className="w-full py-2 text-xs text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] transition-colors"
          >
            {t?.cancel || 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
