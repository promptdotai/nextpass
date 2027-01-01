import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  ActiveTab,
  PostItem,
  CommentItem,
  Language,
  SupabaseConfig,
  UniversalAdSettings,
  DEFAULT_AD_SETTINGS,
  getPostTitle,
  getPostExcerpt,
} from './types';
import {
  fetchPosts,
  savePostItem,
  deletePostItem,
  addCommentToPost,
  deleteCommentFromPost,
  fetchAdSettings,
  saveAdSettings,
  getSupabaseConfig,
  saveSupabaseConfig,
} from './services/supabase';
import { TRANSLATIONS } from './services/translations';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { SplashScreen } from './components/SplashScreen';
import { RecentTab } from './components/RecentTab';
import { CategoryTab } from './components/CategoryTab';
import { VideoPdfTab } from './components/VideoPdfTab';
import { FavoriteTab } from './components/FavoriteTab';
import { PostDetailModal } from './components/PostDetailModal';
import { PdfReaderModal } from './components/PdfReaderModal';
import { AdminModal } from './components/AdminModal';
import { InterstitialAdModal } from './components/InterstitialAdModal';
import { LegalModal, LegalTabType } from './components/LegalModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { NativeAdCard } from './components/NativeAdCard';
import { PullToRefresh } from './components/PullToRefresh';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { InstallAppBanner } from './components/InstallAppBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useDynamicSeo } from './hooks/useDynamicSeo';
import { INITIAL_POSTS } from './data/initialData';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useSwipeableTabs } from './hooks/useSwipeableTabs';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar as CapStatusBar, Style as StatusBarStyle } from '@capacitor/status-bar';
import { SplashScreen as CapSplashScreen } from '@capacitor/splash-screen';
import { Browser as CapBrowser } from '@capacitor/browser';
import { recordPageView, recordAdClick, ActiveReadingTracker } from './services/analyticsService';

const isPathAdmin = (): boolean => {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const searchParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || path === '/admin/' || searchParams.get('admin') === 'true' || hash === '#admin';
};

