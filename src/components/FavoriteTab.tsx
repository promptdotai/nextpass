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
          <h2 className="font-serif text-base sm:text-lg font-bold text-[#1A1918] dark:text-[#F0EFEA]">
            {t.favoritesTitle}
          </h2>
          <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B]">
            {t.favoritesSubtitle}
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-[8px] bg-[#D97757]/12 text-[#D97757] border border-[#D97757]/25">
          {favoritePosts.length}
        </span>
      </div>

      {/* Empty State */}
      {favoritePosts.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-4">
          <div className="w-16 h-16 mx-auto rounded-[12px] bg-[#D97757]/12 border border-[#D97757]/25 text-[#D97757] flex items-center justify-center">
            <Heart className="w-7 h-7 fill-[#D97757]/20" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA]">
              {t.noFavoritesYet}
            </h3>
            <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] max-w-xs mx-auto mt-1 leading-relaxed">
              {t.favoritesEmptyHint}
            </p>
          </div>
          <button
            onClick={onNavigateHome}
            className="px-4 py-2.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-all active:scale-[0.96]"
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
                className="cursor-pointer group p-3 sm:p-3.5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] dark:hover:border-[#D97757] flex items-center justify-between gap-3 transition-all active:scale-[0.99]"
              >
                <div className="flex-1 min-w-0 pr-1 rtl:pr-0 rtl:pl-1">
                  <span className="text-[10px] uppercase font-bold text-[#D97757] tracking-wider">
                    {localizedCategory}
                  </span>
                  <h3 className="font-serif font-bold text-xs sm:text-sm text-[#1A1918] dark:text-[#F0EFEA] line-clamp-2 leading-snug mt-0.5 group-hover:text-[#D97757] transition-colors">
                    {localizedTitle}
                  </h3>
                  <div className="flex items-center gap-2 mt-2 text-[10px] text-[#5C5A55] dark:text-[#A8A49B] font-medium">
                    <span>{localizedDate}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-[#D97757]" />
                      <span>{post.comments_count}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-16 h-16 rounded-[10px] overflow-hidden bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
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
                    className="p-2.5 rounded-[8px] text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-all active:scale-[0.92]"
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
