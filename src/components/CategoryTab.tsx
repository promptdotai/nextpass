import React, { useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  Briefcase,
  Rocket,
  Terminal,
  Newspaper,
  BookOpen,
  Video,
  Grid,
  ArrowLeft,
  MessageSquare,
} from 'lucide-react';
import {
  PostItem,
  TranslationDictionary,
  Language,
  getPostTitle,
  getPostExcerpt,
  getPostDate,
  getLocalizedCategory,
} from '../types';
import { CATEGORIES_LIST } from '../data/initialData';
import { handleImageError } from '../utils/mediaFallback';

interface CategoryTabProps {
  posts: PostItem[];
  onSelectPost: (post: PostItem) => void;
  t: TranslationDictionary;
  currentLang: Language;
  isRtl?: boolean;
}

export const CategoryTab: React.FC<CategoryTabProps> = ({
  posts,
  onSelectPost,
  t,
  currentLang,
  isRtl = false,
}) => {
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);

  // Subtle editorial tint styling per category
  const getCategoryStyles = (id: string) => {
    switch (id) {
      case 'ai_tools':
        return {
          container: 'bg-[#D97757]/12 dark:bg-[#D97757]/15 text-[#D97757] border-[#D97757]/25',
          hoverBg: 'group-hover:bg-[#D97757] group-hover:text-white group-hover:border-[#D97757]',
        };
      case 'business_finance':
        return {
          container: 'bg-emerald-700/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-700/20',
          hoverBg: 'group-hover:bg-emerald-700 group-hover:text-white group-hover:border-emerald-700',
        };
      case 'productivity':
        return {
          container: 'bg-[#D97757]/12 dark:bg-[#D97757]/15 text-[#C66647] dark:text-[#D97757] border-[#D97757]/25',
          hoverBg: 'group-hover:bg-[#D97757] group-hover:text-white group-hover:border-[#D97757]',
        };
      case 'startup_guides':
        return {
          container: 'bg-amber-700/10 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-700/20',
          hoverBg: 'group-hover:bg-amber-700 group-hover:text-white group-hover:border-amber-700',
        };
      case 'ai_prompts':
        return {
          container: 'bg-[#5C5A55]/12 dark:bg-[#A8A49B]/15 text-[#1A1918] dark:text-[#F0EFEA] border-[#E0DDD5] dark:border-[#363430]',
          hoverBg: 'group-hover:bg-[#D97757] group-hover:text-white group-hover:border-[#D97757]',
        };
      case 'tech_news':
        return {
          container: 'bg-[#D97757]/12 dark:bg-[#D97757]/15 text-[#D97757] border-[#D97757]/25',
          hoverBg: 'group-hover:bg-[#D97757] group-hover:text-white group-hover:border-[#D97757]',
        };
      case 'pdf_books':
        return {
          container: 'bg-rose-700/10 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-700/20',
          hoverBg: 'group-hover:bg-rose-700 group-hover:text-white group-hover:border-rose-700',
        };
      case 'video_tutorials':
        return {
          container: 'bg-teal-700/10 dark:bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-700/20',
          hoverBg: 'group-hover:bg-teal-700 group-hover:text-white group-hover:border-teal-700',
        };
      default:
        return {
          container: 'bg-[#D97757]/12 dark:bg-[#D97757]/15 text-[#D97757] border-[#D97757]/25',
          hoverBg: 'group-hover:bg-[#D97757] group-hover:text-white group-hover:border-[#D97757]',
        };
    }
  };

  // Icon mapping
  const renderIcon = (name: string) => {
    const props = { className: 'w-5 h-5 transition-transform duration-200 group-hover:scale-105' };
    switch (name) {
      case 'Sparkles': return <Sparkles {...props} />;
      case 'TrendingUp': return <TrendingUp {...props} />;
      case 'Briefcase': return <Briefcase {...props} />;
      case 'Rocket': return <Rocket {...props} />;
      case 'Terminal': return <Terminal {...props} />;
      case 'Newspaper': return <Newspaper {...props} />;
      case 'BookOpen': return <BookOpen {...props} />;
      case 'Video': return <Video {...props} />;
      default: return <Grid {...props} />;
    }
  };

  // Get translated name for category
  const getCategoryLabel = (cat: typeof CATEGORIES_LIST[0]) => {
    return (t as unknown as Record<string, string>)[cat.nameKey] || cat.amName;
  };

  // Selected Category View
  if (selectedCatId) {
    const activeCatObj = CATEGORIES_LIST.find((c) => c.id === selectedCatId);
    const catLabel = activeCatObj ? getCategoryLabel(activeCatObj) : selectedCatId;

    const filtered = posts.filter((p) => {
      if (!activeCatObj) return true;
      return (
        p.category.toLowerCase().includes(activeCatObj.id.toLowerCase()) ||
        p.category.toLowerCase().includes(activeCatObj.amName.toLowerCase()) ||
        (activeCatObj.id === 'ai_tools' && (p.category.includes('ai') || p.category.includes('tool'))) ||
        (activeCatObj.id === 'business_finance' && (p.category.includes('bus') || p.category.includes('finan') || p.type === 'app')) ||
        (activeCatObj.id === 'video_tutorials' && p.type === 'video') ||
        (activeCatObj.id === 'pdf_books' && p.type === 'pdf')
      );
    });

    return (
      <div className="space-y-4 px-3 pb-[calc(6rem+env(safe-area-inset-bottom,16px))] pt-2">
        {/* Back Bar */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSelectedCatId(null)}
            className="p-2.5 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A] text-[#1A1918] dark:text-[#F0EFEA] transition-all active:scale-[0.96] border border-[#E0DDD5] dark:border-[#363430]"
          >
            <ArrowLeft className="w-5 h-5 rtl:rotate-180 text-[#D97757]" />
          </button>
          <div>
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#1A1918] dark:text-[#F0EFEA]">
              {catLabel}
            </h2>
            <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] font-medium">
              {filtered.length} {t.itemsFoundText}
            </p>
          </div>
        </div>

        {/* Filtered Posts List */}
        {filtered.length === 0 ? (
          <div className="py-12 text-center p-6 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-2">
            <p className="text-sm font-semibold text-[#1A1918] dark:text-[#F0EFEA]">
              {t.noCategoryItems}
            </p>
            <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B]">
              {t.noItemsFound}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((post) => {
              const localizedTitle = getPostTitle(post, currentLang);
              const localizedExcerpt = getPostExcerpt(post, currentLang);
              const localizedCategory = getLocalizedCategory(post.category, t);
              const localizedDate = getPostDate(post, currentLang);

              return (
                <article
                  key={post.id}
                  onClick={() => onSelectPost(post)}
                  className="cursor-pointer group rounded-[12px] p-3 sm:p-3.5 bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] dark:hover:border-[#D97757] flex items-center justify-between gap-3 transition-all active:scale-[0.99]"
                >
                  <div className="flex-1 min-w-0 pr-1 rtl:pr-0 rtl:pl-1">
                    <span className="text-[10px] font-bold text-[#D97757] uppercase tracking-wider block mb-0.5">
                      {localizedCategory}
                    </span>
                    <h3 className="font-serif font-bold text-xs sm:text-sm text-[#1A1918] dark:text-[#F0EFEA] line-clamp-2 leading-snug group-hover:text-[#D97757] transition-colors">
                      {localizedTitle}
                    </h3>
                    <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] line-clamp-2 mt-1 leading-relaxed">
                      {localizedExcerpt}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-[10px] text-[#5C5A55] dark:text-[#A8A49B] font-medium">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3 text-[#D97757]" />
                        <span>{post.comments_count}</span>
                      </span>
                      <span>·</span>
                      <span>{localizedDate}</span>
                    </div>
                  </div>

                  <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-[10px] overflow-hidden bg-[#F5F4EF] dark:bg-[#1C1B19] shrink-0 border border-[#E0DDD5] dark:border-[#363430]">
                    <img
                      src={post.image_url}
                      alt={localizedTitle}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={handleImageError}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // 3-Column Minimalist Grid View
  return (
    <div className="space-y-4 px-3 pb-[calc(6rem+env(safe-area-inset-bottom,16px))] pt-2">
      {/* Category Section Header */}
      <div className="px-1">
        <h2 className="font-serif text-base sm:text-lg font-bold text-[#1A1918] dark:text-[#F0EFEA]">
          {t.allCategories}
        </h2>
        <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] font-medium">
          {t.exploreByCategory}
        </p>
      </div>

      {/* 3-Column Grid */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {CATEGORIES_LIST.map((cat) => {
          const catLabel = getCategoryLabel(cat);
          const styles = getCategoryStyles(cat.id);
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCatId(cat.id)}
              className="group flex flex-col items-center justify-center p-3.5 sm:p-4 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] dark:hover:border-[#D97757] transition-all duration-200 active:scale-[0.96]"
            >
              {/* Soft tinted rounded-square container */}
              <div className={`w-12 h-12 rounded-[8px] border flex items-center justify-center mb-2 transition-all duration-200 ${styles.container} ${styles.hoverBg}`}>
                {renderIcon(cat.iconName)}
              </div>

              <span className="text-[11px] font-semibold text-[#1A1918] dark:text-[#F0EFEA] text-center leading-tight line-clamp-2">
                {catLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
