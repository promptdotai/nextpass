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

  // Color and tint styling per category
  const getCategoryStyles = (id: string) => {
    switch (id) {
      case 'ai_tools':
        return {
          container: 'bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/20',
          hoverBg: 'group-hover:bg-blue-600 group-hover:text-white',
        };
      case 'business_finance':
        return {
          container: 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
          hoverBg: 'group-hover:bg-emerald-600 group-hover:text-white',
        };
      case 'productivity':
        return {
          container: 'bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
          hoverBg: 'group-hover:bg-indigo-600 group-hover:text-white',
        };
      case 'startup_guides':
        return {
          container: 'bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/20',
          hoverBg: 'group-hover:bg-amber-600 group-hover:text-white',
        };
      case 'ai_prompts':
        return {
          container: 'bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/20',
          hoverBg: 'group-hover:bg-purple-600 group-hover:text-white',
        };
      case 'tech_news':
        return {
          container: 'bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 border-sky-500/20',
          hoverBg: 'group-hover:bg-sky-600 group-hover:text-white',
        };
      case 'pdf_books':
        return {
          container: 'bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/20',
          hoverBg: 'group-hover:bg-rose-600 group-hover:text-white',
        };
      case 'video_tutorials':
        return {
          container: 'bg-teal-500/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 border-teal-500/20',
          hoverBg: 'group-hover:bg-teal-600 group-hover:text-white',
        };
      default:
        return {
          container: 'bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/20',
          hoverBg: 'group-hover:bg-blue-600 group-hover:text-white',
        };
    }
  };

  // Icon mapping
  const renderIcon = (name: string) => {
    const props = { className: 'w-5 h-5 transition-transform duration-200 group-hover:scale-110' };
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
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedCatId(null)}
            className="p-2.5 rounded-xl bg-white dark:bg-[#151F32] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all active:scale-[0.96] border border-slate-200/60 dark:border-slate-800/80 shadow-sm"
          >
            <ArrowLeft className="w-5 h-5 rtl:rotate-180 text-blue-600 dark:text-blue-400" />
          </button>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {catLabel}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {filtered.length} {t.itemsFoundText}
            </p>
          </div>
        </div>

        {/* Filtered Posts List */}
        {filtered.length === 0 ? (
          <div className="py-12 text-center p-6 rounded-3xl bg-white dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80 space-y-2 shadow-sm">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t.noCategoryItems}
            </p>
            <p className="text-xs text-slate-500">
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
                  className="cursor-pointer group rounded-2xl p-3 sm:p-3.5 bg-white dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80 hover:border-blue-500/40 dark:hover:border-blue-500/40 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-md dark:shadow-none flex items-center justify-between gap-3 transition-all active:scale-[0.98]"
                >
                  <div className="flex-1 min-w-0 pr-1 rtl:pr-0 rtl:pl-1">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block mb-0.5">
                      {localizedCategory}
                    </span>
                    <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {localizedTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                      {localizedExcerpt}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                      <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        <MessageSquare className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                        <span>{post.comments_count}</span>
                      </span>
                      <span>·</span>
                      <span>{localizedDate}</span>
                    </div>
                  </div>

                  <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 ring-1 ring-slate-200/60 dark:ring-slate-700/60 shadow-sm">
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
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {t.allCategories}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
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
              className="group flex flex-col items-center justify-center p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80 hover:border-blue-500/40 dark:hover:border-blue-500/40 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-md dark:shadow-none transition-all duration-200 active:scale-[0.95]"
            >
              {/* Soft tinted rounded-square container */}
              <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-2 shadow-sm transition-all duration-200 ${styles.container} ${styles.hoverBg}`}>
                {renderIcon(cat.iconName)}
              </div>

              <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 text-center leading-tight line-clamp-2">
                {catLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