export default function App() {
  // Splash Screen state - immediately disabled for direct /admin route navigation
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && isPathAdmin()) {
      return false;
    }
    return true;
  });

  // Language & Localization state (5 languages: English default, Arabic RTL)
  const [currentLang, setCurrentLang] = useState<Language>(() => {
    try {
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        const urlLang = urlParams.get('lang');
        if (urlLang && ['en', 'am', 'om', 'ti', 'ar'].includes(urlLang)) {
          return urlLang as Language;
        }
        const saved = localStorage.getItem('nextpass_lang_v2');
        if (saved && ['en', 'am', 'om', 'ti', 'ar'].includes(saved)) {
          return saved as Language;
        }
      }
    } catch {
      // quiet fallback
    }
    return 'en';
  });

  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const isRtl = currentLang === 'ar';

  // Theme state: Warm Editorial Alabaster (#F5F4EF) default with Warm Charcoal Dark Mode toggle
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('nextpass_theme');
    if (saved) return saved === 'dark';
    return false;
  });

  // Navigation state (4 main tabs: recent, category, video_pdf, favorite)
  const [activeTab, setActiveTab] = useState<ActiveTab>('recent');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Data states
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>(getSupabaseConfig());
  const [isLoading, setIsLoading] = useState(true);

  // Favorites state: array of post IDs saved in localStorage
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nextpass_favorites_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // quiet
    }
    return ['nextpass-post-telebirr-superapp', 'nextpass-post-ai-future-guide'];
  });

  // Modals state
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [readingPdfPost, setReadingPdfPost] = useState<PostItem | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => isPathAdmin());
  const [legalModal, setLegalModal] = useState<{
    isOpen: boolean;
    tab: LegalTabType;
  }>({
    isOpen: false,
    tab: 'privacy',
  });

  // Dynamic Document Head & Schema.org JSON-LD Technical SEO
  useDynamicSeo({
    selectedPost,
    readingPdfPost,
    activeTab,
    legalModal,
    currentLang,
    t,
  });

  // Client-side URL sync & routing handlers for Cloudflare Pages and APK wrapper
  const handleOpenLegal = (tab: LegalTabType) => {
    setLegalModal({ isOpen: true, tab });
    const slug = tab === 'about_contact' ? 'contact' : tab;
    if (window.location.pathname !== `/${slug}`) {
      window.history.pushState({ modal: 'legal', tab }, '', `/${slug}`);
    }
  };

  const handleCloseLegal = () => {
    setLegalModal((prev) => ({ ...prev, isOpen: false }));
    const legalPaths = ['/privacy', '/terms', '/dmca', '/contact', '/about'];
    if (legalPaths.includes(window.location.pathname)) {
      window.history.pushState({}, '', '/');
    }
  };

  const handleSelectPost = (post: PostItem | null) => {
    setSelectedPost(post);
    if (post) {
      if (window.location.pathname !== `/post/${post.id}`) {
        window.history.pushState({ modal: 'post', id: post.id }, '', `/post/${encodeURIComponent(post.id)}`);
      }
    } else {
      if (window.location.pathname.startsWith('/post/') || window.location.pathname.startsWith('/download/')) {
        window.history.pushState({}, '', '/');
      }
    }
  };

  const handleOpenPdfModal = (post: PostItem) => {
    setReadingPdfPost(post);
    if (window.location.pathname !== `/read/${post.id}`) {
      window.history.pushState({ modal: 'pdf', id: post.id }, '', `/read/${encodeURIComponent(post.id)}`);
    }
  };

  const handleClosePdf = () => {
    setReadingPdfPost(null);
    if (window.location.pathname.startsWith('/read/') || window.location.pathname.startsWith('/pdf/')) {
      window.history.pushState({}, '', '/');
    }
  };

  const handleOpenAdmin = () => {
    setIsAdminOpen(true);
    if (window.location.pathname !== '/admin') {
      window.history.pushState({ modal: 'admin' }, '', '/admin');
    }
  };

  const handleCloseAdmin = () => {
    setIsAdminOpen(false);
    if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/');
    }
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const tabRoutes: Record<ActiveTab, string> = {
      recent: '/',
      category: '/category',
      video_pdf: '/video',
      favorite: '/favorite',
    };
    const target = tabRoutes[tab];
    if (
      window.location.pathname !== target &&
      !selectedPost &&
      !readingPdfPost &&
      !isAdminOpen &&
      !legalModal.isOpen
    ) {
      window.history.pushState({ tab }, '', target);
    }
  };

  // Universal Ad Engine & Monetization states
  const [adSettings, setAdSettings] = useState<UniversalAdSettings>(DEFAULT_AD_SETTINGS);
  const lastInterstitialTimeRef = useRef<number>(0);
  const interstitialActionCountRef = useRef<number>(0);

  const loadAdSettings = async () => {
    try {
      const data = await fetchAdSettings();
      setAdSettings(data);
    } catch (e) {
      console.error('Failed to load ad settings:', e);
    }
  };

  useEffect(() => {
    loadAdSettings();
  }, []);

  const handleUpdateAdSettings = async (newSettings: UniversalAdSettings) => {
    await saveAdSettings(newSettings);
    setAdSettings(newSettings);
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    await deleteCommentFromPost(postId, commentId);
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId && p.comments) {
          const updatedComments = p.comments.filter((c) => c.id !== commentId);
          return {
            ...p,
            comments: updatedComments,
            comments_count: updatedComments.length,
          };
        }
        return p;
      })
    );

    if (selectedPost && selectedPost.id === postId) {
      setSelectedPost((prev) => {
        if (!prev || !prev.comments) return prev;
        const updatedComments = prev.comments.filter((c) => c.id !== commentId);
        return {
          ...prev,
          comments: updatedComments,
          comments_count: updatedComments.length,
        };
      });
    }
  };

  // Smart Ad Frequency & Policy Guard
  const shouldShowInterstitial = (slotType: 'interstitialOnDownload' | 'interstitialOnPdf') => {
    if (!adSettings.enabled) return false;
    if (!adSettings.slots[slotType]) return false;

    interstitialActionCountRef.current += 1;
    const clickCooldown = adSettings.guard.interstitialClickCooldown || 2;
    if (interstitialActionCountRef.current % clickCooldown !== 0) {
      return false; // Skip ad to prevent annoying user on every click
    }

    const now = Date.now();
    const cooldownMs = (adSettings.guard.interstitialCooldownSeconds || 60) * 1000;
    if (now - lastInterstitialTimeRef.current < cooldownMs) {
      return false; // Skip ad within cooldown period
    }

    lastInterstitialTimeRef.current = now;
    return true;
  };

  const [interstitial, setInterstitial] = useState<{
    isOpen: boolean;
    targetActionName: string;
    onProceed: () => void;
  }>({
    isOpen: false,
    targetActionName: '',
    onProceed: () => {},
  });

  // Download simulation state
  const [downloadProgress, setDownloadProgress] = useState<{ [postId: string]: number }>({});
  const [isDownloading, setIsDownloading] = useState<{ [postId: string]: boolean }>({});

  // Sync language and RTL direction
  useEffect(() => {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    localStorage.setItem('nextpass_lang_v2', currentLang);
    localStorage.setItem('nextpass_lang', currentLang);
  }, [currentLang, isRtl]);

  // Hide native Capacitor splash screen after mount
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      CapSplashScreen.hide().catch(() => {});
    }
  }, []);

  // Sync theme class on root, mobile theme-color meta tag, and Capacitor Android StatusBar
  useEffect(() => {
    const nativeStatusColor = isDark ? '#1C1B19' : '#F5F4EF';
    const webHeaderColor = isDark ? '#262522' : '#EAE8E1';

    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('nextpass_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('nextpass_theme', 'light');
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', webHeaderColor);
    }

    if (Capacitor.isNativePlatform()) {
      const syncStatusBar = async () => {
        try {
          await CapStatusBar.setOverlaysWebView({ overlay: false });
          await CapStatusBar.setBackgroundColor({ color: nativeStatusColor });
          await CapStatusBar.setStyle({
            style: isDark ? StatusBarStyle.Dark : StatusBarStyle.Light,
          });
        } catch {
          // Ignore on unsupported webviews
        }
      };
      void syncStatusBar();
    }
  }, [isDark]);

  // Hardware Back Button Handler for Native Android
  const backStateRef = useRef({
    isAdminOpen,
    selectedPost,
    readingPdfPost,
    legalModal,
    interstitial,
    activeTab,
    searchQuery,
  });

  useEffect(() => {
    backStateRef.current = {
      isAdminOpen,
      selectedPost,
      readingPdfPost,
      legalModal,
      interstitial,
      activeTab,
      searchQuery,
    };
  }, [isAdminOpen, selectedPost, readingPdfPost, legalModal, interstitial, activeTab, searchQuery]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let listenerHandle: { remove: () => void } | null = null;

    const initBackButton = async () => {
      try {
        listenerHandle = await CapApp.addListener('backButton', ({ canGoBack }) => {
          const state = backStateRef.current;
          if (state.interstitial.isOpen) {
            setInterstitial((prev) => ({ ...prev, isOpen: false }));
          } else if (state.isAdminOpen) {
            handleCloseAdmin();
          } else if (state.readingPdfPost) {
            handleClosePdf();
          } else if (state.selectedPost) {
            handleSelectPost(null);
          } else if (state.legalModal.isOpen) {
            handleCloseLegal();
          } else if (state.searchQuery.trim().length > 0) {
            setSearchQuery('');
          } else if (state.activeTab !== 'recent') {
            handleTabChange('recent');
          } else {
            if (canGoBack && window.history.length > 1) {
              window.history.back();
            } else {
              CapApp.exitApp();
            }
          }
        });
      } catch (err) {
        console.warn('Capacitor backButton listener init error:', err);
      }
    };

    initBackButton();

    return () => {
      if (listenerHandle) {
        listenerHandle.remove();
      }
    };
  }, []);

  // Persist favorites
  useEffect(() => {
    localStorage.setItem('nextpass_favorites_v1', JSON.stringify(favorites));
  }, [favorites]);

  // Active reading & page analytics tracker for blog reader, PDFs, and tabs
  const activeReadingTrackerRef = useRef<ActiveReadingTracker | null>(null);

  useEffect(() => {
    if (selectedPost) {
      if (activeReadingTrackerRef.current) {
        activeReadingTrackerRef.current.stop();
      }
      activeReadingTrackerRef.current = recordPageView({
        path: `/post/${selectedPost.id}`,
        language: currentLang,
        post_id: selectedPost.id,
        post_title: getPostTitle(selectedPost, currentLang),
        category: selectedPost.category,
      });

      return () => {
        if (activeReadingTrackerRef.current) {
          activeReadingTrackerRef.current.stop();
          activeReadingTrackerRef.current = null;
        }
      };
    } else if (readingPdfPost) {
      if (activeReadingTrackerRef.current) {
        activeReadingTrackerRef.current.stop();
      }
      activeReadingTrackerRef.current = recordPageView({
        path: `/read/${readingPdfPost.id}`,
        language: currentLang,
        post_id: readingPdfPost.id,
        post_title: getPostTitle(readingPdfPost, currentLang),
        category: readingPdfPost.category || 'pdf_books',
      });

      return () => {
        if (activeReadingTrackerRef.current) {
          activeReadingTrackerRef.current.stop();
          activeReadingTrackerRef.current = null;
        }
      };
    } else {
      const tabPaths: Record<ActiveTab, string> = {
        recent: '/',
        category: '/category',
        video_pdf: '/video',
        favorite: '/favorite',
      };
      recordPageView({
        path: tabPaths[activeTab] || '/',
        language: currentLang,
        category: activeTab,
      });
    }
  }, [selectedPost?.id, readingPdfPost?.id, activeTab, currentLang]);

  // Capture ?ref=<code_or_admin> parameter on initial load and persist in session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref') || params.get('partner');
      if (ref && ref.trim()) {
        const cleanRef = ref.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
        sessionStorage.setItem('nextpass_referral_code', cleanRef);
        localStorage.setItem('nextpass_referral_code', cleanRef);
      }
    }
  }, []);

  // Official Store Redirect handler (AdSense, AdMob & Google Play policy compliant - No direct APK hosting)
  const handleDownloadRequest = (post: PostItem) => {
    const postTitle = getPostTitle(post, currentLang);
    let storeUrl = (post.apk_url || '').trim();

    if (!storeUrl || !storeUrl.startsWith('http')) {
      storeUrl = `https://play.google.com/store/search?q=${encodeURIComponent(postTitle)}&c=apps`;
    }

    recordAdClick('downloadCta', storeUrl, post.id);

    const startRedirect = async () => {
      setIsDownloading((prev) => ({ ...prev, [post.id]: true }));
      setDownloadProgress((prev) => ({ ...prev, [post.id]: 25 }));

      const steps = [50, 80, 100];
      for (const p of steps) {
        await new Promise((res) => setTimeout(res, 180));
        setDownloadProgress((prev) => ({ ...prev, [post.id]: p }));
      }

      // Update downloads/installs count in state
      setPosts((prev) =>
        prev.map((item) =>
          item.id === post.id
            ? { ...item, downloads_count: (item.downloads_count || 0) + 1 }
            : item
        )
      );

      if (selectedPost && selectedPost.id === post.id) {
        setSelectedPost((prev) =>
          prev ? { ...prev, downloads_count: (prev.downloads_count || 0) + 1 } : null
        );
      }

      // Safe official store redirect in browser or native system browser
      if (Capacitor.isNativePlatform()) {
        try {
          await CapBrowser.open({ url: storeUrl, windowName: '_system' });
        } catch {
          window.open(storeUrl, '_system');
        }
      } else {
        window.open(storeUrl, '_blank', 'noopener,noreferrer');
      }

      setIsDownloading((prev) => ({ ...prev, [post.id]: false }));
    };

    if (shouldShowInterstitial('interstitialOnDownload')) {
      setInterstitial({
        isOpen: true,
        targetActionName: `${postTitle} (${t.downloadApp || 'Download'})`,
        onProceed: () => {
          setInterstitial({ isOpen: false, targetActionName: '', onProceed: () => {} });
          startRedirect();
        },
      });
    } else {
      startRedirect();
    }
  };

  // Read PDF handler with interstitial ad hook
  const handleReadRequest = (post: PostItem) => {
    const postTitle = getPostTitle(post, currentLang);
    const openBook = () => {
      handleOpenPdfModal(post);
    };

    if (shouldShowInterstitial('interstitialOnPdf')) {
      setInterstitial({
        isOpen: true,
        targetActionName: `${postTitle} ${t.readBook}`,
        onProceed: () => {
          setInterstitial({ isOpen: false, targetActionName: '', onProceed: () => {} });
          openBook();
        },
      });
    } else {
      openBook();
    }
  };

  // Route parser for direct visits, refresh, and Cloudflare Pages deep links
  const syncRouteWithState = (postList: PostItem[]) => {
    const path = window.location.pathname.toLowerCase();
    const searchParams = new URLSearchParams(window.location.search);
    const hash = window.location.hash.toLowerCase();

    // 1. Admin route (/admin, ?admin=true, #admin)
    if (path === '/admin' || searchParams.get('admin') === 'true' || hash === '#admin') {
      setIsAdminOpen(true);
      return;
    }

    // Static assets bypass SPA router
    if (path === '/sitemap.xml' || path === '/robots.txt') {
      return;
    }

    // 2. Legal compliance routes (/privacy, /terms, /dmca, /contact, /about)
    if (path === '/privacy') {
      setLegalModal({ isOpen: true, tab: 'privacy' });
      return;
    }
    if (path === '/terms') {
      setLegalModal({ isOpen: true, tab: 'terms' });
      return;
    }
    if (path === '/dmca') {
      setLegalModal({ isOpen: true, tab: 'dmca' });
      return;
    }
    if (path === '/contact' || path === '/about') {
      setLegalModal({ isOpen: true, tab: 'about_contact' });
      return;
    }

    // 3. Tab routes
    if (path === '/category' || path === '/categories') {
      setActiveTab('category');
      return;
    }
    if (path === '/video' || path === '/videos' || path === '/pdf') {
      setActiveTab('video_pdf');
      return;
    }
    if (path === '/favorite' || path === '/favorites') {
      setActiveTab('favorite');
      return;
    }

    // 4. Post / Download direct deep links (/post/:id, /download/:id)
    const postMatch = path.match(/^\/(post|download)\/([^/]+)/);
    if (postMatch && postList.length > 0) {
      const targetId = decodeURIComponent(postMatch[2]);
      const found = postList.find(
        (p) => p.id === targetId || p.id.toLowerCase() === targetId.toLowerCase()
      );
      if (found) {
        setSelectedPost(found);
        if (path.startsWith('/download/')) {
          handleDownloadRequest(found);
        }
      }
      return;
    }

    // 5. PDF book reading direct deep links (/read/:id, /pdf/:id)
    const readMatch = path.match(/^\/(read|pdf)\/([^/]+)/);
    if (readMatch && postList.length > 0) {
      const targetId = decodeURIComponent(readMatch[2]);
      const found = postList.find(
        (p) => p.id === targetId || p.id.toLowerCase() === targetId.toLowerCase()
      );
      if (found) {
        handleReadRequest(found);
      }
      return;
    }
  };

  // Fetch posts from Supabase / localStorage and sync URL
  const loadPosts = async () => {
    try {
      setIsLoading(true);
      const data = await fetchPosts();
      const safeData = Array.isArray(data) && data.length > 0 ? data : INITIAL_POSTS;
      setPosts(safeData);
      syncRouteWithState(safeData);
    } catch (e) {
      console.error('Failed to load posts:', e);
      setPosts(INITIAL_POSTS);
      syncRouteWithState(INITIAL_POSTS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Run immediate route sync on initial page mount (handles /admin, /privacy, etc. before network resolves)
    syncRouteWithState([]);
    loadPosts();
  }, []);

  // Listen for browser popstate (back / forward navigation & Android back gesture)
  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/admin') {
        setIsAdminOpen(true);
        setSelectedPost(null);
        setReadingPdfPost(null);
        setLegalModal((prev) => ({ ...prev, isOpen: false }));
      } else if (['/privacy', '/terms', '/dmca', '/contact', '/about'].includes(path)) {
        setIsAdminOpen(false);
        setSelectedPost(null);
        setReadingPdfPost(null);
        const tab =
          path === '/contact' || path === '/about'
            ? 'about_contact'
            : (path.replace('/', '') as LegalTabType);
        setLegalModal({ isOpen: true, tab });
      } else if (path.startsWith('/post/') || path.startsWith('/download/')) {
        const id = decodeURIComponent(path.replace(/^\/(post|download)\//, ''));
        const found = posts.find((p) => p.id === id || p.id.toLowerCase() === id.toLowerCase());
        if (found) {
          setSelectedPost(found);
          if (path.startsWith('/download/')) {
            handleDownloadRequest(found);
          }
        }
        setIsAdminOpen(false);
        setReadingPdfPost(null);
        setLegalModal((prev) => ({ ...prev, isOpen: false }));
      } else if (path.startsWith('/read/') || path.startsWith('/pdf/')) {
        const id = decodeURIComponent(path.replace(/^\/(read|pdf)\//, ''));
        const found = posts.find((p) => p.id === id || p.id.toLowerCase() === id.toLowerCase());
        if (found) {
          handleReadRequest(found);
        }
        setIsAdminOpen(false);
        setSelectedPost(null);
        setLegalModal((prev) => ({ ...prev, isOpen: false }));
      } else {
        setSelectedPost(null);
        setReadingPdfPost(null);
        setIsAdminOpen(false);
        setLegalModal((prev) => ({ ...prev, isOpen: false }));
        if (path === '/category' || path === '/categories') setActiveTab('category');
        else if (path === '/video' || path === '/videos' || path === '/pdf') setActiveTab('video_pdf');
        else if (path === '/favorite' || path === '/favorites') setActiveTab('favorite');
        else setActiveTab('recent');
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [posts]);

  // Theme toggle
  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  // Favorite toggle
  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  // Search filtering across multilingual titles & excerpts
  const displayPosts = useMemo(() => {
    if (!searchQuery.trim()) return posts;
    const q = searchQuery.toLowerCase().trim();
    return posts.filter((p) => {
      const matchGeneral =
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.author && p.author.toLowerCase().includes(q));

      const matchLocalized =
        (p.title_am && p.title_am.toLowerCase().includes(q)) ||
        (p.title_en && p.title_en.toLowerCase().includes(q)) ||
        (p.title_om && p.title_om.toLowerCase().includes(q)) ||
        (p.title_ti && p.title_ti.toLowerCase().includes(q)) ||
        (p.title_ar && p.title_ar.toLowerCase().includes(q)) ||
        (p.excerpt_am && p.excerpt_am.toLowerCase().includes(q)) ||
        (p.excerpt_en && p.excerpt_en.toLowerCase().includes(q));

      return matchGeneral || matchLocalized;
    });
  }, [posts, searchQuery]);

  // Favorite posts
  const favoritePosts = useMemo(() => {
    return posts.filter((p) => favorites.includes(p.id));
  }, [posts, favorites]);

  // Add Comment handler
  const handleAddComment = async (postId: string, comment: CommentItem) => {
    await addCommentToPost(postId, comment);

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const updatedComments = [comment, ...(p.comments || [])];
          return {
            ...p,
            comments: updatedComments,
            comments_count: updatedComments.length,
          };
        }
        return p;
      })
    );

    if (selectedPost && selectedPost.id === postId) {
      setSelectedPost((prev) => {
        if (!prev) return null;
        const updatedComments = [comment, ...(prev.comments || [])];
        return {
          ...prev,
          comments: updatedComments,
          comments_count: updatedComments.length,
        };
      });
    }
  };

  // Admin CRUD Handlers
  const handleSavePost = async (postData: Partial<PostItem>) => {
    const saved = await savePostItem(postData);
    setPosts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
  };

  const handleDeletePost = async (id: string) => {
    await deletePostItem(id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUpdateSupabaseConfig = (url: string, key: string) => {
    saveSupabaseConfig(url, key);
    setSupabaseConfig(getSupabaseConfig());
    loadPosts();
  };

  // Swipeable horizontal tab navigation for mobile with RTL awareness
  const { touchHandlers } = useSwipeableTabs({
    activeTab,
    onTabChange: handleTabChange,
    isRtl,
    disabled: Boolean(selectedPost || readingPdfPost || isAdminOpen || legalModal.isOpen),
  });

  return (
    <div
      className="min-h-screen bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#1A1918] dark:text-[#F0EFEA] flex flex-col items-center transition-colors duration-200 antialiased overflow-x-hidden selection:bg-[#D97757] selection:text-white"
    >
      {/* 1. Splash Screen with centered Nextpass emblem & editorial typography */}
      {showSplash && (
        <SplashScreen
          onFinish={() => setShowSplash(false)}
          brandName={t.brandName}
          subtitle={t.appSubtitle}
        />
      )}

      {/* 2. Mobile-first container shell (optimized for Android APK wrapping) */}
      <div className="w-full max-w-lg md:max-w-2xl lg:max-w-3xl min-h-screen flex flex-col bg-[#F5F4EF] dark:bg-[#1C1B19] sm:border-x border-[#E0DDD5] dark:border-[#363430] relative overflow-x-hidden">
        {/* Top Sticky Header */}
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onOpenAdmin={handleOpenAdmin}
          onOpenLegal={handleOpenLegal}
          supabaseConfig={supabaseConfig}
          currentLang={currentLang}
          onSelectLang={setCurrentLang}
          t={t}
        />

        {/* Offline Mode Indicator Banner */}
        <OfflineIndicator currentLang={currentLang} />

        {/* Top Sticky Ad Banner Slot if enabled by Admin */}
        {adSettings.enabled && adSettings.slots.topStickyBanner && (
          <div className="px-3 sm:px-4 pt-1">
            <NativeAdCard t={t} adSettings={adSettings} slotType="topStickyBanner" variant="banner" />
          </div>
        )}

        {/* Main Content Viewport with horizontal swipe gesture support */}
        <main className="flex-1 overflow-x-hidden" {...touchHandlers}>
          {isLoading ? (
            <div className="p-4 sm:p-6 space-y-4">
              {/* Shimmer skeleton loader */}
              <div className="h-48 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] animate-pulse" />
              <div className="space-y-3 pt-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-24 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] animate-pulse"
                  />
                ))}
              </div>
            </div>
          ) : (
            <PullToRefresh onRefresh={loadPosts}>
              {/* Tab 1: Recent (የቅርብ ጊዜ / Haaraa / ናይ ቀረባ / الأحدث) */}
              {activeTab === 'recent' && (
                <RecentTab
                  posts={displayPosts}
                  onSelectPost={handleSelectPost}
                  favorites={favorites}
                  onToggleFavorite={handleToggleFavorite}
                  onOpenLegal={handleOpenLegal}
                  onOpenAdmin={handleOpenAdmin}
                  t={t}
                  currentLang={currentLang}
                  isRtl={isRtl}
                  adSettings={adSettings}
                />
              )}

              {/* Tab 2: Category (ምድቦች / Ramaddii / ምድባት / الفئات) */}
              {activeTab === 'category' && (
                <CategoryTab
                  posts={posts}
                  onSelectPost={handleSelectPost}
                  t={t}
                  currentLang={currentLang}
                  isRtl={isRtl}
                />
              )}

              {/* Tab 3: Video & PDF (ቪዲዮ እና PDF / Viidiyoo fi PDF / ቪዲዮን PDFን / فيديو و PDF) */}
              {activeTab === 'video_pdf' && (
                <VideoPdfTab
                  posts={posts}
                  onSelectPost={handleSelectPost}
                  onReadPdf={handleReadRequest}
                  favorites={favorites}
                  onToggleFavorite={handleToggleFavorite}
                  t={t}
                  currentLang={currentLang}
                />
              )}

              {/* Tab 4: Favorite (ተወዳጆች / Jaallatamoo / ዝፈተዉ / المفضلة) */}
              {activeTab === 'favorite' && (
                <FavoriteTab
                  favoritePosts={favoritePosts}
                  onSelectPost={handleSelectPost}
                  onToggleFavorite={handleToggleFavorite}
                  onNavigateHome={() => {
                    handleTabChange('recent');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  t={t}
                  currentLang={currentLang}
                />
              )}
            </PullToRefresh>
          )}
        </main>

        {/* Bottom Fixed Navigation Bar (4 main tabs) */}
        <BottomNav
          activeTab={activeTab}
          onTabChange={handleTabChange}
          favoritesCount={favorites.length}
          t={t}
        />

        {/* Post / App Detail Modal with Multi-Language Content & Reading Mode */}
        <PostDetailModal
          post={selectedPost}
          isOpen={Boolean(selectedPost)}
          onClose={() => handleSelectPost(null)}
          isFavorited={Boolean(selectedPost && favorites.includes(selectedPost.id))}
          onToggleFavorite={handleToggleFavorite}
          onDownloadRequest={handleDownloadRequest}
          onReadPdf={handleReadRequest}
          onAddComment={handleAddComment}
          isDownloading={Boolean(selectedPost && isDownloading[selectedPost.id])}
          downloadProgress={selectedPost ? downloadProgress[selectedPost.id] || 0 : 0}
          t={t}
          currentLang={currentLang}
          adSettings={adSettings}
          allPosts={posts}
          onSelectPost={handleSelectPost}
        />

        {/* In-App PDF Reader Modal */}
        <PdfReaderModal
          book={readingPdfPost}
          isOpen={Boolean(readingPdfPost)}
          onClose={handleClosePdf}
          isBookmarked={Boolean(readingPdfPost && favorites.includes(readingPdfPost.id))}
          onToggleBookmark={() => {
            if (readingPdfPost) handleToggleFavorite(readingPdfPost.id);
          }}
          t={t}
          currentLang={currentLang}
        />

        {/* Protected Admin Modal (Accessible via 5 taps on user icon or secret route /admin) */}
        <ErrorBoundary fallbackTitle="Nextpass Admin Studio Console">
          <AdminModal
            isOpen={isAdminOpen}
            onClose={handleCloseAdmin}
            posts={posts}
            onSavePost={handleSavePost}
            onDeletePost={handleDeletePost}
            supabaseConfig={supabaseConfig}
            onUpdateSupabaseConfig={handleUpdateSupabaseConfig}
            adSettings={adSettings}
            onUpdateAdSettings={handleUpdateAdSettings}
            onDeleteComment={handleDeleteComment}
            onViewPost={(postId) => {
              const target = posts.find((p) => p.id === postId);
              if (target) {
                handleSelectPost(target);
              }
            }}
            t={t}
          />
        </ErrorBoundary>

        {/* Monetization / Interstitial Ad Modal */}
        <InterstitialAdModal
          isOpen={interstitial.isOpen}
          targetActionName={interstitial.targetActionName}
          onComplete={interstitial.onProceed}
          onCancel={() =>
            setInterstitial({ isOpen: false, targetActionName: '', onProceed: () => {} })
          }
          t={t}
          adSettings={adSettings}
        />

        {/* Legal & Compliance Modal (Privacy, Terms, DMCA, About & Contact) */}
        <LegalModal
          isOpen={legalModal.isOpen}
          onClose={handleCloseLegal}
          initialTab={legalModal.tab}
          currentLang={currentLang}
          t={t}
          onOpenAdmin={handleOpenAdmin}
        />

        {/* Google AdSense / AdMob Compliant Cookie & Consent Banner */}
        <CookieConsentBanner
          onOpenPrivacy={() => handleOpenLegal('privacy')}
          t={t}
        />

        {/* Floating Scroll-to-Top Button (appears after 400px of scrolling) */}
        <ScrollToTopButton label={t.brandName} />

        {/* Smart "Install Nextpass App" PWA Prompt Banner */}
        <InstallAppBanner t={t} currentLang={currentLang} />
      </div>
    </div>
  );
}
