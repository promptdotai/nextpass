import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Share2,
  Heart,
  ExternalLink,
  Download,
  BookOpen,
  Play,
  Pause,
  Volume2,
  VolumeX,
  MessageSquare,
  Send,
  ShieldCheck,
  Check,
  User,
  Clock,
  Sparkles,
  Home,
  ChevronRight,
} from 'lucide-react';
import {
  PostItem,
  CommentItem,
  TranslationDictionary,
  Language,
  UniversalAdSettings,
  getPostTitle,
  getPostContent,
  getPostDate,
  getLocalizedCategory,
  getCommentText,
  getCommentDate,
} from '../types';
import { handleImageError } from '../utils/mediaFallback';
import { isYouTubeUrl, getYouTubeEmbedUrl, getYouTubeWatchUrl } from '../utils/youtube';
import { formatArticleContent } from '../utils/markdownParser';
import { NativeAdCard } from './NativeAdCard';

interface PostDetailModalProps {
  post: PostItem | null;
  isOpen: boolean;
  onClose: () => void;
  isFavorited: boolean;
  onToggleFavorite: (id: string) => void;
  onDownloadRequest: (post: PostItem) => void;
  onReadPdf: (post: PostItem) => void;
  onAddComment: (postId: string, comment: CommentItem) => void;
  isDownloading?: boolean;
  downloadProgress?: number;
  t: TranslationDictionary;
  currentLang: Language;
  adSettings?: UniversalAdSettings;
  allPosts?: PostItem[];
  onSelectPost?: (post: PostItem) => void;
}

