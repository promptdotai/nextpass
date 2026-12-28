import React, { useState } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Download,
  Heart,
} from 'lucide-react';
import {
  TranslationDictionary,
  Language,
  getLocalizedCategory,
  getPostTitle,
  getPostExcerpt,
} from '../types';

export interface ReadableBook {
  id: string;
  title: string;
  title_am?: string;
  title_en?: string;
  title_om?: string;
  title_ti?: string;
  title_ar?: string;
  author?: string;
  pages?: number;
  pdf_pages?: number;
  pdf_url?: string;
  description?: string;
  excerpt?: string;
  excerpt_am?: string;
  excerpt_en?: string;
  excerpt_om?: string;
  excerpt_ti?: string;
  excerpt_ar?: string;
  content?: string;
  category?: string;
}

interface PdfReaderModalProps {
  book: ReadableBook | null;
  isOpen: boolean;
  onClose: () => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  t: TranslationDictionary;
  currentLang?: Language;
}

export const PdfReaderModal: React.FC<PdfReaderModalProps> = ({
  book,
  isOpen,
  onClose,
  isBookmarked,
  onToggleBookmark,
  t,
  currentLang = 'en',
}) => {
  const [zoomLevel, setZoomLevel] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [readerTheme, setReaderTheme] = useState<'dark' | 'sepia' | 'light'>('sepia');
  const [viewMode, setViewMode] = useState<'iframe' | 'text'>('iframe');

  if (!isOpen || !book) return null;

  const totalPages = book.pdf_pages || book.pages || 100;
  const authorName = book.author || t.author;
  const bookTitle = getPostTitle(book as any, currentLang) || book.title;
  const descriptionText = getPostExcerpt(book as any, currentLang) || book.excerpt || book.description || '';

  const themeClasses = {
    dark: 'bg-[#1C1B19] text-[#F0EFEA]',
    sepia: 'bg-[#F5F4EF] text-[#1A1918]',
    light: 'bg-[#FAF9F6] text-[#1A1918]',
  };

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(180, Math.max(70, prev + delta)));
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#1C1B19]/95 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Top Reader Navigation Bar */}
      <div className="flex items-center justify-between px-3 py-2.5 bg-[#EAE8E1] dark:bg-[#262522] border-b border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onClose}
            className="p-1.5 rounded-[8px] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A] transition-all active:scale-[0.92]"
            title={t.close}
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="font-serif text-xs sm:text-sm font-bold truncate max-w-[200px] sm:max-w-md">
              {bookTitle}
            </h2>
            <p className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] truncate">
              {authorName} · {totalPages} {t.pages}
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Bookmark Button */}
          <button
            onClick={onToggleBookmark}
            className={`p-1.5 rounded-[8px] transition-colors ${
              isBookmarked ? 'text-rose-600 dark:text-rose-400 bg-rose-500/10' : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
            }`}
            title={isBookmarked ? t.bookmarked : t.bookmark}
          >
            <Heart className={`w-4 h-4 ${isBookmarked ? 'fill-rose-600 dark:fill-rose-400' : ''}`} />
          </button>

          {/* Reader Theme switcher */}
          <div className="flex items-center bg-[#F5F4EF] dark:bg-[#1C1B19] rounded-[8px] p-0.5 border border-[#E0DDD5] dark:border-[#363430]">
            <button
              onClick={() => setReaderTheme('dark')}
              className={`w-6 h-6 rounded-[6px] text-[10px] font-bold transition-colors ${
                readerTheme === 'dark' ? 'bg-[#D97757] text-white' : 'text-[#5C5A55] dark:text-[#A8A49B]'
              }`}
              title="Dark"
            >
              D
            </button>
            <button
              onClick={() => setReaderTheme('sepia')}
              className={`w-6 h-6 rounded-[6px] text-[10px] font-bold transition-colors ${
                readerTheme === 'sepia' ? 'bg-[#D97757] text-white' : 'text-[#5C5A55] dark:text-[#A8A49B]'
              }`}
              title="Warm Cream"
            >
              W
            </button>
            <button
              onClick={() => setReaderTheme('light')}
              className={`w-6 h-6 rounded-[6px] text-[10px] font-bold transition-colors ${
                readerTheme === 'light' ? 'bg-[#D97757] text-white' : 'text-[#5C5A55] dark:text-[#A8A49B]'
              }`}
              title="Light"
            >
              L
            </button>
          </div>

          {/* Mode switch */}
          <button
            onClick={() => setViewMode(viewMode === 'iframe' ? 'text' : 'iframe')}
            className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold bg-[#F5F4EF] hover:bg-[#E0DDD5] dark:bg-[#1C1B19] dark:hover:bg-[#302E2A] text-[#1A1918] dark:text-[#F0EFEA] border border-[#E0DDD5] dark:border-[#363430] transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#D97757]" />
            <span>{viewMode === 'iframe' ? 'Clean Reader' : 'PDF View'}</span>
          </button>

          {/* Zoom controls */}
          <div className="hidden md:flex items-center bg-[#F5F4EF] dark:bg-[#1C1B19] rounded-[8px] border border-[#E0DDD5] dark:border-[#363430]">
            <button
              onClick={() => handleZoom(-15)}
              className="p-1.5 text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono px-1 text-[#1A1918] dark:text-[#F0EFEA]">
              {zoomLevel}%
            </span>
            <button
              onClick={() => handleZoom(15)}
              className="p-1.5 text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-[8px] text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A] transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Reader Main Canvas */}
      <div className={`flex-1 relative overflow-auto ${themeClasses[readerTheme]} transition-colors`}>
        {viewMode === 'iframe' ? (
          <div className="w-full h-full flex flex-col items-center justify-center">
            {/* Embedded PDF iframe */}
            <iframe
              src={`${book.pdf_url || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'}#toolbar=0&navpanes=0&scrollbar=1`}
              title={book.title}
              className="w-full h-full border-none"
              style={{
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: 'top center',
              }}
            />

            {/* Bottom helper bar */}
            <div className="absolute bottom-16 right-4 rtl:left-4 rtl:right-auto z-20 flex items-center gap-2 bg-[#EAE8E1]/95 dark:bg-[#262522]/95 text-[#1A1918] dark:text-[#F0EFEA] px-3 py-1.5 rounded-[8px] border border-[#E0DDD5] dark:border-[#363430] backdrop-blur-sm">
              <button
                onClick={() => setViewMode('text')}
                className="text-xs text-[#D97757] hover:underline font-semibold flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.readInApp}</span>
              </button>
              <span className="text-[#E0DDD5] dark:text-[#363430]">|</span>
              <a
                href={book.pdf_url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>PDF {t.downloadPdf}</span>
              </a>
            </div>
          </div>
        ) : (
          /* Clean Mobile Text E-Book Reader View */
          <div className="max-w-2xl mx-auto px-6 py-8 leading-relaxed">
            <div className="text-center mb-8 pb-6 border-b border-current/15">
              <h1 className="font-serif text-xl sm:text-2xl font-bold mb-2">{bookTitle}</h1>
              <p className="text-sm opacity-80">{t.author}: {authorName}</p>
              <div className="mt-3 inline-block text-xs px-2.5 py-0.5 rounded-[6px] bg-[#D97757]/12 text-[#D97757] border border-[#D97757]/25 font-medium">
                {getLocalizedCategory(book.category, t)} · {totalPages} {t.pages}
              </div>
            </div>

            <div className="prose max-w-none font-serif text-sm sm:text-base space-y-4">
              <p className="font-bold text-base">{t.aboutPost} (Page {currentPage})</p>
              <p>{descriptionText}</p>
              <p>{t.inspirationalQuote}</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Paging Control Bar */}
      <div className="px-4 py-2.5 bg-[#EAE8E1] dark:bg-[#262522] border-t border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] flex items-center justify-between shrink-0 text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="p-1.5 rounded-[8px] bg-[#F5F4EF] hover:bg-[#E0DDD5] dark:bg-[#1C1B19] dark:hover:bg-[#302E2A] disabled:opacity-40 text-[#1A1918] dark:text-[#F0EFEA] border border-[#E0DDD5] dark:border-[#363430] transition-all active:scale-[0.92]"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
          <span className="font-mono text-[#5C5A55] dark:text-[#A8A49B] font-medium">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="p-1.5 rounded-[8px] bg-[#F5F4EF] hover:bg-[#E0DDD5] dark:bg-[#1C1B19] dark:hover:bg-[#302E2A] disabled:opacity-40 text-[#1A1918] dark:text-[#F0EFEA] border border-[#E0DDD5] dark:border-[#363430] transition-all active:scale-[0.92]"
          >
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={book.pdf_url}
            download
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF {t.downloadPdf}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
