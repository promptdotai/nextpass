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
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#EAE8E1]/95 dark:bg-[#262522]/95 backdrop-blur-md border-t border-[#E0DDD5] dark:border-[#363430] transition-colors"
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
                className={`relative flex flex-col items-center justify-center min-h-[52px] py-1 px-1 rounded-[8px] transition-colors duration-150 active:scale-[0.96] ${
                  isActive
                    ? 'text-[#D97757] font-semibold'
                    : 'text-[#5C5A55] hover:text-[#1A1918] dark:text-[#A8A49B] dark:hover:text-[#F0EFEA] font-medium'
                }`}
              >
                {/* Active indicator background */}
                {isActive && (
                  <span className="absolute inset-x-2 inset-y-1 bg-[#D97757]/12 rounded-[8px] -z-10 border border-[#D97757]/25" />
                )}

                <div className="relative">
                  {tab.icon}
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-[#D97757] text-white text-[9px] font-bold px-1 rounded-full min-w-[14px] text-center leading-tight tabular-nums">
                      {tab.badge}
                    </span>
                  )}
                </div>

                <span className="text-[11px] leading-tight mt-1 whitespace-nowrap truncate max-w-full">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