export const PostDetailModal: React.FC<PostDetailModalProps> = ({
  post,
  isOpen,
  onClose,
  isFavorited,
  onToggleFavorite,
  onDownloadRequest,
  onReadPdf,
  onAddComment,
  isDownloading = false,
  downloadProgress = 0,
  t,
  currentLang,
  adSettings,
  allPosts = [],
  onSelectPost,
}) => {
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);

  // Reading Mode State: Font Size
  const [fontSizeLevel, setFontSizeLevel] = useState<'normal' | 'medium' | 'large'>('normal');

  // Reading Progress Indicator (Fixed top bar tracking article scroll depth)
  const [readingProgress, setReadingProgress] = useState(0);
  const modalScrollRef = useRef<HTMLDivElement>(null);

  // Video state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    setReadingProgress(0);
    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
    }
  }, [post?.id, isOpen]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const total = el.scrollHeight - el.clientHeight;
    if (total > 0) {
      const current = (el.scrollTop / total) * 100;
      setReadingProgress(Math.min(Math.max(current, 0), 100));
    }
  };

  if (!isOpen || !post) return null;

  const localizedTitle = getPostTitle(post, currentLang);
  const localizedContent = getPostContent(post, currentLang);
  const localizedCategory = getLocalizedCategory(post.category, t);
  const localizedDate = getPostDate(post, currentLang);
  const homeLabel = {
    en: 'Home',
    am: 'ዋና ገጽ',
    om: 'Mana',
    ti: 'ቀንዲ ገጽ',
    ar: 'الرئيسية',
  }[currentLang] || 'Home';

  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleShare = async () => {
    const textToShare = `${localizedTitle} - Nextpass`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: localizedTitle,
          text: textToShare,
          url: window.location.href,
        });
        return;
      } catch {
        // quiet
      }
    }
    navigator.clipboard.writeText(`${textToShare}\n${window.location.href}`);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment: CommentItem = {
      id: `comment-${Date.now()}`,
      author: commentName.trim() || t.anonymousUser,
      text: commentText.trim(),
      date: t.justNow,
      text_en: commentText.trim(),
      text_am: commentText.trim(),
      text_om: commentText.trim(),
      text_ti: commentText.trim(),
      text_ar: commentText.trim(),
      date_en: 'Just now',
      date_am: 'አሁን',
      date_om: 'Amma',
      date_ti: 'ሕጂ',
      date_ar: 'الآن',
    };

    onAddComment(post.id, newComment);
    setCommentText('');
    setCommentName('');
  };

  // Reading Time Estimator for articles / blog posts (~180 words per minute)
  const textContent = (localizedContent || '').replace(/<[^>]*>/g, ' ');
  const wordCount = textContent.trim().split(/\s+/).filter(Boolean).length;
  const estimatedReadingTime = Math.max(1, Math.ceil(wordCount / 180));

  // Filter 3 related articles / posts in same category or fallback to others to guarantee 3 items
  const relatedPosts = (() => {
    const matching = (allPosts || []).filter(
      (p) => p.id !== post.id && (p.category === post.category || p.type === post.type)
    );
    if (matching.length >= 3) return matching.slice(0, 3);
    const others = (allPosts || []).filter(
      (p) => p.id !== post.id && !matching.some((m) => m.id === p.id)
    );
    return [...matching, ...others].slice(0, 3);
  })();

  // Font size classes based on Reading Mode selection
  const fontClasses = {
    normal: 'text-sm leading-relaxed',
    medium: 'text-base leading-relaxed',
    large: 'text-lg leading-loose',
  };

  return (
    <div
      ref={modalScrollRef}
      onScroll={handleScroll}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#1A1918]/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="min-h-screen flex items-end sm:items-center justify-center p-0 sm:p-4">
        {/* Modal Container */}
        <article className="w-full max-w-lg bg-[#F5F4EF] dark:bg-[#1C1B19] rounded-t-[12px] sm:rounded-[12px] overflow-hidden border-t sm:border border-[#E0DDD5] dark:border-[#363430] transition-colors animate-in slide-in-from-bottom-4 duration-200">
          {/* Sticky Top Bar with Reading Progress Indicator */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-[#EAE8E1]/95 dark:bg-[#262522]/95 backdrop-blur-md border-b border-[#E0DDD5] dark:border-[#363430] relative">
            {/* Reading Progress Indicator Bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-[#E0DDD5] dark:bg-[#363430] overflow-hidden">
              <div
                className="h-full bg-[#D97757] transition-all duration-75 ease-out"
                style={{ width: `${readingProgress}%` }}
              />
            </div>

            <button
              onClick={onClose}
              className="p-2 -ml-2 rounded-[8px] text-[#5C5A55] dark:text-[#A8A49B] hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] transition-colors active:scale-[0.92]"
              aria-label={t.close}
            >
              <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
            </button>

            <span className="font-bold text-xs uppercase tracking-wider text-[#D97757] truncate max-w-[180px]">
              {localizedCategory}
            </span>

            <div className="flex items-center gap-1">
              {/* Reading Mode Font Size Adjuster */}
              <div className="flex items-center bg-[#F5F4EF] dark:bg-[#1C1B19] rounded-[8px] p-0.5 border border-[#E0DDD5] dark:border-[#363430]">
                <button
                  onClick={() => setFontSizeLevel('normal')}
                  className={`px-1.5 py-0.5 rounded-[6px] text-[10px] font-bold transition-colors ${
                    fontSizeLevel === 'normal' ? 'bg-[#D97757] text-white' : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
                  }`}
                  title={t.readMode}
                >
                  {t.fontNormal}
                </button>
                <button
                  onClick={() => setFontSizeLevel('medium')}
                  className={`px-1.5 py-0.5 rounded-[6px] text-[10px] font-bold transition-colors ${
                    fontSizeLevel === 'medium' ? 'bg-[#D97757] text-white' : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
                  }`}
                  title={t.readMode}
                >
                  {t.fontMedium}
                </button>
                <button
                  onClick={() => setFontSizeLevel('large')}
                  className={`px-1.5 py-0.5 rounded-[6px] text-[10px] font-bold transition-colors ${
                    fontSizeLevel === 'large' ? 'bg-[#D97757] text-white' : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
                  }`}
                  title={t.readMode}
                >
                  {t.fontLarge}
                </button>
              </div>

              {/* Bookmark */}
              <button
                onClick={() => onToggleFavorite(post.id)}
                className={`p-2 rounded-[8px] transition-colors ${
                  isFavorited
                    ? 'text-rose-600 dark:text-rose-400 bg-rose-500/10'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A]'
                }`}
                title={isFavorited ? t.bookmarked : t.bookmark}
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-rose-600 dark:fill-rose-400' : ''}`} />
              </button>

              {/* Share */}
              <button
                onClick={handleShare}
                className="p-2 -mr-2 rounded-[8px] text-[#5C5A55] dark:text-[#A8A49B] hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A] transition-colors relative"
                title={t.share}
              >
                {copiedShare ? <Check className="w-5 h-5 text-[#D97757]" /> : <Share2 className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-4 sm:p-5 space-y-4 max-h-[82vh] overflow-y-auto no-scrollbar">
            {/* SEO Breadcrumbs (Home > Category > Post Title) */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium text-[#5C5A55] dark:text-[#A8A49B] overflow-x-auto whitespace-nowrap pb-1 no-scrollbar">
              <button
                onClick={onClose}
                className="hover:text-[#D97757] transition-colors flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Home className="w-3.5 h-3.5 text-[#5C5A55] dark:text-[#A8A49B]" />
                <span>{homeLabel}</span>
              </button>
              <ChevronRight className="w-3 h-3 text-[#5C5A55] dark:text-[#A8A49B] shrink-0 rtl:rotate-180" />
              <span className="font-semibold text-[#D97757] shrink-0 truncate max-w-[130px]">
                {localizedCategory}
              </span>
              <ChevronRight className="w-3 h-3 text-[#5C5A55] dark:text-[#A8A49B] shrink-0 rtl:rotate-180" />
              <span className="text-[#1A1918] dark:text-[#F0EFEA] font-medium truncate max-w-[170px]" aria-current="page">
                {localizedTitle}
              </span>
            </nav>

            {/* 1. Media Canvas (YouTube Player, HTML5 Video, or High-Res Image) */}
            {post.type === 'video' && post.video_url ? (
              isYouTubeUrl(post.video_url) ? (
                <div className="space-y-3">
                  <div className="relative rounded-[12px] overflow-hidden aspect-video bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
                    <iframe
                      src={getYouTubeEmbedUrl(post.video_url) || ''}
                      title={localizedTitle}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                  {/* YouTube Watch & Subscribe Official CTA */}
                  <a
                    href={getYouTubeWatchUrl(post.video_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-[8px] bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                    <span>{t.subscribeOnYouTube}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <div className="relative rounded-[12px] overflow-hidden aspect-video bg-[#1C1B19] flex items-center justify-center border border-[#E0DDD5] dark:border-[#363430]">
                  <video
                    ref={videoRef}
                    src={post.video_url}
                    poster={post.image_url}
                    className="w-full h-full object-contain"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    playsInline
                  />
                  {!isPlaying && (
                    <button
                      onClick={toggleVideoPlay}
                      className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[#D97757] hover:bg-[#C66647] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
                    >
                      <Play className="w-7 h-7 ml-1 fill-white" />
                    </button>
                  )}
                  {/* Minimalist player controls */}
                  <div className="absolute bottom-0 inset-x-0 p-2.5 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between text-white text-xs">
                    <button onClick={toggleVideoPlay} className="p-1">
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                    </button>
                    <button
                      onClick={() => {
                        if (videoRef.current) videoRef.current.muted = !isMuted;
                        setIsMuted(!isMuted);
                      }}
                      className="p-1"
                    >
                      {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )
            ) : (
              <div className="relative rounded-[12px] overflow-hidden aspect-[16/9] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430]">
                <img
                  src={post.image_url}
                  alt={localizedTitle}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                  onError={handleImageError}
                />
              </div>
            )}

            {/* 2. Article Title & Metadata in Selected Language */}
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className="text-xs font-bold text-[#D97757] uppercase tracking-wider px-2 py-0.5 rounded-[6px] bg-[#D97757]/10 border border-[#D97757]/25">
                  {localizedCategory}
                </span>

                {/* Editorial Author Badge */}
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#EAE8E1] dark:bg-[#262522] text-[#1A1918] dark:text-[#F0EFEA] font-semibold text-[11px] border border-[#E0DDD5] dark:border-[#363430]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D97757]" />
                  <span>{post.author || t.authorEditorial || 'Nextpass Editorial'}</span>
                </span>
              </div>

              <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#1A1918] dark:text-[#F0EFEA] leading-tight mt-1">
                {localizedTitle}
              </h1>

              <div className="flex items-center gap-2 mt-2 text-xs text-[#5C5A55] dark:text-[#A8A49B] flex-wrap">
                <span>{localizedDate}</span>
                <span>·</span>
                {/* Reading Time Estimator */}
                <span className="flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#D97757]" />
                  <span>{estimatedReadingTime} {t.minRead || 'min read'}</span>
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-[#D97757]" />
                  <span>{post.comments_count} {t.comments}</span>
                </span>
              </div>
            </div>

            {/* 3. Special Action Cards (Official Store Flow or PDF Read) */}
            {post.type === 'app' && (() => {
              const buttonLabel = t.downloadApp || 'Download';

              return (
                <div className="rounded-[12px] p-4 bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-4 my-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-[#D97757]">
                      <ShieldCheck className="w-4 h-4 text-[#D97757]" />
                      <span>{t.verifiedApk}</span>
                    </div>
                    <span className="font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                      {post.apk_version || 'v1.0.0'} · {post.apk_size || '38 MB'}
                    </span>
                  </div>

                  {/* Official Store Redirect CTA Button / Redirecting Progress */}
                  {isDownloading ? (
                    <div className="space-y-2 py-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#D97757]">
                          {t.redirectingToStore}
                        </span>
                        <span className="font-mono font-bold text-[#D97757]">
                          {downloadProgress}%
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-[#E0DDD5] dark:bg-[#363430] overflow-hidden">
                        <div
                          className="h-full bg-[#D97757] rounded-full transition-all duration-200"
                          style={{ width: `${downloadProgress}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      {/* Terracotta Download CTA */}
                      <button
                        onClick={() => onDownloadRequest(post)}
                        className="w-full py-3.5 px-4 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] active:scale-[0.98] text-white font-bold text-sm sm:text-base tracking-wide uppercase flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                      >
                        <Download className="w-5 h-5 stroke-[2.5]" />
                        <span>{buttonLabel}</span>
                      </button>

                      {/* Clean Trust Caption Directly Below */}
                      <p className="text-[11px] text-center text-[#5C5A55] dark:text-[#A8A49B] font-medium mt-2.5 flex items-center justify-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
                        <span>{t.officialVerifiedResource || 'Official & Verified Resource'}</span>
                      </p>
                    </div>
                  )}

                  {/* Guaranteed 24px+ separation before Download Countdown Ad Slot */}
                  {adSettings?.slots?.downloadCountdown && (
                    <div className="mt-6 pt-4 border-t border-[#E0DDD5] dark:border-[#363430]">
                      <NativeAdCard t={t} adSettings={adSettings} slotType="downloadCountdown" />
                    </div>
                  )}
                </div>
              );
            })()}

            {post.type === 'pdf' && (
              <div className="rounded-[12px] p-4 bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-serif font-bold text-xs text-[#1A1918] dark:text-[#F0EFEA]">
                    {post.pdf_pages || 100} {t.pages} · {t.fullPdfDoc}
                  </h4>
                  <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                    {t.readInApp}
                  </p>
                </div>
                <button
                  onClick={() => onReadPdf(post)}
                  className="px-4 py-2 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] active:scale-[0.96] text-white font-bold text-xs flex items-center gap-1.5 transition-all"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{t.readBook}</span>
                </button>
              </div>
            )}

            {/* Top Ad Slot with guaranteed 24px+ spacing */}
            <div className="my-6">
              <NativeAdCard t={t} adSettings={adSettings} slotType="postDetailTop" />
            </div>

            {/* 4. Rich Formatted Article Body with H1, H2, H3 hierarchy */}
            <div
              className={`prose prose-sm sm:prose-base dark:prose-invert max-w-none prose-headings:font-serif prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-[#1A1918] dark:prose-headings:text-[#F0EFEA] prose-a:text-[#D97757] prose-h1:text-xl prose-h2:text-lg prose-h2:mt-6 prose-h2:mb-3 prose-h3:text-base prose-h3:mt-4 prose-p:leading-relaxed prose-li:leading-relaxed text-[#1A1918] dark:text-[#F0EFEA] ${fontClasses[fontSizeLevel]} space-y-3 leading-relaxed`}
              dangerouslySetInnerHTML={{ __html: formatArticleContent(localizedContent) }}
            />

            {/* Related Articles & Resources Section (3-card SEO internal linking) */}
            {relatedPosts.length > 0 && onSelectPost && (
              <div className="pt-5 border-t border-[#E0DDD5] dark:border-[#363430] space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif font-bold text-sm text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#D97757]" />
                    <span>{t.relatedArticles || 'Related Articles & Insights'}</span>
                  </h4>
                  <span className="text-[10px] font-bold text-[#D97757] uppercase tracking-wider">
                    {localizedCategory}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {relatedPosts.map((rel) => {
                    const relTitle = getPostTitle(rel, currentLang);
                    const relCategory = getLocalizedCategory(rel.category, t);
                    return (
                      <div
                        key={rel.id}
                        onClick={() => {
                          onSelectPost(rel);
                          if (modalScrollRef.current) modalScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="cursor-pointer group p-2.5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] transition-all flex sm:flex-col gap-2.5 items-center sm:items-start"
                      >
                        <div className="w-16 h-16 sm:w-full sm:h-20 rounded-[8px] overflow-hidden bg-[#F5F4EF] dark:bg-[#1C1B19] shrink-0 border border-[#E0DDD5] dark:border-[#363430]">
                          <img
                            src={rel.image_url}
                            alt={relTitle}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={handleImageError}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-bold text-[#D97757] uppercase tracking-wider block truncate">
                            {relCategory}
                          </span>
                          <h5 className="font-serif font-bold text-xs text-[#1A1918] dark:text-[#F0EFEA] line-clamp-2 leading-snug group-hover:text-[#D97757] transition-colors mt-0.5">
                            {relTitle}
                          </h5>
                          <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mt-1 block">
                            {rel.date_en || rel.date || 'Recent'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom Ad Slot with guaranteed 24px+ spacing */}
            <div className="my-6">
              <NativeAdCard t={t} adSettings={adSettings} slotType="postDetailBottom" />
            </div>

            {/* 5. Functional Comments Section */}
            <div className="pt-4 border-t border-[#E0DDD5] dark:border-[#363430] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-sm sm:text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#D97757]" />
                  <span>{t.comments} ({post.comments?.length || 0})</span>
                </h3>
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handleCommentSubmit} className="space-y-2.5">
                <input
                  type="text"
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  placeholder={t.yourName}
                  className="w-full px-3 py-2 rounded-[8px] text-xs bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] focus:outline-none focus:border-[#D97757] text-[#1A1918] dark:text-[#F0EFEA] placeholder-[#5C5A55] dark:placeholder-[#A8A49B]"
                />
                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t.leaveComment}
                    className="flex-1 px-3 py-2 rounded-[8px] text-xs bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] focus:outline-none focus:border-[#D97757] text-[#1A1918] dark:text-[#F0EFEA] placeholder-[#5C5A55] dark:placeholder-[#A8A49B] resize-none"
                  />
                  <button
                    type="submit"
                    disabled={!commentText.trim()}
                    className="px-4 bg-[#D97757] hover:bg-[#C66647] disabled:opacity-40 text-white rounded-[8px] text-xs font-bold flex items-center justify-center transition-all active:scale-[0.96]"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-2.5 pt-2">
                {(!post.comments || post.comments.length === 0) ? (
                  <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] text-center py-4">
                    {t.noCommentsYet}
                  </p>
                ) : (
                  post.comments.map((comment) => {
                    const commentBody = getCommentText(comment, currentLang);
                    const commentTime = getCommentDate(comment, currentLang);

                    return (
                      <div
                        key={comment.id}
                        className="p-3 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-[#D97757]" />
                            <span>{comment.author}</span>
                          </span>
                          <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">{commentTime}</span>
                        </div>
                        <p className="text-xs text-[#1A1918] dark:text-[#F0EFEA] leading-relaxed pl-5">
                          {commentBody}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
