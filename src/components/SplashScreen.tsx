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
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F5F4EF] dark:bg-[#1C1B19] transition-opacity duration-500 ease-out cursor-pointer select-none ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center space-y-4 animate-in zoom-in-95 duration-500">
        {/* Centered Nextpass Logo Icon with Clean 1px Frame */}
        <div className="w-28 h-28 rounded-[12px] overflow-hidden border border-[#E0DDD5] dark:border-[#363430] bg-[#EAE8E1] dark:bg-[#262522] flex items-center justify-center p-1">
          <img
            src="/assets/aistudio/nextpass_icon.png"
            alt="Nextpass Logo"
            className="w-full h-full object-cover rounded-[8px]"
          />
        </div>

        {/* Brand Name & Subtitle */}
        <div className="text-center pt-2">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#1A1918] dark:text-[#F0EFEA]">
            {brandName || 'Nextpass'}
          </h1>
          <p className="text-xs text-[#D97757] font-semibold tracking-wide uppercase mt-1">
            {subtitle || 'Forward Progress · Continuous Growth'}
          </p>
        </div>

        {/* Minimal loading dots */}
        <div className="flex items-center gap-1.5 pt-4">
          <span className="w-2 h-2 rounded-full bg-[#D97757] animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 rounded-full bg-[#D97757] animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 rounded-full bg-[#D97757] animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};
