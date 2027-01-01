import React, { useState, useMemo, useRef } from 'react';
import {
  X,
  Lock,
  Plus,
  Trash2,
  Edit2,
  Database,
  Check,
  Copy,
  Layers,
  DollarSign,
  Globe,
  Radio,
  Sliders,
  ShieldCheck,
  Smartphone,
  Code,
  Sparkles,
  MessageSquare,
  FileText,
  Video,
  BookOpen,
  TrendingUp,
  Search,
  ExternalLink,
  AlertTriangle,
  RefreshCw,
  Zap,
  Upload,
  Image as ImageIcon,
  Download,
  CheckCircle2,
  BarChart3,
  Link2,
} from 'lucide-react';
import {
  PostItem,
  PostType,
  SupabaseConfig,
  TranslationDictionary,
  Language,
  UniversalAdSettings,
  AdNetworkMode,
  DEFAULT_AD_SETTINGS,
  normalizeAdSettings,
  getPostTitle,
} from '../types';
import { CATEGORIES_LIST } from '../data/initialData';
import { SUPABASE_SQL_SETUP } from '../services/supabase';
import { optimizeDiscoverImage } from '../utils/imageOptimizer';
import { extractYouTubeId, getYouTubeEmbedUrl, getYouTubeThumbnail } from '../utils/youtube';
import { generateSitemapXml, downloadSitemapFile, getSitemapUrlCount } from '../utils/sitemapGenerator';
import { AnalyticsDashboard } from './admin/AnalyticsDashboard';
import { ReferralLinksBoard } from './admin/ReferralLinksBoard';
import { AiSeoAdvisorStudio } from './admin/AiSeoAdvisorStudio';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  posts: PostItem[];
  onSavePost: (post: Partial<PostItem>) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
  supabaseConfig: SupabaseConfig;
  onUpdateSupabaseConfig: (url: string, key: string) => void;
  adSettings: UniversalAdSettings;
  onUpdateAdSettings: (settings: UniversalAdSettings) => Promise<void>;
  onDeleteComment?: (postId: string, commentId: string) => Promise<void>;
  onViewPost?: (postId: string) => void;
  t: TranslationDictionary;
}

type AdminTab = 'overview' | 'analytics' | 'referrals' | 'ai_seo' | 'ads' | 'content' | 'comments' | 'database' | 'seo';

const ADMIN_PIN_STORAGE_KEY = 'nextpass_admin_pin_v1';
const DEFAULT_STRONG_ADMIN_PIN = '849273';

const getEnvAdminPin = (): string => {
  try {
    const val = (import.meta.env?.VITE_ADMIN_PIN as string | undefined) || '';
    return val.trim();
  } catch {
    return '';
  }
};

