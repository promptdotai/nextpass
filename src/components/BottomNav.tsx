import React from 'react';
import { Clock, LayoutGrid, Film, Heart } from 'lucide-react';
import { ActiveTab, TranslationDictionary } from '../types';

interface BottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  favoritesCount: number;
  t: TranslationDictionary;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  favoritesCount,
  t,
}) => {
  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'recent',
      label: t.tabRecent,
      icon: <Clock className="w-5 h-5" />,
    },
    {
      id: 'category',
      label: t.tabCategory,
      icon: <LayoutGrid className="w-5 h-5" />,
    },
    {
      id: 'video_pdf',
      label: t.tabVideoPdf,
      icon: <Film className="w-5 h-5" />,
    },
    {
      id: 'favorite',
      label: t.tabFavorite,
      icon: <Heart className="w-5 h-5" />,
      badge: favoritesCount,
    },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/85 dark:bg-[#0B1120]/85 backdrop-blur-md border-t border-slate-200/60 dark:border-slate-800/80 shadow-[0_-4px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.3)] transition-colors"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 16px))' }}
    >
      <div className="max-w-md md:max-w-xl mx-auto px-2 py-1">
        <div className="grid grid-cols-4 items-center">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative flex flex-col items-center justify-center min-h-[52px] py-1 px-1 rounded-2xl transition-all duration-150 active:scale-[0.94] ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400 font-bold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium'
                }`}
              >
                {/* Active indicator background pill */}
                {isActive && (
                  <span className="absolute inset-x-2 inset-y-1 bg-blue-50/90 dark:bg-blue-950/40 rounded-xl -z-10 animate-in fade-in zoom-in-95 duration-150 border border-blue-500/10 dark:border-blue-500/20" />
                )}

                <div className="relative">
                  {tab.icon}
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-blue-600 text-white text-[9px] font-bold px-1 rounded-full min-w-[14px] text-center leading-tight shadow-sm">
                      {tab.badge}
                    </span>
                  )}
                </div>

                <span className="text-[11px] leading-tight mt-1 whitespace-nowrap truncate max-w-full">
                  {tab.label}
                </span>

                {/* Subtle active indicator dot */}
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
