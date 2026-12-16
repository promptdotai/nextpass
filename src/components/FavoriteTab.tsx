import React from 'react';
import { Heart, Trash2, ArrowRight, MessageSquare } from 'lucide-react';
import {
  PostItem,
  TranslationDictionary,
  Language,
  getPostTitle,
  getPostDate,
  getLocalizedCategory,
} from '../types';
import { handleImageError } from '../utils/mediaFallback';

interface FavoriteTabProps {
  favoritePosts: PostItem[];
  onSelectPost: (post: PostItem) => void;
  onToggleFavorite: (id: string) => void;
  onNavigateHome: () => void;
  t: TranslationDictionary;
  currentLang: Language;
}

export const FavoriteTab: React.FC<FavoriteTabProps> = ({
  favoritePosts,
  onSelectPost,
  onToggleFavorite,
  onNavigateHome,
  t,
  currentLang,
}) => {
  return (
    <div className="space-y-4 px-3 pb-[calc(6rem+env(safe-area-inset-bottom,16px))] pt-2">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {t.favoritesTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.favoritesSubtitle}
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
          {favoritePosts.length}
        </span>
      </div>

      {/* Empty State */}
      {favoritePosts.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-3xl bg-white dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80 space-y-4 shadow-sm">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-blue-500/10 dark:bg-blue-500/20 border border-blue-500/25 text-blue-500 flex items-center justify-center animate-pulse">
            <Heart className="w-8 h-8 fill-blue-500/20" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              {t.noFavoritesYet}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1 leading-relaxed">
              {t.favoritesEmptyHint}
            </p>
          </div>
          <button
            onClick={onNavigateHome}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs inline-flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition-all active:scale-[0.96]"
          >
            <span>{t.explore}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {favoritePosts.map((post) => {
            const localizedTitle = getPostTitle(post, currentLang);
            const localizedCategory = getLocalizedCategory(post.category, t);
            const localizedDate = getPostDate(post, currentLang);

            return (
              <article
                key={post.id}
                onClick={() => onSelectPost(post)}
                className="cursor-pointer group p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80 hover:border-blue-500/40 dark:hover:border-blue-500/40 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-md dark:shadow-none flex items-center justify-between gap-3 transition-all active:scale-[0.98]"
              >
                <div className="flex-1 min-w-0 pr-1 rtl:pr-0 rtl:pl-1">
                  <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400">
                    {localizedCategory}
                  </span>
                  <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug mt-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {localizedTitle}
                  </h3>
                  <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                    <span>{localizedDate}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                      <span>{post.comments_count}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-200/60 dark:ring-slate-700/60">
                    <img
                      src={post.image_url}
                      alt={localizedTitle}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                      onError={handleImageError}
                    />
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(post.id);
                    }}
                    className="p-2.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all active:scale-[0.92]"
                    title={t.removeSaved}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
