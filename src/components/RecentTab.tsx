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
  onOpenAdmin?: () => void;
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
  onOpenAdmin,
  t,
  currentLang,
  isRtl = false,
  adSettings,
}) => {
  const [activeMenuPostId, setActiveMenuPostId] = useState<string | null>(null);
  const [copyToast, setCopyToast] = useState(false);

  if (posts.length === 0) {
    return (
      <div className="p-8 text-center text-[#5C5A55] dark:text-[#A8A49B]">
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
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-[8px] bg-[#1A1918] dark:bg-[#F0EFEA] text-[#F5F4EF] dark:text-[#1C1B19] border border-[#363430] text-xs font-semibold flex items-center gap-1.5 animate-in fade-in zoom-in-95 pointer-events-none"
        >
          <Check className="w-3.5 h-3.5 text-[#D97757] stroke-[2.5]" />
          <span>{t.linkCopied}</span>
        </aside>
      )}

      {/* 1. Top Hero Card */}
      {heroPost && (
        <article
          onClick={() => onSelectPost(heroPost)}
          className="group cursor-pointer rounded-[12px] overflow-hidden bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] dark:hover:border-[#D97757] transition-colors duration-200 active:scale-[0.99]"
        >
          {/* Large Featured Thumbnail */}
          <div className="relative aspect-[16/9] bg-[#1C1B19] overflow-hidden">
            <img
              src={heroPost.image_url}
              alt={getPostTitle(heroPost, currentLang)}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={handleImageError}
            />

            {/* Measured contrast scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1918]/90 via-[#1A1918]/45 to-transparent" />

            {/* Badge overlay (Play / Download / Read) */}
            <div className="absolute top-3 left-3 rtl:right-3 rtl:left-auto flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-[8px] bg-[#D97757] text-white font-semibold text-[11px] tracking-wide flex items-center gap-1.5">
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
              aria-label={favorites.includes(heroPost.id) ? t.bookmarked : t.bookmark}
              className={`absolute top-3 right-3 rtl:left-3 rtl:right-auto p-2 rounded-[8px] backdrop-blur-sm transition-colors active:scale-[0.94] ${
                favorites.includes(heroPost.id)
                  ? 'bg-[#D97757] text-white'
                  : 'bg-[#1C1B19]/60 text-[#F0EFEA] hover:bg-[#1C1B19]/80'
              }`}
            >
              <Heart className={`w-4 h-4 ${favorites.includes(heroPost.id) ? 'fill-white' : ''}`} />
            </button>

            {/* Bottom Hero Headline & Metadata in User Selected Language */}
            <div className="absolute bottom-0 inset-x-0 p-4 text-[#F0EFEA]">
              <span className="text-[11px] text-[#F2A68C] font-medium block mb-1">
                {getLocalizedCategory(heroPost.category, t)} · {getPostDate(heroPost, currentLang)}
              </span>
              <h2 className="font-serif text-base sm:text-xl font-bold leading-snug line-clamp-2 text-balance">
                {getPostTitle(heroPost, currentLang)}
              </h2>
            </div>
          </div>
        </article>
      )}

      {/* 2. Feed List with rows and Native Ads after every Nth item */}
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
                className="group cursor-pointer rounded-[12px] p-3.5 bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] dark:hover:border-[#D97757] transition-colors duration-200 active:scale-[0.99] flex items-center justify-between gap-3.5 relative"
              >
                {/* Left Column: Title, Excerpt, Metadata */}
                <div className="flex-1 min-w-0 pr-1 rtl:pr-0 rtl:pl-1 flex flex-col justify-between self-stretch">
                  <div>
                    <h3 className="font-serif font-bold text-sm sm:text-[15px] text-[#1A1918] dark:text-[#F0EFEA] line-clamp-2 leading-snug group-hover:text-[#D97757] transition-colors">
                      {localizedTitle}
                    </h3>
                    <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] line-clamp-2 mt-1.5 leading-relaxed">
                      {localizedExcerpt}
                    </p>
                  </div>

                  {/* Metadata Row: Comment count, Date, Category (clean unboxed text) */}
                  <div className="flex items-center gap-2 mt-2.5 text-[11px] text-[#5C5A55] dark:text-[#A8A49B] font-medium">
                    <span className="flex items-center gap-1 tabular-nums">
                      <MessageSquare className="w-3 h-3 text-[#D97757]" />
                      <span>{post.comments_count}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{localizedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D97757] truncate max-w-[130px] font-semibold">
                      {localizedCategory}
                    </span>
                  </div>
                </div>

                {/* Right Column: Square Rounded Thumbnail + 3-Dot Menu */}
                <div className="relative shrink-0 flex flex-col items-end">
                  <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-[10px] overflow-hidden bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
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
                    className="mt-1 p-1 rounded-[8px] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19] transition-colors"
                    title={t.options}
                    aria-label={t.options}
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
                      <div className="absolute right-0 bottom-8 rtl:left-0 rtl:right-auto w-40 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] shadow-sm p-1 z-30 text-xs animate-in fade-in zoom-in-95 duration-150">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(post.id);
                            setActiveMenuPostId(null);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19] text-[#1A1918] dark:text-[#F0EFEA] transition-colors active:scale-[0.98]"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-[#D97757] text-[#D97757]' : ''}`} />
                          <span>{isFavorited ? t.bookmarked : t.bookmark}</span>
                        </button>
                        <button
                          onClick={(e) => handleShare(e, post)}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19] text-[#1A1918] dark:text-[#F0EFEA] transition-colors active:scale-[0.98]"
                        >
                          <Share2 className="w-3.5 h-3.5 text-[#D97757]" />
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
      <LegalFooter onOpenLegal={onOpenLegal} onOpenAdmin={onOpenAdmin} t={t} />
    </div>
  );
};
