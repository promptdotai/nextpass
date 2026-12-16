import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
  brandName: string;
  subtitle: string;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  brandName,
  subtitle,
}) => {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setFadeOut(true);
    }, 1400);

    const timer2 = setTimeout(() => {
      onFinish();
    }, 1800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [onFinish]);

  return (
    <div
      onClick={() => onFinish()}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] transition-opacity duration-500 ease-out cursor-pointer select-none ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center space-y-4 animate-in zoom-in-95 duration-500">
        {/* Centered Official 3D Nextpass Logo Icon with Royal Blue Glow */}
        <div className="relative">
          <div className="absolute -inset-4 rounded-3xl bg-blue-500/30 blur-2xl animate-pulse" />
          <div className="relative w-28 h-28 rounded-3xl overflow-hidden shadow-2xl ring-4 ring-blue-500/30 bg-blue-600 flex items-center justify-center">
            <img
              src="/assets/aistudio/nextpass_icon.png"
              alt="Nextpass Logo"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Brand Name & Subtitle */}
        <div className="text-center pt-2">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white font-sans uppercase">
            NEXTPASS
          </h1>
          <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold tracking-wide uppercase mt-1">
            {subtitle || 'Forward Progress · Continuous Growth'}
          </p>
        </div>

        {/* Minimal loading dots */}
        <div className="flex items-center gap-1.5 pt-4">
          <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};
