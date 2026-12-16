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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm rounded-2xl bg-[#151F32] border border-slate-700/80 text-white shadow-2xl overflow-hidden p-5">
        {/* Top bar with ad label and countdown */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
              {isCustomDirect ? customSponsor?.badgeText || 'Sponsor Ad' : t?.adBreak || 'Ad Break'}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              {mode === 'google_admob' ? 'Google AdMob' : isCustomDirect ? 'Verified Partner' : 'AdSense Network'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDeveloperTip(!showDeveloperTip)}
              className="text-slate-400 hover:text-white p-1"
              title="Ad network configuration hook"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <div className="text-xs font-mono font-bold text-blue-400 bg-blue-950/60 border border-blue-500/30 px-2 py-0.5 rounded-full">
              {secondsLeft > 0 ? `${secondsLeft}s` : 'Ready!'}
            </div>
          </div>
        </div>

        {/* Ad creative illustration */}
        {isCustomDirect && customSponsor ? (
          <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-[#1e2e4a] via-[#151F32] to-[#121b2d] p-5 text-center mb-4 border border-blue-500/20 shadow-inner">
            {customSponsor.bannerImageUrl ? (
              <div className="w-20 h-20 mx-auto mb-3 rounded-2xl overflow-hidden shadow-lg border border-blue-400/30">
                <img
                  src={customSponsor.bannerImageUrl}
                  alt={customSponsor.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Zap className="w-8 h-8 text-white" />
              </div>
            )}

            <h3 className="font-bold text-base text-white mb-1 line-clamp-1">
              {customSponsor.title}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto line-clamp-2">
              {customSponsor.description}
            </p>

            {customSponsor.targetUrl && (
              <button
                onClick={() => window.open(customSponsor.targetUrl, '_blank', 'noopener,noreferrer')}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm"
              >
                <span>{customSponsor.ctaText || 'Learn More'}</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>
        ) : (
          <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-[#1e2e4a] via-[#151F32] to-[#121b2d] p-5 text-center mb-4 border border-blue-500/20 shadow-inner">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Sparkles className="w-8 h-8 text-white" />
            </div>

            <h3 className="font-bold text-base text-white mb-1">
              Nextpass High-Speed Hub
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">
              Experience verified Android app discoveries and in-app multimedia reading on Nextpass.
            </p>

            <div className="mt-4 flex items-center justify-center gap-1 text-[11px] text-blue-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Nextpass Verified & Secure</span>
            </div>
          </div>
        )}

        {/* Developer tip drawer */}
        {showDeveloperTip && (
          <div className="mb-4 p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            <p className="font-semibold text-blue-400 mb-1">🔧 AdMob / Ad Network Hook:</p>
            <p className="font-mono text-[10px] text-slate-400 bg-slate-900 p-2 rounded border border-slate-800 break-all">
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
              className="w-full py-3 px-4 rounded-xl font-medium text-sm bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all active:scale-[0.98]"
            >
              <span>{t?.continueTo ? `${t.continueTo} ${targetActionName}` : `Continue to ${targetActionName}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-full py-3 px-4 rounded-xl text-center text-xs text-slate-400 bg-slate-800/80 border border-slate-700/60 font-medium">
              {t?.waitSeconds ? `${t.waitSeconds}: ${secondsLeft}s` : `Please wait ${secondsLeft} seconds...`}
            </div>
          )}

          <button
            onClick={onCancel}
            className="w-full py-2 text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            {t?.cancel || 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
