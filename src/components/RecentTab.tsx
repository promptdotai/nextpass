import React, { useState } from 'react';
import {
  MessageSquare,
  MoreVertical,
  Play,
  Download,
  Share2,
  Heart,
  BookOpen,
  Check,
} from 'lucide-react';
import {
  PostItem,
  TranslationDictionary,
  Language,
  UniversalAdSettings,
  getPostTitle,
  getPostExcerpt,
  getPostDate,
  getLocalizedCategory,
} from '../types';
import { NativeAdCard } from './NativeAdCard';
import { LegalFooter } from './LegalFooter';
import { LegalTabType } from './LegalModal';
import { handleImageError } from '../utils/mediaFallback';

interface RecentTabProps {
  posts: PostItem[];
  onSelectPost: (post: PostItem) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenLegal: (tab: LegalTabType) => void;
  t: TranslationDictionary;
  currentLang: Language;
  isRtl?: boolean;
  adSettings?: UniversalAdSettings;
}

export const RecentTab: React.FC<RecentTabProps> = ({
  posts,
  onSelectPost,
  favorites,
  onToggleFavorite,
  onOpenLegal,
  t,
  currentLang,
  isRtl = false,
  adSettings,
}) => {
  const [activeMenuPostId, setActiveMenuPostId] = useState<string | null>(null);
  const [copyToast, setCopyToast] = useState(false);

  if (posts.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p className="text-sm">{t.noItemsFound}</p>
      </div>
    );
  }

  const heroPost = posts[0];
  const listPosts = posts.slice(1);

  const handleShare = async (e: React.MouseEvent, post: PostItem) => {
    e.stopPropagation();
    setActiveMenuPostId(null);
    const title = getPostTitle(post, currentLang);
    const excerpt = getPostExcerpt(post, currentLang);
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: excerpt,
          url: window.location.href,
        });
        return;
      } catch {
        // quiet
      }
    }
    navigator.clipboard.writeText(`${title}\n${window.location.href}`);
    setCopyToast(true);
    setTimeout(() => setCopyToast(false), 2000);
  };

  return (
    <div className="space-y-4 px-3 pb-[calc(6rem+env(safe-area-inset-bottom,16px))] pt-2 relative">
      {/* Non-blocking Copied Toast */}
      {copyToast && (
        <aside
          aria-live="polite"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-2xl bg-blue-600 text-white text-xs font-bold shadow-xl shadow-blue-600/30 flex items-center gap-1.5 animate-in fade-in zoom-in-95 pointer-events-none"
        >
          <Check className="w-3.5 h-3.5 stroke-[3]" />
          <span>{t.linkCopied}</span>
        </aside>
      )}

      {/* 1. Top Hero Card */}
      {heroPost && (
        <article
          onClick={() => onSelectPost(heroPost)}
          className="group cursor-pointer rounded-2xl overflow-hidden bg-white dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80 shadow-[0_2px_14px_rgba(0,0,0,0.04)] hover:shadow-lg dark:shadow-none hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all duration-200 active:scale-[0.98]"
        >
          {/* Large Featured Thumbnail */}
          <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
            <img
              src={heroPost.image_url}
              alt={getPostTitle(heroPost, currentLang)}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={handleImageError}
            />

            {/* Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

            {/* Badge overlay (Play / Download / Read) */}
            <div className="absolute top-3 left-3 rtl:right-3 rtl:left-auto flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-full bg-blue-600/95 text-white font-bold text-[10px] uppercase tracking-wider shadow flex items-center gap-1 backdrop-blur-sm">
                {heroPost.type === 'video' ? (
                  <>
                    <Play className="w-3 h-3 fill-white" />
                    <span>{t.filterVideos}</span>
                  </>
                ) : heroPost.type === 'app' ? (
                  <>
                    <Download className="w-3 h-3" />
                    <span>{t.downloadApp || 'Download'}</span>
                  </>
                ) : heroPost.type === 'pdf' ? (
                  <>
                    <BookOpen className="w-3 h-3" />
                    <span>{t.readBook}</span>
                  </>
                ) : (
                  <span>{getLocalizedCategory(heroPost.category, t)}</span>
                )}
              </span>
            </div>

            {/* Favorite button on Hero */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(heroPost.id);
              }}
              className={`absolute top-3 right-3 rtl:left-3 rtl:right-auto p-2 rounded-full backdrop-blur-md transition-all active:scale-[0.92] ${
                favorites.includes(heroPost.id)
                  ? 'bg-rose-500 text-white shadow-md'
                  : 'bg-black/40 text-white/90 hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${favorites.includes(heroPost.id) ? 'fill-white' : ''}`} />
            </button>

            {/* Bottom Hero Headline & Excerpt in User Selected Language */}
            <div className="absolute bottom-0 inset-x-0 p-4 text-white">
              <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider block mb-1">
                {getLocalizedCategory(heroPost.category, t)} · {getPostDate(heroPost, currentLang)}
              </span>
              <h2 className="text-base sm:text-lg font-bold leading-snug line-clamp-2">
                {getPostTitle(heroPost, currentLang)}
              </h2>
            </div>
          </div>
        </article>
      )}

      {/* 2. Feed List with rows and Native Ads after every 4th item */}
      <section className="space-y-3">
        {listPosts.map((post, index) => {
          const isFavorited = favorites.includes(post.id);
          const adFrequency = adSettings?.guard?.inFeedFrequency || 4;
          const showAdAfter = (index + 1) % adFrequency === 0;
          const localizedTitle = getPostTitle(post, currentLang);
          const localizedExcerpt = getPostExcerpt(post, currentLang);
          const localizedCategory = getLocalizedCategory(post.category, t);
          const localizedDate = getPostDate(post, currentLang);

          return (
            <React.Fragment key={post.id}>
              {/* Row Item */}
              <article
                onClick={() => onSelectPost(post)}
                className="group cursor-pointer rounded-2xl p-3 sm:p-3.5 bg-white dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80 hover:border-blue-500/40 dark:hover:border-blue-500/40 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-md dark:shadow-none transition-all duration-200 active:scale-[0.98] flex items-center justify-between gap-3 relative"
              >
                {/* Left Column: Title, Excerpt, Metadata */}
                <div className="flex-1 min-w-0 pr-1 rtl:pr-0 rtl:pl-1 flex flex-col justify-between self-stretch">
                  <div>
                    <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {localizedTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                      {localizedExcerpt}
                    </p>
                  </div>

                  {/* Metadata Row: Comment count, Date, Category */}
                  <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                    <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                      <MessageSquare className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                      <span>{post.comments_count}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{localizedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-600 dark:text-blue-400 truncate max-w-[120px]">
                      {localizedCategory}
                    </span>
                  </div>
                </div>

                {/* Right Column: Square Rounded Thumbnail + 3-Dot Menu */}
                <div className="relative shrink-0 flex flex-col items-end">
                  <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-200 dark:ring-slate-700 shadow-sm">
                    <img
                      src={post.image_url}
                      alt={localizedTitle}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={handleImageError}
                    />
                  </div>

                  {/* 3-Dot Quick Action Trigger */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenuPostId(activeMenuPostId === post.id ? null : post.id);
                    }}
                    className="mt-1 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title={t.options}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {/* Quick Action Popover Menu */}
                  {activeMenuPostId === post.id && (
                    <>
                      <div
                        className="fixed inset-0 z-20"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuPostId(null);
                        }}
                      />
                      <div className="absolute right-0 bottom-8 rtl:left-0 rtl:right-auto w-40 rounded-2xl bg-white dark:bg-[#151F32] border border-slate-200/80 dark:border-slate-700/80 shadow-2xl p-1 z-30 text-xs animate-in fade-in zoom-in-95 duration-150">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(post.id);
                            setActiveMenuPostId(null);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all active:scale-[0.98]"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
                          <span>{isFavorited ? t.bookmarked : t.bookmark}</span>
                        </button>
                        <button
                          onClick={(e) => handleShare(e, post)}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all active:scale-[0.98]"
                        >
                          <Share2 className="w-3.5 h-3.5 text-blue-600" />
                          <span>{t.share}</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </article>

              {/* Native Ad Card embedded with policy-guarded frequency */}
              {showAdAfter && (
                <NativeAdCard t={t} adSettings={adSettings} slotType="inFeedNative" />
              )}
            </React.Fragment>
          );
        })}
      </section>

      {/* Compliance & Legal Footer */}
      <LegalFooter onOpenLegal={onOpenLegal} t={t} />
    </div>
  );
};
