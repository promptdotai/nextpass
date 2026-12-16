import React, { useState } from 'react';
import {
  Play,
  BookOpen,
  Download,
  Eye,
  MessageSquare,
  Heart,
  Video,
} from 'lucide-react';
import {
  PostItem,
  TranslationDictionary,
  Language,
  getPostTitle,
  getPostDate,
  getLocalizedCategory,
} from '../types';
import { handleImageError } from '../utils/mediaFallback';
import { isYouTubeUrl } from '../utils/youtube';

interface VideoPdfTabProps {
  posts: PostItem[];
  onSelectPost: (post: PostItem) => void;
  onReadPdf: (post: PostItem) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  t: TranslationDictionary;
  currentLang: Language;
}

export const VideoPdfTab: React.FC<VideoPdfTabProps> = ({
  posts,
  onSelectPost,
  onReadPdf,
  favorites,
  onToggleFavorite,
  t,
  currentLang,
}) => {
  const [subTab, setSubTab] = useState<'video' | 'pdf'>('video');

  const videoPosts = posts.filter((p) => p.type === 'video');
  const pdfPosts = posts.filter((p) => p.type === 'pdf');

  return (
    <div className="space-y-4 px-3 pb-[calc(6rem+env(safe-area-inset-bottom,16px))] pt-2">
      {/* Segmented Filter Toggle with Futuristic Blue Styling */}
      <div className="flex items-center p-1 rounded-2xl bg-slate-200/60 dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80">
        <button
          onClick={() => setSubTab('video')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all duration-150 flex items-center justify-center gap-1.5 active:scale-[0.98] ${
            subTab === 'video'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>{t.filterVideos} ({videoPosts.length})</span>
        </button>

        <button
          onClick={() => setSubTab('pdf')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all duration-150 flex items-center justify-center gap-1.5 active:scale-[0.98] ${
            subTab === 'pdf'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{t.filterPdfs} ({pdfPosts.length})</span>
        </button>
      </div>

      {/* Videos Section */}
      {subTab === 'video' && (
        <div className="space-y-4">
          {videoPosts.map((post) => {
            const isFavorited = favorites.includes(post.id);
            const localizedTitle = getPostTitle(post, currentLang);
            const localizedDate = getPostDate(post, currentLang);
            const localizedCategory = getLocalizedCategory(post.category, t);

            return (
              <article
                key={post.id}
                onClick={() => onSelectPost(post)}
                className="cursor-pointer group rounded-2xl overflow-hidden bg-white dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md dark:shadow-none hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all duration-200 active:scale-[0.98]"
              >
                {/* 16:9 Video / YouTube thumbnail */}
                {(() => {
                  const isYouTube = isYouTubeUrl(post.video_url);
                  return (
                    <div className="relative aspect-video bg-black overflow-hidden flex items-center justify-center">
                      <img
                        src={post.image_url}
                        alt={localizedTitle}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={handleImageError}
                      />

                      {/* Scrim */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />

                      {/* YouTube Platform Badge */}
                      {isYouTube && (
                        <div className="absolute top-2.5 left-2.5 rtl:right-2.5 rtl:left-auto flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-bold shadow-md">
                          <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                          </svg>
                          <span>YouTube</span>
                        </div>
                      )}

                      {/* Centered Play Button Overlay in Royal Blue or YouTube Red */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className={`w-14 h-14 rounded-full ${isYouTube ? 'bg-red-600 group-hover:bg-red-500' : 'bg-blue-600 group-hover:bg-blue-500'} text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-all`}>
                          <Play className="w-6 h-6 ml-0.5 fill-white" />
                        </div>
                      </div>

                      {/* Bookmark Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(post.id);
                        }}
                        className={`absolute top-2.5 right-2.5 rtl:left-2.5 rtl:right-auto p-1.5 rounded-full backdrop-blur-md transition-colors active:scale-[0.92] ${
                          isFavorited
                            ? 'bg-rose-500 text-white shadow'
                            : 'bg-black/50 text-white/80 hover:text-white'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFavorited ? 'fill-white' : ''}`} />
                      </button>

                      {/* Duration Badge */}
                      {post.duration && (
                        <span className="absolute bottom-2.5 right-2.5 rtl:left-2.5 rtl:right-auto text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-black/80 text-white backdrop-blur-sm">
                          {post.duration}
                        </span>
                      )}
                    </div>
                  );
                })()}

                {/* Details */}
                <div className="p-3.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                      {localizedCategory}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {localizedTitle}
                  </h3>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>{localizedDate}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{(post.views_count || 1000).toLocaleString()} {t.views}</span>
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                      <span>{post.comments_count}</span>
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* PDF Books Section */}
      {subTab === 'pdf' && (
        <div className="grid grid-cols-2 gap-3">
          {pdfPosts.map((post) => {
            const isFavorited = favorites.includes(post.id);
            const localizedTitle = getPostTitle(post, currentLang);
            const authorName = post.author || t.author;

            return (
              <article
                key={post.id}
                onClick={() => onSelectPost(post)}
                className="cursor-pointer group rounded-2xl overflow-hidden bg-white dark:bg-[#151F32] border border-slate-200/60 dark:border-slate-800/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-md dark:shadow-none hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all duration-200 active:scale-[0.98] flex flex-col justify-between"
              >
                {/* 3:4 Book Cover */}
                <div className="relative aspect-[3/4] bg-slate-900 overflow-hidden">
                  <img
                    src={post.image_url}
                    alt={localizedTitle}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={handleImageError}
                  />

                  {/* Bookmark Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(post.id);
                    }}
                    className={`absolute top-2 right-2 rtl:left-2 rtl:right-auto p-1.5 rounded-full backdrop-blur-md transition-colors active:scale-[0.92] ${
                      isFavorited
                        ? 'bg-rose-500 text-white shadow'
                        : 'bg-black/50 text-white/80 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-white' : ''}`} />
                  </button>

                  <span className="absolute bottom-2 right-2 rtl:left-2 rtl:right-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/70 text-white backdrop-blur-sm">
                    {post.pdf_pages || 100} {t.pages}
                  </span>
                </div>

                {/* Book Details */}
                <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2 leading-snug">
                      {localizedTitle}
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {authorName}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onReadPdf(post);
                      }}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-sm transition-transform active:scale-[0.96]"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{t.readBook}</span>
                    </button>
                    {post.pdf_url && (
                      <a
                        href={post.pdf_url}
                        download
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition-transform active:scale-[0.96]"
                        title={t.downloadPdf}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