const getEffectiveAdminPin = (): string => {
  try {
    if (typeof window !== 'undefined') {
      const customPin = localStorage.getItem(ADMIN_PIN_STORAGE_KEY)?.trim();
      if (customPin && customPin.length >= 4) {
        return customPin;
      }
    }
  } catch {
    // quiet fallback
  }
  const envPin = getEnvAdminPin();
  return envPin || DEFAULT_STRONG_ADMIN_PIN;
};

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  posts,
  onSavePost,
  onDeletePost,
  supabaseConfig,
  onUpdateSupabaseConfig,
  adSettings,
  onUpdateAdSettings,
  onDeleteComment,
  onViewPost,
  t,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Guard safe arrays and configs
  const safePosts = useMemo(() => (Array.isArray(posts) ? posts : []), [posts]);
  const safeSbConfig = useMemo(
    () => supabaseConfig || { url: '', anonKey: '', isConnected: false },
    [supabaseConfig]
  );

  // Ad Settings Local Working Copy (Deep Normalized)
  const [currentAdSettings, setCurrentAdSettings] = useState<UniversalAdSettings>(() =>
    normalizeAdSettings(adSettings)
  );
  const [adSaveStatus, setAdSaveStatus] = useState<string>('');
  const [isSavingAds, setIsSavingAds] = useState(false);

  // Sync if prop updates
  React.useEffect(() => {
    if (adSettings) {
      setCurrentAdSettings(normalizeAdSettings(adSettings));
    }
  }, [adSettings]);

  // Content Studio State
  const [contentSearch, setContentSearch] = useState('');
  const [contentCategoryFilter, setContentCategoryFilter] = useState('all');
  const [editingPost, setEditingPost] = useState<Partial<PostItem> | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSavingPost, setIsSavingPost] = useState(false);

  // Form inputs
  const [formType, setFormType] = useState<PostType>('app');
  const [formCategory, setFormCategory] = useState<string>('ai_tools');
  const [formImageUrl, setFormImageUrl] = useState<string>('');
  const [formIsFeatured, setFormIsFeatured] = useState<boolean>(false);
  const [formIsTrending, setFormIsTrending] = useState<boolean>(false);

  // App specific
  const [formApkUrl, setFormApkUrl] = useState<string>('');
  const [formApkSize, setFormApkSize] = useState<string>('38 MB');
  const [formApkVersion, setFormApkVersion] = useState<string>('v1.0.0');
  const [formRating, setFormRating] = useState<number>(4.9);
  const [formDeveloper, setFormDeveloper] = useState<string>('Nextpass Verified');

  // Video specific
  const [formVideoUrl, setFormVideoUrl] = useState<string>('');
  const [formDuration, setFormDuration] = useState<string>('03:30');

  // PDF specific
  const [formPdfUrl, setFormPdfUrl] = useState<string>('');
  const [formAuthor, setFormAuthor] = useState<string>('');
  const [formPages, setFormPages] = useState<number>(100);

  // Client-Side Auto Image Compressor & Google Discover Optimizer State
  const [isCompressingImage, setIsCompressingImage] = useState(false);
  const [imageOptStats, setImageOptStats] = useState<{
    originalKb: number;
    compressedKb: number;
    reductionPercent: number;
    width: number;
    height: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsCompressingImage(true);
    try {
      const result = await optimizeDiscoverImage(file);
      setFormImageUrl(result.dataUrl);
      setImageOptStats({
        originalKb: result.originalSizeKb,
        compressedKb: result.compressedSizeKb,
        reductionPercent: result.reductionPercent,
        width: result.width,
        height: result.height,
      });
    } catch (err) {
      console.error('Image compression error:', err);
    } finally {
      setIsCompressingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleVideoUrlChange = (val: string) => {
    setFormVideoUrl(val);
    const ytId = extractYouTubeId(val);
    if (ytId && (!formImageUrl || formImageUrl.includes('unsplash'))) {
      const ytThumb = getYouTubeThumbnail(ytId, 'maxres') || getYouTubeThumbnail(ytId, 'hq');
      if (ytThumb) {
        setFormImageUrl(ytThumb);
      }
    }
  };

  // 5-Language Form Content State
  const [activeLangTab, setActiveLangTab] = useState<Language>('en');
  const [titles, setTitles] = useState<Record<Language, string>>({
    am: '',
    en: '',
    om: '',
    ti: '',
    ar: '',
  });
  const [excerpts, setExcerpts] = useState<Record<Language, string>>({
    am: '',
    en: '',
    om: '',
    ti: '',
    ar: '',
  });
  const [contents, setContents] = useState<Record<Language, string>>({
    am: '',
    en: '',
    om: '',
    ti: '',
    ar: '',
  });

  // Comments Moderation State
  const [commentSearch, setCommentSearch] = useState('');
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

  // Supabase Database Setup State
  const [sbUrl, setSbUrl] = useState(() => safeSbConfig.url || '');
  const [sbKey, setSbKey] = useState(() => safeSbConfig.anonKey || '');
  const [copiedSql, setCopiedSql] = useState(false);
  const [sbSuccess, setSbSuccess] = useState('');

  // Admin PIN Security Settings State
  const [newAdminPin, setNewAdminPin] = useState('');
  const [confirmAdminPin, setConfirmAdminPin] = useState('');
  const [pinSaveStatus, setPinSaveStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  React.useEffect(() => {
    if (supabaseConfig) {
      setSbUrl(supabaseConfig.url || '');
      setSbKey(supabaseConfig.anonKey || '');
    }
  }, [supabaseConfig]);

  // Secure Login handler (reads custom PIN -> VITE_ADMIN_PIN -> strong 6-digit default)
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredPin = pinInput.trim();
    const expectedPin = getEffectiveAdminPin();
    if (enteredPin && enteredPin === expectedPin) {
      setIsAuthenticated(true);
      setAuthError('');
      setPinInput('');
    } else {
      setAuthError('Incorrect Admin Security PIN. Please verify your credentials.');
    }
  };

  const handleUpdateAdminPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNew = newAdminPin.trim();
    const cleanConfirm = confirmAdminPin.trim();
    if (cleanNew.length < 6) {
      setPinSaveStatus({ type: 'error', msg: 'PIN must be at least 6 characters/digits for strong security.' });
      return;
    }
    if (cleanNew !== cleanConfirm) {
      setPinSaveStatus({ type: 'error', msg: 'Confirmation PIN does not match.' });
      return;
    }
    try {
      localStorage.setItem(ADMIN_PIN_STORAGE_KEY, cleanNew);
      setNewAdminPin('');
      setConfirmAdminPin('');
      setPinSaveStatus({ type: 'success', msg: 'Admin Security PIN updated successfully!' });
      setTimeout(() => setPinSaveStatus(null), 3500);
    } catch {
      setPinSaveStatus({ type: 'error', msg: 'Failed to save PIN to local storage.' });
    }
  };

  const handleResetAdminPin = () => {
    try {
      localStorage.removeItem(ADMIN_PIN_STORAGE_KEY);
      setNewAdminPin('');
      setConfirmAdminPin('');
      setPinSaveStatus({
        type: 'success',
        msg: getEnvAdminPin()
          ? 'Custom PIN cleared. Using VITE_ADMIN_PIN from environment.'
          : 'Custom PIN cleared. Reverted to system default 6-digit PIN.',
      });
      setTimeout(() => setPinSaveStatus(null), 3500);
    } catch {
      setPinSaveStatus({ type: 'error', msg: 'Failed to reset PIN.' });
    }
  };

  // Content form openers
  const openNewForm = () => {
    setEditingPost(null);
    setFormType('app');
    setFormCategory('ai_tools');
    setFormImageUrl('https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80');
    setFormIsFeatured(false);
    setFormIsTrending(true);
    setFormApkUrl('');
    setFormApkSize('38 MB');
    setFormApkVersion('v1.0.0');
    setFormRating(4.9);
    setFormDeveloper('Nextpass Verified');
    setFormVideoUrl('');
    setFormDuration('03:30');
    setFormPdfUrl('');
    setFormAuthor('');
    setFormPages(100);
    setTitles({ am: '', en: '', om: '', ti: '', ar: '' });
    setExcerpts({ am: '', en: '', om: '', ti: '', ar: '' });
    setContents({ am: '', en: '', om: '', ti: '', ar: '' });
    setImageOptStats(null);
    setActiveLangTab('en');
    setIsFormOpen(true);
  };

  const openCreateFormWithData = (data: {
    title: string;
    category: string;
    excerpt: string;
    content: string;
  }) => {
    setEditingPost(null);
    setFormType('article');
    setFormCategory(data.category || 'tech_business_blog');
    setFormImageUrl('');
    setFormIsFeatured(false);
    setFormIsTrending(true);
    setTitles({
      en: data.title,
      am: data.title,
      om: data.title,
      ti: data.title,
      ar: data.title,
    });
    setExcerpts({
      en: data.excerpt,
      am: data.excerpt,
      om: data.excerpt,
      ti: data.excerpt,
      ar: data.excerpt,
    });
    setContents({
      en: data.content,
      am: data.content,
      om: data.content,
      ti: data.content,
      ar: data.content,
    });
    setImageOptStats(null);
    setActiveLangTab('en');
    setActiveTab('content');
    setIsFormOpen(true);
  };

  const openEditForm = (p: PostItem) => {
    setImageOptStats(null);
    setEditingPost(p);
    setFormType(p.type || 'app');
    setFormCategory(p.category || 'ai_tools');
    setFormImageUrl(p.image_url || '');
    setFormIsFeatured(Boolean(p.is_featured));
    setFormIsTrending(Boolean(p.is_trending));
    setFormApkUrl(p.apk_url || '');
    setFormApkSize(p.apk_size || '38 MB');
    setFormApkVersion(p.apk_version || 'v1.0.0');
    setFormRating(p.rating || 4.9);
    setFormDeveloper(p.developer || 'Nextpass Verified');
    setFormVideoUrl(p.video_url || '');
    setFormDuration(p.duration || '03:30');
    setFormPdfUrl(p.pdf_url || '');
    setFormAuthor(p.author || '');
    setFormPages(p.pdf_pages || 100);

    setTitles({
      en: p.title_en || p.title || '',
      am: p.title_am || '',
      om: p.title_om || '',
      ti: p.title_ti || '',
      ar: p.title_ar || '',
    });
    setExcerpts({
      en: p.excerpt_en || p.excerpt || '',
      am: p.excerpt_am || '',
      om: p.excerpt_om || '',
      ti: p.excerpt_ti || '',
      ar: p.excerpt_ar || '',
    });
    setContents({
      en: p.content_en || p.content || '',
      am: p.content_am || '',
      om: p.content_om || '',
      ti: p.content_ti || '',
      ar: p.content_ar || '',
    });

    setActiveLangTab('en');
    setIsFormOpen(true);
  };

  const handleSavePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPost(true);
    try {
      const primaryTitle = titles.en || titles.am || titles.om || titles.ti || titles.ar || 'Nextpass Post';
      const primaryExcerpt =
        excerpts.en || excerpts.am || excerpts.om || excerpts.ti || excerpts.ar || primaryTitle;
      const primaryContent =
        contents.en || contents.am || contents.om || contents.ti || contents.ar || `<p>${primaryExcerpt}</p>`;

      const postData: Partial<PostItem> = {
        id: editingPost?.id,
        title: primaryTitle,
        excerpt: primaryExcerpt,
        content: primaryContent,
        category: formCategory,
        type: formType,
        image_url: formImageUrl || 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
        is_featured: formIsFeatured,
        is_trending: formIsTrending,

        title_en: titles.en,
        title_am: titles.am,
        title_om: titles.om,
        title_ti: titles.ti,
        title_ar: titles.ar,

        excerpt_en: excerpts.en,
        excerpt_am: excerpts.am,
        excerpt_om: excerpts.om,
        excerpt_ti: excerpts.ti,
        excerpt_ar: excerpts.ar,

        content_en: contents.en,
        content_am: contents.am,
        content_om: contents.om,
        content_ti: contents.ti,
        content_ar: contents.ar,

        apk_url: formType === 'app' ? formApkUrl : undefined,
        apk_size: formType === 'app' ? formApkSize : undefined,
        apk_version: formType === 'app' ? formApkVersion : undefined,
        rating: formType === 'app' ? formRating : undefined,
        developer: formType === 'app' ? formDeveloper : undefined,

        video_url: formType === 'video' ? formVideoUrl : undefined,
        duration: formType === 'video' ? formDuration : undefined,

        pdf_url: formType === 'pdf' ? formPdfUrl : undefined,
        author: formType === 'pdf' ? formAuthor : undefined,
        pdf_pages: formType === 'pdf' ? formPages : undefined,
      };

      await onSavePost(postData);
      setIsFormOpen(false);
      setEditingPost(null);
    } catch (err) {
      console.error('Failed to save post:', err);
    } finally {
      setIsSavingPost(false);
    }
  };

  // Ad Settings Save Handler
  const handleSaveAds = async () => {
    setIsSavingAds(true);
    setAdSaveStatus('');
    try {
      await onUpdateAdSettings(currentAdSettings);
      setAdSaveStatus('Ad Settings Published & Live!');
      setTimeout(() => setAdSaveStatus(''), 3000);
    } catch (err) {
      console.error('Failed to save ad settings:', err);
      setAdSaveStatus('Error saving ad settings.');
    } finally {
      setIsSavingAds(false);
    }
  };

  // Google Search Console & Dynamic Sitemap State
  const [gscVerificationCode, setGscVerificationCode] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('nextpass_gsc_verification');
        if (saved) return saved;
        const meta = document.querySelector('meta[name="google-site-verification"]') as HTMLMetaElement | null;
        if (meta?.content) return meta.content;
      }
    } catch {
      // quiet
    }
    return 'AWPAiYZL2VzN9XITnkuXAQE6OVpZODcbnULNlUV1IBw';
  });
  const [gscSaveStatus, setGscSaveStatus] = useState<string>('');
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  const handleSaveGsc = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cleanToken = gscVerificationCode.trim();
      localStorage.setItem('nextpass_gsc_verification', cleanToken);
      let meta = document.querySelector('meta[name="google-site-verification"]') as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'google-site-verification';
        document.head.appendChild(meta);
      }
      meta.content = cleanToken;
      setGscSaveStatus('Google Verification code saved & meta tag updated!');
      setTimeout(() => setGscSaveStatus(''), 3000);
    } catch (err) {
      console.error('Failed to save GSC token:', err);
      setGscSaveStatus('Error saving verification token.');
    }
  };

  const handleCopySitemapXml = () => {
    const xml = generateSitemapXml(safePosts);
    navigator.clipboard.writeText(xml);
    setCopiedSitemap(true);
    setTimeout(() => setCopiedSitemap(false), 2500);
  };

  const handleDownloadSitemapClick = () => {
    const xml = generateSitemapXml(safePosts);
    downloadSitemapFile(xml);
  };

  // Comments aggregation across all posts
  const allComments = useMemo(() => {
    const list: Array<{
      postId: string;
      postTitle: string;
      commentId: string;
      author: string;
      text: string;
      date: string;
    }> = [];

    safePosts.forEach((p) => {
      if (p && p.comments && Array.isArray(p.comments) && p.comments.length > 0) {
        p.comments.forEach((c) => {
          if (c) {
            list.push({
              postId: p.id,
              postTitle: getPostTitle(p, 'en') || p.title || 'Post',
              commentId: c.id,
              author: c.author || 'User',
              text: c.text_en || c.text || c.text_am || '',
              date: c.date_en || c.date || 'Recent',
            });
          }
        });
      }
    });

    if (!commentSearch.trim()) return list;
    const q = commentSearch.toLowerCase().trim();
    return list.filter(
      (c) =>
        c.author.toLowerCase().includes(q) ||
        c.text.toLowerCase().includes(q) ||
        c.postTitle.toLowerCase().includes(q)
    );
  }, [safePosts, commentSearch]);

  const handleDeleteCommentClick = async (postId: string, commentId: string) => {
    if (!onDeleteComment) return;
    setDeletingCommentId(commentId);
    try {
      await onDeleteComment(postId, commentId);
    } finally {
      setDeletingCommentId(null);
    }
  };

  // Copy Supabase SQL helper
  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleSaveSbConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSupabaseConfig(sbUrl, sbKey);
    setSbSuccess('Supabase config saved successfully!');
    setTimeout(() => setSbSuccess(''), 3000);
  };

  // Filtered published content for Content Studio
  const filteredPosts = useMemo(() => {
    return safePosts.filter((p) => {
      if (!p) return false;
      const matchCat =
        contentCategoryFilter === 'all' ||
        p.category === contentCategoryFilter ||
        (p.category && p.category.toLowerCase().includes(contentCategoryFilter.toLowerCase()));

      if (!matchCat) return false;

      if (!contentSearch.trim()) return true;
      const q = contentSearch.toLowerCase();
      const title = (p.title_en || p.title || '').toLowerCase();
      return title.includes(q) || (p.category && p.category.toLowerCase().includes(q)) || (p.type && p.type.toLowerCase().includes(q));
    });
  }, [safePosts, contentSearch, contentCategoryFilter]);

  // Analytics Metrics Calculation (guarded against undefined/null)
  const totalPostsCount = safePosts.length;
  const appCount = safePosts.filter((p) => p && p.type === 'app').length;
  const articleCount = safePosts.filter((p) => p && p.type === 'article').length;
  const videoCount = safePosts.filter((p) => p && p.type === 'video').length;
  const pdfCount = safePosts.filter((p) => p && p.type === 'pdf').length;
  const totalCommentsCount = safePosts.reduce((sum, p) => sum + (p && p.comments ? p.comments.length : 0), 0);
  const activeSlotsCount = Object.values(currentAdSettings?.slots || {}).filter(Boolean).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-[#1A1918]/75 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[94vh] flex flex-col rounded-[12px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] overflow-hidden my-auto">
        {/* Top Header Bar */}
        <div className="px-4 py-3 bg-[#EAE8E1] dark:bg-[#262522] border-b border-[#E0DDD5] dark:border-[#363430] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#D97757] flex items-center justify-center text-white">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold tracking-wide uppercase text-[#1A1918] dark:text-[#F0EFEA] font-serif">
                  Nextpass Admin Studio
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-[8px] text-[10px] font-bold ${
                    safeSbConfig.isConnected
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {safeSbConfig.isConnected ? 'Live DB' : 'Offline Mode'}
                </span>
              </div>
              <p className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">
                Universal Ad Management & 5-Language CMS Control Hub
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19] border border-transparent hover:border-[#E0DDD5] dark:hover:border-[#363430] transition-colors"
            title="Close Admin Panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Password Lock Screen (if unauthenticated) */}
        {!isAuthenticated ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center flex-1">
            <div className="w-16 h-16 rounded-[12px] bg-[#D97757] text-white flex items-center justify-center mb-4">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold font-serif text-[#1A1918] dark:text-[#F0EFEA] mb-2">
              Nextpass Security Verification
            </h3>
            <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] max-w-sm mb-6 leading-relaxed">
              Enter the authorized Admin Master PIN to manage monetization networks, publish content in 5 languages, and moderate comments.
            </p>

            <form onSubmit={handleLogin} className="w-full max-w-xs space-y-3">
              <div className="relative">
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter 6-digit Admin PIN"
                  autoFocus
                  className="w-full px-4 py-3 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] placeholder-[#5C5A55]/70 dark:placeholder-[#A8A49B]/70 text-center font-mono text-base tracking-widest focus:border-[#D97757] focus:ring-1 focus:ring-[#D97757] focus:outline-none"
                />
              </div>

              {authError && (
                <div className="p-2.5 rounded-[8px] bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-400 text-xs text-center animate-in fade-in">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] active:scale-[0.98] text-white font-bold text-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Unlock Admin Dashboard</span>
                <Sparkles className="w-4 h-4" />
              </button>

              <div className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] pt-2">
                Protected by <code className="text-[#D97757] font-mono">VITE_ADMIN_PIN</code> &amp; Admin Security Settings
              </div>
            </form>
          </div>
        ) : (
          /* Main Authenticated Dashboard */
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Tab Navigation Bar - Scrollable for mobile screens like Galaxy S22 */}
            <div className="px-3 sm:px-4 py-2 bg-[#EAE8E1] dark:bg-[#262522] border-b border-[#E0DDD5] dark:border-[#363430] flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
              <button
                onClick={() => {
                  setActiveTab('overview');
                  setIsFormOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.96] ${
                  activeTab === 'overview'
                    ? 'bg-[#D97757] text-white'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Overview</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('analytics');
                  setIsFormOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.96] ${
                  activeTab === 'analytics'
                    ? 'bg-[#D97757] text-white shadow-xs'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 text-current" />
                <span>Analytics</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
              </button>

              <button
                onClick={() => {
                  setActiveTab('referrals');
                  setIsFormOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.96] ${
                  activeTab === 'referrals'
                    ? 'bg-[#D97757] text-white shadow-xs'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Referrals</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('ai_seo');
                  setIsFormOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.96] ${
                  activeTab === 'ai_seo'
                    ? 'bg-[#D97757] text-white shadow-xs'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-current" />
                <span>AI SEO Studio</span>
                <span
                  className={`px-1.5 py-0.2 rounded-[6px] text-[10px] font-bold ${
                    activeTab === 'ai_seo'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#D97757]/15 text-[#D97757]'
                  }`}
                >
                  AI
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('ads');
                  setIsFormOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.96] ${
                  activeTab === 'ads'
                    ? 'bg-[#D97757] text-white'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                }`}
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Ad Manager</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
              </button>

              <button
                onClick={() => setActiveTab('content')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.96] ${
                  activeTab === 'content'
                    ? 'bg-[#D97757] text-white'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Content Studio</span>
                <span
                  className={`px-1.5 py-0.2 rounded-[8px] text-[10px] ${
                    activeTab === 'content'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#5C5A55] dark:text-[#A8A49B] border border-[#E0DDD5] dark:border-[#363430]'
                  }`}
                >
                  {posts.length}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('comments');
                  setIsFormOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.96] ${
                  activeTab === 'comments'
                    ? 'bg-[#D97757] text-white'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Comments</span>
                <span
                  className={`px-1.5 py-0.2 rounded-[8px] text-[10px] ${
                    activeTab === 'comments'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#5C5A55] dark:text-[#A8A49B] border border-[#E0DDD5] dark:border-[#363430]'
                  }`}
                >
                  {allComments.length}
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('database');
                  setIsFormOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.96] ${
                  activeTab === 'database'
                    ? 'bg-[#D97757] text-white'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>Database / SQL</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('seo');
                  setIsFormOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all active:scale-[0.96] ${
                  activeTab === 'seo'
                    ? 'bg-[#D97757] text-white'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#F5F4EF] dark:hover:bg-[#1C1B19]'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>SEO & Search Console</span>
              </button>
            </div>

            {/* Scrollable Main Content Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              {/* ======================================================== */}
              {/* TAB 1: OVERVIEW & ANALYTICS                             */}
              {/* ======================================================== */}
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  {/* Top KPI Cards Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    {/* Card 1: Total Content */}
                    <div className="p-4 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[#5C5A55] dark:text-[#A8A49B] mb-2">
                        <span className="text-xs font-medium">Total Items</span>
                        <Layers className="w-4 h-4 text-[#D97757]" />
                      </div>
                      <div className="text-2xl font-black font-serif text-[#1A1918] dark:text-[#F0EFEA]">{totalPostsCount}</div>
                      <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mt-1 flex gap-1.5">
                        <span>{appCount} Apps</span> · <span>{articleCount} Arts</span> · <span>{videoCount} Vids</span>
                      </div>
                    </div>

                    {/* Card 2: PDFs & Books */}
                    <div className="p-4 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[#5C5A55] dark:text-[#A8A49B] mb-2">
                        <span className="text-xs font-medium">PDFs & E-Books</span>
                        <BookOpen className="w-4 h-4 text-[#D97757]" />
                      </div>
                      <div className="text-2xl font-black font-serif text-[#1A1918] dark:text-[#F0EFEA]">{pdfCount}</div>
                      <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mt-1">In-app read ready</div>
                    </div>

                    {/* Card 3: Ad Engine Status */}
                    <div className="p-4 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[#5C5A55] dark:text-[#A8A49B] mb-2">
                        <span className="text-xs font-medium">Ad Monetization</span>
                        <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl font-black font-serif text-[#1A1918] dark:text-[#F0EFEA]">
                          {currentAdSettings.enabled ? 'ACTIVE' : 'OFF'}
                        </span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            currentAdSettings.enabled ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                          }`}
                        />
                      </div>
                      <div className="text-[10px] mt-1 uppercase font-semibold text-[#D97757]">
                        {currentAdSettings.networkMode.replace('_', ' ')} · {activeSlotsCount}/7 Slots
                      </div>
                    </div>

                    {/* Card 4: Comments */}
                    <div className="p-4 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[#5C5A55] dark:text-[#A8A49B] mb-2">
                        <span className="text-xs font-medium">User Comments</span>
                        <MessageSquare className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      </div>
                      <div className="text-2xl font-black font-serif text-[#1A1918] dark:text-[#F0EFEA]">{totalCommentsCount}</div>
                      <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mt-1">Feedback moderated</div>
                    </div>
                  </div>

                  {/* Quick Action Shortcuts */}
                  <div className="p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C5A55] dark:text-[#A8A49B]">
                      Quick Studio Actions
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <button
                        onClick={() => {
                          setActiveTab('content');
                          openNewForm();
                        }}
                        className="p-3 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <Plus className="w-4 h-4" />
                        <span>+ New Content</span>
                      </button>

                      <button
                        onClick={() => setActiveTab('ads')}
                        className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] hover:border-[#D97757] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Manage Ads</span>
                      </button>

                      <button
                        onClick={() => setActiveTab('comments')}
                        className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] hover:border-[#D97757] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <MessageSquare className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>Moderate Comments</span>
                      </button>

                      <button
                        onClick={handleCopySql}
                        className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] hover:border-[#D97757] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        {copiedSql ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold">SQL Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 text-[#D97757]" />
                            <span>Copy DB SQL</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Recent Published Content Preview */}
                  <div className="p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C5A55] dark:text-[#A8A49B]">
                        Recent Published Feed Items
                      </h3>
                      <button
                        onClick={() => setActiveTab('content')}
                        className="text-xs text-[#D97757] hover:text-[#C66647] hover:underline font-medium"
                      >
                        View all {posts.length} items →
                      </button>
                    </div>

                    <div className="space-y-2">
                      {posts.slice(0, 5).map((p) => (
                        <div
                          key={p.id}
                          className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-[8px] overflow-hidden bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] shrink-0">
                              <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-xs text-[#1A1918] dark:text-[#F0EFEA] truncate">
                                {p.title_en || p.title}
                              </div>
                              <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] flex items-center gap-2 mt-0.5">
                                <span className="uppercase text-[#D97757] font-bold">{p.type}</span>
                                <span>·</span>
                                <span>{p.category}</span>
                                <span>·</span>
                                <span>{p.comments_count || 0} comments</span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setActiveTab('content');
                              openEditForm(p);
                            }}
                            className="p-1.5 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] hover:border-[#D97757] border border-[#E0DDD5] dark:border-[#363430] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] text-xs shrink-0 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* TAB: YOUTUBE STUDIO REAL-TIME ANALYTICS DASHBOARD        */}
              {/* ======================================================== */}
              {activeTab === 'analytics' && (
                <AnalyticsDashboard
                  t={t}
                  onViewPost={(postId) => {
                    if (onViewPost) {
                      onViewPost(postId);
                      onClose();
                    }
                  }}
                  onNavigateToReferrals={() => setActiveTab('referrals')}
                />
              )}

              {/* ======================================================== */}
              {/* TAB: PARTNER & MULTI-ADMIN REFERRAL LINK MANAGER        */}
              {/* ======================================================== */}
              {activeTab === 'referrals' && (
                <ReferralLinksBoard posts={safePosts} t={t} />
              )}

              {/* ======================================================== */}
              {/* TAB: AI VIRAL SEO & CONTENT ADVISOR STUDIO               */}
              {/* ======================================================== */}
              {activeTab === 'ai_seo' && (
                <AiSeoAdvisorStudio t={t} onSendToEditor={openCreateFormWithData} />
              )}

              {/* ======================================================== */}
              {/* TAB 2: UNIVERSAL AD MANAGER (All Networks + Direct Ads) */}
              {/* ======================================================== */}
              {activeTab === 'ads' && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  {/* Master Switch & Save Banner */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#D97757]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-[8px] bg-[#D97757] text-white flex items-center justify-center shrink-0">
                        <DollarSign className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold font-serif text-sm sm:text-base text-[#1A1918] dark:text-[#F0EFEA]">
                            Universal Ad Engine & Monetization
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-[8px] text-[10px] font-bold ${
                              currentAdSettings.enabled
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                                : 'bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#5C5A55] dark:text-[#A8A49B] border border-[#E0DDD5] dark:border-[#363430]'
                            }`}
                          >
                            {currentAdSettings.enabled ? 'GLOBAL ON' : 'DISABLED'}
                          </span>
                        </div>
                        <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                          Control AdMob, AdSense, Adsterra, Monetag, and Direct Sponsors without touching code.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() =>
                          setCurrentAdSettings((prev) => ({ ...prev, enabled: !prev.enabled }))
                        }
                        className={`px-4 py-2 rounded-[8px] text-xs font-bold transition-all ${
                          currentAdSettings.enabled
                            ? 'bg-rose-600 hover:bg-rose-700 text-white'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {currentAdSettings.enabled ? 'Turn All Ads OFF' : 'Turn All Ads ON'}
                      </button>

                      <button
                        onClick={handleSaveAds}
                        disabled={isSavingAds}
                        className="px-4 py-2 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-bold flex items-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        {isSavingAds ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        <span>Save & Publish</span>
                      </button>
                    </div>
                  </div>

                  {adSaveStatus && (
                    <div className="p-3 rounded-[8px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                      <Check className="w-4 h-4" />
                      <span>{adSaveStatus}</span>
                    </div>
                  )}

                  {/* 1. Ad Network Mode Priority Selector */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#5C5A55] dark:text-[#A8A49B]">
                        1. Active Ad Network Priority
                      </h4>
                      <span className="text-[11px] text-[#D97757] font-medium">Select primary network</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {[
                        {
                          id: 'google_admob' as AdNetworkMode,
                          name: 'Google AdMob',
                          desc: 'Android APK / Native SDK Ads',
                          icon: Smartphone,
                        },
                        {
                          id: 'google_adsense' as AdNetworkMode,
                          name: 'Google AdSense',
                          desc: 'Auto Ads & Responsive Banners',
                          icon: Globe,
                        },
                        {
                          id: 'third_party_web' as AdNetworkMode,
                          name: 'Third-Party Web',
                          desc: 'Adsterra / Monetag / Unity / HTML',
                          icon: Code,
                        },
                        {
                          id: 'custom_direct' as AdNetworkMode,
                          name: 'Custom Direct Sponsor',
                          desc: 'Local Sponsor / Channel Promotion',
                          icon: Zap,
                        },
                      ].map((item) => {
                        const isSelected = currentAdSettings.networkMode === item.id;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              setCurrentAdSettings((prev) => ({ ...prev, networkMode: item.id }))
                            }
                            className={`p-3 rounded-[8px] border text-left transition-all active:scale-[0.98] ${
                              isSelected
                                ? 'bg-[#D97757]/12 border-[#D97757] text-[#1A1918] dark:text-[#F0EFEA] ring-1 ring-[#D97757]'
                                : 'bg-[#F5F4EF] dark:bg-[#1C1B19] border-[#E0DDD5] dark:border-[#363430] text-[#5C5A55] dark:text-[#A8A49B] hover:border-[#D97757]/50'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <Icon className={`w-4 h-4 ${isSelected ? 'text-[#D97757]' : 'text-[#5C5A55] dark:text-[#A8A49B]'}`} />
                              <div
                                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                  isSelected ? 'border-[#D97757] bg-[#D97757]' : 'border-[#E0DDD5] dark:border-[#363430]'
                                }`}
                              >
                                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </div>
                            </div>
                            <div className="text-xs font-bold text-[#1A1918] dark:text-[#F0EFEA]">{item.name}</div>
                            <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">{item.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Mobile App Ads Configuration (AdMob / AppLovin / Unity) */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-[#D97757]" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1918] dark:text-[#F0EFEA]">
                          Mobile App Ad Units (Google AdMob / AppLovin)
                        </h4>
                      </div>
                      <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] font-mono">ca-app-pub-xxx</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          AdMob App ID
                        </label>
                        <input
                          type="text"
                          value={currentAdSettings.mobileAds.appId}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              mobileAds: { ...prev.mobileAds, appId: e.target.value },
                            }))
                          }
                          placeholder="ca-app-pub-3940256099942544~3347511713"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Banner Ad Unit ID
                        </label>
                        <input
                          type="text"
                          value={currentAdSettings.mobileAds.bannerAdUnitId}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              mobileAds: { ...prev.mobileAds, bannerAdUnitId: e.target.value },
                            }))
                          }
                          placeholder="ca-app-pub-3940256099942544/6300978111"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Interstitial Ad Unit ID
                        </label>
                        <input
                          type="text"
                          value={currentAdSettings.mobileAds.interstitialAdUnitId}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              mobileAds: { ...prev.mobileAds, interstitialAdUnitId: e.target.value },
                            }))
                          }
                          placeholder="ca-app-pub-3940256099942544/1033173712"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Native Ad Unit ID
                        </label>
                        <input
                          type="text"
                          value={currentAdSettings.mobileAds.nativeAdUnitId}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              mobileAds: { ...prev.mobileAds, nativeAdUnitId: e.target.value },
                            }))
                          }
                          placeholder="ca-app-pub-3940256099942544/2247696110"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3. Web & Script Ad Networks (AdSense / Adsterra / Monetag / Custom HTML) */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Code className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1918] dark:text-[#F0EFEA]">
                          Web & Script Ad Slots (AdSense / Adsterra / Monetag / HTML)
                        </h4>
                      </div>
                      <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">Paste raw &lt;script&gt; or HTML</span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          In-Feed Native Ad Script (Appears every N items)
                        </label>
                        <textarea
                          rows={2}
                          value={currentAdSettings.webScripts.inFeedNativeScript}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              webScripts: { ...prev.webScripts, inFeedNativeScript: e.target.value },
                            }))
                          }
                          placeholder='<script async src="https://pagead2.googlesyndication.com/..."></script>'
                          className="w-full p-2.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-[11px] focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                            Top Sticky / Header Banner Tag
                          </label>
                          <textarea
                            rows={2}
                            value={currentAdSettings.webScripts.topStickyBannerScript}
                            onChange={(e) =>
                              setCurrentAdSettings((prev) => ({
                                ...prev,
                                webScripts: { ...prev.webScripts, topStickyBannerScript: e.target.value },
                              }))
                            }
                            placeholder="<!-- Paste top banner code here -->"
                            className="w-full p-2.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-[11px] focus:border-[#D97757] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                            Post Detail Top Ad Slot
                          </label>
                          <textarea
                            rows={2}
                            value={currentAdSettings.webScripts.postDetailTopScript}
                            onChange={(e) =>
                              setCurrentAdSettings((prev) => ({
                                ...prev,
                                webScripts: { ...prev.webScripts, postDetailTopScript: e.target.value },
                              }))
                            }
                            placeholder="<!-- Paste post header ad tag -->"
                            className="w-full p-2.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-[11px] focus:border-[#D97757] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                            Post Detail Bottom Ad Slot (After Article)
                          </label>
                          <textarea
                            rows={2}
                            value={currentAdSettings.webScripts.postDetailBottomScript}
                            onChange={(e) =>
                              setCurrentAdSettings((prev) => ({
                                ...prev,
                                webScripts: { ...prev.webScripts, postDetailBottomScript: e.target.value },
                              }))
                            }
                            placeholder="<!-- Paste bottom ad tag -->"
                            className="w-full p-2.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-[11px] focus:border-[#D97757] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                            Download / PDF Countdown Ad Slot
                          </label>
                          <textarea
                            rows={2}
                            value={currentAdSettings.webScripts.downloadCountdownScript}
                            onChange={(e) =>
                              setCurrentAdSettings((prev) => ({
                                ...prev,
                                webScripts: { ...prev.webScripts, downloadCountdownScript: e.target.value },
                              }))
                            }
                            placeholder="<!-- Paste countdown interstitial tag -->"
                            className="w-full p-2.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-[11px] focus:border-[#D97757] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4. Custom Direct Sponsor Ad Builder */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-[#D97757]" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1918] dark:text-[#F0EFEA]">
                          Custom Direct Sponsor Ad Builder
                        </h4>
                      </div>
                      <span className="text-[10px] text-[#D97757] font-semibold">Self-Hosted Promotion</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Banner Image URL
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={currentAdSettings.customSponsor.bannerImageUrl}
                            onChange={(e) =>
                              setCurrentAdSettings((prev) => ({
                                ...prev,
                                customSponsor: { ...prev.customSponsor, bannerImageUrl: e.target.value },
                              }))
                            }
                            placeholder="https://..."
                            className="flex-1 px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                          />
                          {currentAdSettings.customSponsor.bannerImageUrl && (
                            <div className="w-10 h-10 rounded-[8px] overflow-hidden bg-[#F5F4EF] dark:bg-[#1C1B19] shrink-0 border border-[#E0DDD5] dark:border-[#363430]">
                              <img
                                src={currentAdSettings.customSponsor.bannerImageUrl}
                                alt="preview"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Sponsor Title
                        </label>
                        <input
                          type="text"
                          value={currentAdSettings.customSponsor.title}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              customSponsor: { ...prev.customSponsor, title: e.target.value },
                            }))
                          }
                          placeholder="e.g. Nextpass AI Cloud"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Badge Label
                        </label>
                        <input
                          type="text"
                          value={currentAdSettings.customSponsor.badgeText}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              customSponsor: { ...prev.customSponsor, badgeText: e.target.value },
                            }))
                          }
                          placeholder="e.g. Sponsored or Featured Partner"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Description / Tagline
                        </label>
                        <input
                          type="text"
                          value={currentAdSettings.customSponsor.description}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              customSponsor: { ...prev.customSponsor, description: e.target.value },
                            }))
                          }
                          placeholder="e.g. Discover leading business tools and AI playbooks."
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          CTA Button Text
                        </label>
                        <input
                          type="text"
                          value={currentAdSettings.customSponsor.ctaText}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              customSponsor: { ...prev.customSponsor, ctaText: e.target.value },
                            }))
                          }
                          placeholder="e.g. Explore More"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Target Destination URL
                        </label>
                        <input
                          type="text"
                          value={currentAdSettings.customSponsor.targetUrl}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              customSponsor: { ...prev.customSponsor, targetUrl: e.target.value },
                            }))
                          }
                          placeholder="https://t.me/... or https://..."
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 5. Smart Ad Frequency & Policy Guard */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-[#D97757]" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1918] dark:text-[#F0EFEA]">
                          Smart Ad Frequency & Policy Guard
                        </h4>
                      </div>
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                        Google Policy Protected
                      </span>
                    </div>

                    {/* Individual Slot Toggles */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {[
                        { key: 'inFeedNative', label: 'In-Feed Native Ads' },
                        { key: 'topStickyBanner', label: 'Top Sticky Banner' },
                        { key: 'postDetailTop', label: 'Post Detail Top Ad' },
                        { key: 'postDetailBottom', label: 'Post Detail Bottom' },
                        { key: 'downloadCountdown', label: 'Countdown Slot' },
                        { key: 'interstitialOnDownload', label: 'Ad on APK Download' },
                        { key: 'interstitialOnPdf', label: 'Ad on PDF Reading' },
                      ].map((slot) => {
                        const isSlotOn = currentAdSettings.slots[slot.key as keyof typeof currentAdSettings.slots];
                        return (
                          <button
                            key={slot.key}
                            type="button"
                            onClick={() =>
                              setCurrentAdSettings((prev) => ({
                                ...prev,
                                slots: {
                                  ...prev.slots,
                                  [slot.key]: !isSlotOn,
                                },
                              }))
                            }
                            className={`p-2.5 rounded-[8px] border text-left flex items-center justify-between gap-2 transition-all ${
                              isSlotOn
                                ? 'bg-[#D97757]/12 border-[#D97757]/60 text-[#1A1918] dark:text-[#F0EFEA]'
                                : 'bg-[#F5F4EF] dark:bg-[#1C1B19] border-[#E0DDD5] dark:border-[#363430] text-[#5C5A55] dark:text-[#A8A49B]'
                            }`}
                          >
                            <span className="text-xs font-medium truncate">{slot.label}</span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] ${
                                isSlotOn
                                  ? 'bg-[#D97757] text-white'
                                  : 'bg-[#EAE8E1] dark:bg-[#262522] text-[#5C5A55] dark:text-[#A8A49B]'
                              }`}
                            >
                              {isSlotOn ? 'ON' : 'OFF'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Numeric frequency controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E0DDD5] dark:border-[#363430]">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          In-Feed Frequency (Every N Posts)
                        </label>
                        <select
                          value={currentAdSettings.guard.inFeedFrequency}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              guard: { ...prev.guard, inFeedFrequency: Number(e.target.value) },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                        >
                          <option value={2}>Every 2 posts (High density)</option>
                          <option value={3}>Every 3 posts (Medium density)</option>
                          <option value={4}>Every 4 posts (Recommended)</option>
                          <option value={6}>Every 6 posts (Clean reader)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Interstitial Cooldown (Seconds)
                        </label>
                        <select
                          value={currentAdSettings.guard.interstitialCooldownSeconds}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              guard: { ...prev.guard, interstitialCooldownSeconds: Number(e.target.value) },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                        >
                          <option value={30}>30 Seconds</option>
                          <option value={60}>60 Seconds (Recommended)</option>
                          <option value={120}>120 Seconds (Gentle)</option>
                          <option value={300}>300 Seconds (Minimal)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          Action Trigger Cooldown
                        </label>
                        <select
                          value={currentAdSettings.guard.interstitialClickCooldown}
                          onChange={(e) =>
                            setCurrentAdSettings((prev) => ({
                              ...prev,
                              guard: { ...prev.guard, interstitialClickCooldown: Number(e.target.value) },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                        >
                          <option value={1}>Every 1 click (Aggressive)</option>
                          <option value={2}>Every 2 clicks (Balanced)</option>
                          <option value={3}>Every 3 clicks (Policy Safe)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Final Save Action Bar */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setCurrentAdSettings(DEFAULT_AD_SETTINGS)}
                      className="text-xs text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] transition-colors"
                    >
                      Reset to Default Settings
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveAds}
                      disabled={isSavingAds}
                      className="px-6 py-2.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white font-bold text-xs flex items-center gap-2 active:scale-[0.98] transition-colors"
                    >
                      {isSavingAds ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Save & Publish Ad Settings</span>
                    </button>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* TAB 3: CONTENT MANAGER (5-Language Studio)               */}
              {/* ======================================================== */}
              {activeTab === 'content' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  {/* Top Bar with Search & Add Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1">
                      <div className="relative flex-1 max-w-sm">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5C5A55] dark:text-[#A8A49B]" />
                        <input
                          type="text"
                          value={contentSearch}
                          onChange={(e) => setContentSearch(e.target.value)}
                          placeholder="Search items..."
                          className="w-full pl-9 pr-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-xs text-[#1A1918] dark:text-[#F0EFEA] placeholder-[#5C5A55] dark:placeholder-[#A8A49B] focus:outline-none focus:border-[#D97757]"
                        />
                      </div>

                      <select
                        value={contentCategoryFilter}
                        onChange={(e) => setContentCategoryFilter(e.target.value)}
                        className="px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-xs text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
                      >
                        <option value="all">All Categories</option>
                        {CATEGORIES_LIST.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nameKey}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      onClick={openNewForm}
                      className="px-4 py-2 bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-bold rounded-[8px] flex items-center gap-1.5 shrink-0 self-start sm:self-auto transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>+ Create Content</span>
                    </button>
                  </div>

                  {/* Add / Edit Form Modal or Inline Form */}
                  {isFormOpen && (
                    <div className="p-4 sm:p-6 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#D97757]/50 space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E0DDD5] dark:border-[#363430]">
                        <div className="flex items-center gap-2">
                          <Edit2 className="w-4 h-4 text-[#D97757]" />
                          <h3 className="font-bold font-serif text-sm text-[#1A1918] dark:text-[#F0EFEA]">
                            {editingPost ? 'Edit Content Item' : 'Create New Content Item'}
                          </h3>
                        </div>
                        <button
                          onClick={() => setIsFormOpen(false)}
                          className="p-1 rounded-[8px] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <form onSubmit={handleSavePostSubmit} className="space-y-4 text-xs">
                        {/* Type & Category Row */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div>
                            <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">Content Type</label>
                            <select
                              value={formType}
                              onChange={(e) => setFormType(e.target.value as PostType)}
                              className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:border-[#D97757] focus:outline-none"
                            >
                              <option value="app">App (APK)</option>
                              <option value="article">Article</option>
                              <option value="video">Video</option>
                              <option value="pdf">E-Book (PDF)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">Category</label>
                            <select
                              value={formCategory}
                              onChange={(e) => setFormCategory(e.target.value)}
                              className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:border-[#D97757] focus:outline-none"
                            >
                              {CATEGORIES_LIST.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.amName} ({c.id})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">Featured Hero</label>
                            <select
                              value={formIsFeatured ? 'yes' : 'no'}
                              onChange={(e) => setFormIsFeatured(e.target.value === 'yes')}
                              className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:border-[#D97757] focus:outline-none"
                            >
                              <option value="no">Normal</option>
                              <option value="yes">Hero Featured (Top Card)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">Trending Tag</label>
                            <select
                              value={formIsTrending ? 'yes' : 'no'}
                              onChange={(e) => setFormIsTrending(e.target.value === 'yes')}
                              className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:border-[#D97757] focus:outline-none"
                            >
                              <option value="yes">Trending</option>
                              <option value="no">Standard</option>
                            </select>
                          </div>
                        </div>

                        {/* Client-Side Auto Image Compressor & Google Discover Optimizer */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="block text-[#1A1918] dark:text-[#F0EFEA] font-semibold text-xs">
                              Thumbnail Image & Google Discover Optimizer (1200x675 WebP)
                            </label>
                            <span className="text-[10px] text-[#D97757] font-medium">
                              Optimal 16:9 · &lt; 150KB WebP
                            </span>
                          </div>

                          <div className="flex gap-2 items-center">
                            <input
                              type="text"
                              value={formImageUrl}
                              onChange={(e) => setFormImageUrl(e.target.value)}
                              placeholder="https://... or upload below"
                              className="flex-1 px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs font-mono focus:border-[#D97757] focus:outline-none"
                            />
                            {formImageUrl && (
                              <div className="w-12 h-10 rounded-[8px] overflow-hidden bg-[#F5F4EF] dark:bg-[#1C1B19] shrink-0 border border-[#E0DDD5] dark:border-[#363430]">
                                <img src={formImageUrl} alt="Thumbnail preview" className="w-full h-full object-cover" />
                              </div>
                            )}
                          </div>

                          {/* Client-Side HTML5 Canvas File Uploader */}
                          <div>
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/png, image/jpeg, image/jpg, image/webp"
                              onChange={handleImageFileSelect}
                              className="hidden"
                              id="admin-image-upload"
                            />
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={isCompressingImage}
                              className="w-full py-2.5 px-3 rounded-[8px] bg-[#D97757]/12 hover:bg-[#D97757]/20 border border-[#D97757]/40 text-[#D97757] text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50"
                            >
                              {isCompressingImage ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin text-[#D97757]" />
                                  <span>Optimizing for Google Discover (1200x675 WebP)...</span>
                                </>
                              ) : (
                                <>
                                  <Upload className="w-4 h-4 text-[#D97757]" />
                                  <span>Upload & Auto-Optimize for Google Discover (1200x675 WebP &lt; 150KB)</span>
                                </>
                              )}
                            </button>
                          </div>

                          {/* Real-Time Optimization Stats Banner */}
                          {imageOptStats && (
                            <div className="p-2.5 rounded-[8px] bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in duration-200">
                              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                              <div className="flex-1 font-mono text-[11px]">
                                <span className="font-bold text-[#1A1918] dark:text-[#F0EFEA]">Discover Optimized:</span> {imageOptStats.width}x{imageOptStats.height} WebP · {imageOptStats.originalKb} KB → {imageOptStats.compressedKb} KB (-{imageOptStats.reductionPercent}%)
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Type specific fields */}
                        {formType === 'app' && (
                          <div className="p-3.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#D97757]">
                              <ShieldCheck className="w-4 h-4" />
                              <span>Official App Store Distribution (Google Play Policy Compliant)</span>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[#1A1918] dark:text-[#F0EFEA] font-semibold text-xs">
                                Official Google Play Store URL or Developer Site URL
                              </label>
                              <input
                                type="text"
                                value={formApkUrl}
                                onChange={(e) => setFormApkUrl(e.target.value)}
                                placeholder="https://play.google.com/store/apps/details?id=..."
                                className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs font-mono focus:border-[#D97757] focus:outline-none"
                              />
                              <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                                Direct APK file hosting is prohibited for Google AdSense and AdMob safety. Links redirect safely to Google Play.
                              </p>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                              <div>
                                <label className="block text-[#5C5A55] dark:text-[#A8A49B] text-xs font-semibold mb-1">File Size</label>
                                <input
                                  type="text"
                                  value={formApkSize}
                                  onChange={(e) => setFormApkSize(e.target.value)}
                                  placeholder="38 MB"
                                  className="w-full px-3 py-1.5 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[#5C5A55] dark:text-[#A8A49B] text-xs font-semibold mb-1">Version</label>
                                <input
                                  type="text"
                                  value={formApkVersion}
                                  onChange={(e) => setFormApkVersion(e.target.value)}
                                  placeholder="v1.0.0"
                                  className="w-full px-3 py-1.5 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                                />
                              </div>
                              <div className="col-span-2 sm:col-span-1">
                                <label className="block text-[#5C5A55] dark:text-[#A8A49B] text-xs font-semibold mb-1">Rating</label>
                                <input
                                  type="number"
                                  step="0.1"
                                  min="1"
                                  max="5"
                                  value={formRating}
                                  onChange={(e) => setFormRating(parseFloat(e.target.value) || 4.9)}
                                  className="w-full px-3 py-1.5 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {formType === 'video' && (
                          <div className="p-3.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#D97757]">
                              <Video className="w-4 h-4" />
                              <span>YouTube & Video Streaming Integration</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="sm:col-span-2 space-y-1">
                                <label className="block text-[#1A1918] dark:text-[#F0EFEA] text-xs font-semibold">
                                  Video URL (YouTube Watch / Share / Shorts / MP4)
                                </label>
                                <input
                                  type="text"
                                  value={formVideoUrl}
                                  onChange={(e) => handleVideoUrlChange(e.target.value)}
                                  placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
                                  className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs font-mono focus:border-[#D97757] focus:outline-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="block text-[#5C5A55] dark:text-[#A8A49B] text-xs font-semibold">Duration</label>
                                <input
                                  type="text"
                                  value={formDuration}
                                  onChange={(e) => setFormDuration(e.target.value)}
                                  placeholder="14:20"
                                  className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] text-xs focus:border-[#D97757] focus:outline-none"
                                />
                              </div>
                            </div>

                            {/* Live YouTube Player Preview if YouTube URL is detected */}
                            {Boolean(extractYouTubeId(formVideoUrl)) && (
                              <div className="space-y-2 pt-1">
                                <div className="flex items-center gap-2 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                  <span>YouTube ID Detected: <code className="bg-[#EAE8E1] dark:bg-[#262522] px-1 py-0.5 rounded text-[#1A1918] dark:text-[#F0EFEA] font-mono">{extractYouTubeId(formVideoUrl)}</code> · Privacy Player Ready</span>
                                </div>
                                <div className="rounded-[12px] overflow-hidden aspect-video bg-black border border-[#E0DDD5] dark:border-[#363430]">
                                  <iframe
                                    src={getYouTubeEmbedUrl(formVideoUrl) || ''}
                                    title="YouTube preview"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    className="w-full h-full border-0"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {formType === 'pdf' && (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
                            <div>
                              <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">PDF File URL</label>
                              <input
                                type="text"
                                value={formPdfUrl}
                                onChange={(e) => setFormPdfUrl(e.target.value)}
                                placeholder="https://.../book.pdf"
                                className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:border-[#D97757] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">Author Name</label>
                              <input
                                type="text"
                                value={formAuthor}
                                onChange={(e) => setFormAuthor(e.target.value)}
                                placeholder="Author Name"
                                className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:border-[#D97757] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">Pages Count</label>
                              <input
                                type="number"
                                value={formPages}
                                onChange={(e) => setFormPages(Number(e.target.value))}
                                placeholder="100"
                                className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:border-[#D97757] focus:outline-none"
                              />
                            </div>
                          </div>
                        )}

                        {/* 5-Language Studio Sub-Tabs */}
                        <div className="p-3 sm:p-4 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-1.5">
                              <Globe className="w-3.5 h-3.5 text-[#D97757]" />
                              <span>5-Language Translation Studio</span>
                            </span>
                            <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">English + Local Ethiopian & Arabic</span>
                          </div>

                          {/* Language Sub-Tabs */}
                          <div className="flex flex-wrap gap-1 border-b border-[#E0DDD5] dark:border-[#363430] pb-2">
                            {[
                              { id: 'en' as Language, label: 'English (Default)' },
                              { id: 'am' as Language, label: 'Amharic (አማርኛ)' },
                              { id: 'om' as Language, label: 'Afaan Oromo' },
                              { id: 'ti' as Language, label: 'Tigrinya (ትግርኛ)' },
                              { id: 'ar' as Language, label: 'Arabic (العربية)' },
                            ].map((lang) => (
                              <button
                                key={lang.id}
                                type="button"
                                onClick={() => setActiveLangTab(lang.id)}
                                className={`px-2.5 py-1 rounded-[8px] text-xs font-semibold transition-all ${
                                  activeLangTab === lang.id
                                    ? 'bg-[#D97757] text-white'
                                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
                                }`}
                              >
                                {lang.label}
                              </button>
                            ))}
                          </div>

                          <div className="space-y-3 pt-1">
                            <div>
                              <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">
                                Title ({activeLangTab.toUpperCase()})
                              </label>
                              <input
                                type="text"
                                value={titles[activeLangTab]}
                                onChange={(e) =>
                                  setTitles((prev) => ({ ...prev, [activeLangTab]: e.target.value }))
                                }
                                placeholder={`Title in ${activeLangTab}...`}
                                className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:border-[#D97757] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">
                                Excerpt / Summary ({activeLangTab.toUpperCase()})
                              </label>
                              <input
                                type="text"
                                value={excerpts[activeLangTab]}
                                onChange={(e) =>
                                  setExcerpts((prev) => ({ ...prev, [activeLangTab]: e.target.value }))
                                }
                                placeholder={`Short summary in ${activeLangTab}...`}
                                className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:border-[#D97757] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">
                                Article Content / Guide ({activeLangTab.toUpperCase()})
                              </label>
                              <textarea
                                rows={4}
                                value={contents[activeLangTab]}
                                onChange={(e) =>
                                  setContents((prev) => ({ ...prev, [activeLangTab]: e.target.value }))
                                }
                                placeholder={`Detailed content in ${activeLangTab} (HTML/Markdown supported)...`}
                                className="w-full p-3 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsFormOpen(false)}
                            className="px-4 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] font-semibold transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={isSavingPost}
                            className="px-6 py-2 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white font-bold flex items-center gap-1.5 transition-colors"
                          >
                            {isSavingPost ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            <span>Save Item</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Filtered Published List Table */}
                  <div className="rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#5C5A55] dark:text-[#A8A49B] uppercase text-[10px] border-b border-[#E0DDD5] dark:border-[#363430]">
                          <tr>
                            <th className="px-4 py-3">Item</th>
                            <th className="px-3 py-3">Category</th>
                            <th className="px-3 py-3">Type</th>
                            <th className="px-3 py-3">Comments</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E0DDD5] dark:divide-[#363430]">
                          {filteredPosts.map((post) => (
                            <tr key={post.id} className="hover:bg-[#F5F4EF]/60 dark:hover:bg-[#1C1B19]/60 transition-colors">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2.5 max-w-xs sm:max-w-md">
                                  <div className="w-9 h-9 rounded-[8px] overflow-hidden bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] shrink-0">
                                    <img src={post.image_url} alt="" className="w-full h-full object-cover" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="font-semibold text-[#1A1918] dark:text-[#F0EFEA] truncate">
                                      {post.title_en || post.title}
                                    </div>
                                    <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] truncate">
                                      {post.excerpt_en || post.excerpt}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <span className="px-2 py-0.5 rounded-[6px] bg-[#D97757]/12 text-[#D97757] font-medium text-[10px] border border-[#D97757]/25">
                                  {post.category}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span className="uppercase text-[10px] font-bold text-[#1A1918] dark:text-[#F0EFEA]">
                                  {post.type}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-[#5C5A55] dark:text-[#A8A49B] font-mono text-[11px]">
                                {post.comments_count || 0}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => openEditForm(post)}
                                    className="p-1.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] transition-colors"
                                    title="Edit Item"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => onDeletePost(post.id)}
                                    className="p-1.5 rounded-[8px] bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-700 dark:text-rose-400 transition-colors"
                                    title="Delete Item"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* TAB 4: COMMENTS MODERATION TAB                           */}
              {/* ======================================================== */}
              {activeTab === 'comments' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold font-serif text-sm text-[#1A1918] dark:text-[#F0EFEA]">User Comments Moderation</h3>
                      <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B]">
                        View and eliminate spam or abusive comments across all posts.
                      </p>
                    </div>

                    <div className="relative max-w-xs">
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5C5A55] dark:text-[#A8A49B]" />
                      <input
                        type="text"
                        value={commentSearch}
                        onChange={(e) => setCommentSearch(e.target.value)}
                        placeholder="Filter comments..."
                        className="w-full pl-9 pr-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-xs text-[#1A1918] dark:text-[#F0EFEA] placeholder-[#5C5A55] dark:placeholder-[#A8A49B] focus:outline-none focus:border-[#D97757]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {allComments.length === 0 ? (
                      <div className="p-8 text-center rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430]">
                        <MessageSquare className="w-8 h-8 text-[#5C5A55] dark:text-[#A8A49B] mx-auto mb-2" />
                        <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B]">No user comments found.</p>
                      </div>
                    ) : (
                      allComments.map((comment) => (
                        <div
                          key={comment.commentId}
                          className="p-3.5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex items-start justify-between gap-3 hover:border-[#D97757]/50 transition-colors"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-[#D97757]/20 text-[#D97757] flex items-center justify-center font-bold text-xs shrink-0">
                              {comment.author.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-[#1A1918] dark:text-[#F0EFEA]">{comment.author}</span>
                                <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">·</span>
                                <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">{comment.date}</span>
                              </div>
                              <p className="text-xs text-[#1A1918]/85 dark:text-[#F0EFEA]/85 mt-1 leading-relaxed">
                                {comment.text}
                              </p>
                              <div className="text-[10px] text-[#D97757] mt-1 truncate">
                                On: <span className="font-semibold">{comment.postTitle}</span>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => handleDeleteCommentClick(comment.postId, comment.commentId)}
                            disabled={deletingCommentId === comment.commentId}
                            className="p-2 rounded-[8px] bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-700 dark:text-rose-400 transition-all active:scale-[0.96] shrink-0"
                            title="Delete this comment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* TAB 5: DATABASE & SQL SETUP                             */}
              {/* ======================================================== */}
              {activeTab === 'database' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-[#D97757]" />
                        <h3 className="font-bold font-serif text-sm text-[#1A1918] dark:text-[#F0EFEA]">Supabase Live Connection</h3>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-[8px] text-[10px] font-bold ${
                          safeSbConfig.isConnected
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {safeSbConfig.isConnected ? 'Connected & Live' : 'Offline Storage Mode'}
                      </span>
                    </div>

                    <form onSubmit={handleSaveSbConfig} className="space-y-3 text-xs">
                      <div>
                        <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">
                          Supabase Project URL
                        </label>
                        <input
                          type="text"
                          value={sbUrl}
                          onChange={(e) => setSbUrl(e.target.value)}
                          placeholder="https://xxxxxxxxxxxx.supabase.co"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">
                          Supabase Anon Public API Key
                        </label>
                        <input
                          type="password"
                          value={sbKey}
                          onChange={(e) => setSbKey(e.target.value)}
                          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      {sbSuccess && (
                        <div className="p-2.5 rounded-[8px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                          {sbSuccess}
                        </div>
                      )}

                      <button
                        type="submit"
                        className="px-5 py-2 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white font-bold text-xs transition-colors"
                      >
                        Save Connection
                      </button>
                    </form>
                  </div>

                  {/* Supabase SQL Schema Box */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1918] dark:text-[#F0EFEA]">
                          Supabase SQL Setup Script
                        </h4>
                        <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                          Includes Posts, Inquiries, Storage Buckets, and Universal Ad Settings tables.
                        </p>
                      </div>

                      <button
                        onClick={handleCopySql}
                        className="px-3.5 py-1.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-bold flex items-center gap-1.5 active:scale-[0.98] transition-colors"
                      >
                        {copiedSql ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy SQL</span>
                          </>
                        )}
                      </button>
                    </div>

                    <pre className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[11px] font-mono text-[#1A1918] dark:text-[#F0EFEA] max-h-48 overflow-y-auto leading-relaxed">
                      {SUPABASE_SQL_SETUP}
                    </pre>
                  </div>

                  {/* Admin Security PIN Settings Card */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[#D97757]" />
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1918] dark:text-[#F0EFEA]">
                            Admin Security PIN Settings
                          </h4>
                          <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                            Reads from <code className="text-[#D97757]">VITE_ADMIN_PIN</code> or your custom override below.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleResetAdminPin}
                        className="px-3 py-1.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] text-[11px] font-semibold transition-colors shrink-0"
                      >
                        Reset to Env/Default
                      </button>
                    </div>

                    <form onSubmit={handleUpdateAdminPin} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">
                          New Admin PIN (Min 6 characters)
                        </label>
                        <input
                          type="password"
                          value={newAdminPin}
                          onChange={(e) => setNewAdminPin(e.target.value)}
                          placeholder="Enter strong 6+ digit PIN"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[#5C5A55] dark:text-[#A8A49B] font-semibold mb-1">
                          Confirm New Admin PIN
                        </label>
                        <input
                          type="password"
                          value={confirmAdminPin}
                          onChange={(e) => setConfirmAdminPin(e.target.value)}
                          placeholder="Confirm new PIN"
                          className="w-full px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                        />
                      </div>

                      {pinSaveStatus && (
                        <div
                          className={`sm:col-span-2 p-2.5 rounded-[8px] text-xs font-semibold border ${
                            pinSaveStatus.type === 'success'
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
                              : 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {pinSaveStatus.msg}
                        </div>
                      )}

                      <div className="sm:col-span-2">
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white font-bold text-xs transition-all active:scale-[0.98]"
                        >
                          Update Admin PIN
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* TAB 6: SEO & GOOGLE SEARCH CONSOLE                      */}
              {/* ======================================================== */}
              {activeTab === 'seo' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  {/* Google Search Console Verification Card */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-[8px] bg-[#D97757]/15 text-[#D97757] flex items-center justify-center font-bold shrink-0">
                          <Search className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-bold font-serif text-sm text-[#1A1918] dark:text-[#F0EFEA]">Google Search Console Verification</h3>
                          <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                            Verify site ownership to monitor Google Search indexing, Discover rankings, and search appearance.
                          </p>
                        </div>
                      </div>

                      <a
                        href="https://search.google.com/search-console"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] hover:border-[#D97757] text-[#D97757] text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-[0.98] border border-[#E0DDD5] dark:border-[#363430] shrink-0"
                      >
                        <span>Open Search Console</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <form onSubmit={handleSaveGsc} className="space-y-3 text-xs">
                      <div>
                        <label className="block text-[#1A1918] dark:text-[#F0EFEA] font-semibold mb-1">
                          Google HTML Verification Token or Meta Tag
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={gscVerificationCode}
                            onChange={(e) => setGscVerificationCode(e.target.value)}
                            placeholder="e.g. google-site-verification token (or full meta content)"
                            className="flex-1 px-3 py-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-xs focus:border-[#D97757] focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white font-bold text-xs transition-all active:scale-[0.98] shrink-0"
                          >
                            Save Token
                          </button>
                        </div>
                        <p className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mt-1">
                          Saved locally and automatically injected into &lt;meta name="google-site-verification"&gt; on all pages.
                        </p>
                      </div>

                      {gscSaveStatus && (
                        <div className="p-2.5 rounded-[8px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>{gscSaveStatus}</span>
                        </div>
                      )}
                    </form>
                  </div>

                  {/* Dynamic XML Sitemap Manager */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <h3 className="font-bold font-serif text-sm text-[#1A1918] dark:text-[#F0EFEA]">Dynamic Sitemaps.org 0.9 XML Generator</h3>
                        </div>
                        <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                          Standard XML sitemap with 5-language hreflang alternates (English, Amharic, Oromo, Tigrinya, Arabic).
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={handleCopySitemapXml}
                          className="px-3.5 py-1.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-bold flex items-center gap-1.5 active:scale-[0.98] transition-all"
                        >
                          {copiedSitemap ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-white" />
                              <span>Dynamic XML Sitemap Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Generate &amp; Copy Dynamic Sitemap XML</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={handleDownloadSitemapClick}
                          className="px-3.5 py-1.5 rounded-[8px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 active:scale-[0.98] transition-all"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download sitemap.xml</span>
                        </button>
                      </div>
                    </div>

                    {/* Sitemap Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                      <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
                        <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] uppercase font-semibold">Total Indexed URLs</div>
                        <div className="text-lg font-black font-serif text-[#1A1918] dark:text-[#F0EFEA] mt-0.5">{getSitemapUrlCount(posts)} URLs</div>
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">5 hreflang per URL</div>
                      </div>

                      <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
                        <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] uppercase font-semibold">Feed & Categories</div>
                        <div className="text-lg font-black font-serif text-[#1A1918] dark:text-[#F0EFEA] mt-0.5">9 Hubs</div>
                        <div className="text-[10px] text-[#D97757] mt-0.5">Tech & Blog Included</div>
                      </div>

                      <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
                        <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] uppercase font-semibold">Published Items</div>
                        <div className="text-lg font-black font-serif text-[#1A1918] dark:text-[#F0EFEA] mt-0.5">{posts.length} Posts</div>
                        <div className="text-[10px] text-[#D97757] mt-0.5">Direct Deep Links</div>
                      </div>

                      <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
                        <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] uppercase font-semibold">Legal & Support</div>
                        <div className="text-lg font-black font-serif text-[#1A1918] dark:text-[#F0EFEA] mt-0.5">4 Pages</div>
                        <div className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">Privacy, Terms, DMCA</div>
                      </div>
                    </div>

                    {/* Live XML Code Preview */}
                    <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#1A1918] dark:text-[#F0EFEA]">Live Dynamic Sitemap XML (Generated from {posts.length} Supabase posts)</span>
                        <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] font-mono">Sitemaps.org 0.9 • 5 Languages</span>
                      </div>
                      <pre className="p-2.5 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[10px] font-mono text-emerald-700 dark:text-emerald-400 max-h-36 overflow-y-auto leading-relaxed select-all">
                        {generateSitemapXml(posts)}
                      </pre>
                    </div>

                    {/* Direct Live Link Banner */}
                    <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-[#1A1918] dark:text-[#F0EFEA] font-mono text-[11px]">
                        <span className="text-[#5C5A55] dark:text-[#A8A49B]">Live URL:</span>
                        <span className="text-[#D97757] underline">https://nextpass.pages.dev/sitemap.xml</span>
                      </div>
                      <a
                        href="/sitemap.xml"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] flex items-center gap-1 font-semibold"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {/* Google Discover & Ranking Compliance Checklist */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
                    <h3 className="font-bold font-serif text-sm text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#D97757]" />
                      <span>Google Discover & Technical SEO Compliance Status</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] flex items-start gap-2.5">
                        <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                        <div>
                          <div className="font-bold text-[#1A1918] dark:text-[#F0EFEA]">Robots.txt Crawler Access</div>
                          <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                            Allows Googlebot, Bingbot, and all crawlers. Links to /sitemap.xml.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] flex items-start gap-2.5">
                        <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                        <div>
                          <div className="font-bold text-[#1A1918] dark:text-[#F0EFEA]">1200x675 Discover Thumbnails</div>
                          <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                            Admin Content Studio auto-crops and compresses images to 16:9 Google Discover format.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] flex items-start gap-2.5">
                        <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                        <div>
                          <div className="font-bold text-[#1A1918] dark:text-[#F0EFEA]">JSON-LD Structured Data</div>
                          <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                            Article, SoftwareApplication, and WebApplication schemas dynamically injected on each view.
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] flex items-start gap-2.5">
                        <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                        <div>
                          <div className="font-bold text-[#1A1918] dark:text-[#F0EFEA]">Multilingual Hreflang Tags</div>
                          <p className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                            en, am, om, ti, ar, plus x-default alternate links for all indexable content.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
