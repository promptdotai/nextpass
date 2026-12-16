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
  const [readerTheme, setReaderTheme] = useState<'dark' | 'sepia' | 'light'>('dark');
  const [viewMode, setViewMode] = useState<'iframe' | 'text'>('iframe');

  if (!isOpen || !book) return null;

  const totalPages = book.pdf_pages || book.pages || 100;
  const authorName = book.author || t.author;
  const bookTitle = getPostTitle(book as any, currentLang) || book.title;
  const descriptionText = getPostExcerpt(book as any, currentLang) || book.excerpt || book.description || '';

  const themeClasses = {
    dark: 'bg-[#0B1120] text-slate-100',
    sepia: 'bg-[#fbf0d9] text-[#433422]',
    light: 'bg-white text-slate-900',
  };

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(180, Math.max(70, prev + delta)));
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
      {/* Top Reader Navigation Bar */}
      <div className="flex items-center justify-between px-3 py-2.5 bg-[#151F32] border-b border-slate-800/80 text-white shrink-0 shadow-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all active:scale-[0.92]"
            title={t.close}
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-semibold truncate max-w-[200px] sm:max-w-md">
              {bookTitle}
            </h2>
            <p className="text-[10px] text-slate-400 truncate">
              {authorName} · {totalPages} {t.pages}
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Bookmark Button */}
          <button
            onClick={onToggleBookmark}
            className={`p-1.5 rounded-lg transition-colors ${
              isBookmarked ? 'text-rose-500 bg-rose-950/40' : 'text-slate-400 hover:text-white'
            }`}
            title={isBookmarked ? t.bookmarked : t.bookmark}
          >
            <Heart className={`w-4 h-4 ${isBookmarked ? 'fill-rose-500' : ''}`} />
          </button>

          {/* Reader Theme switcher */}
          <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700">
            <button
              onClick={() => setReaderTheme('dark')}
              className={`w-6 h-6 rounded text-[10px] font-bold ${
                readerTheme === 'dark' ? 'bg-slate-950 text-blue-400 shadow' : 'text-slate-400'
              }`}
              title="Dark"
            >
              D
            </button>
            <button
              onClick={() => setReaderTheme('sepia')}
              className={`w-6 h-6 rounded text-[10px] font-bold ${
                readerTheme === 'sepia' ? 'bg-[#fbf0d9] text-[#433422] shadow' : 'text-slate-400'
              }`}
              title="Sepia"
            >
              S
            </button>
            <button
              onClick={() => setReaderTheme('light')}
              className={`w-6 h-6 rounded text-[10px] font-bold ${
                readerTheme === 'light' ? 'bg-white text-slate-900 shadow' : 'text-slate-400'
              }`}
              title="Light"
            >
              L
            </button>
          </div>

          {/* Mode switch */}
          <button
            onClick={() => setViewMode(viewMode === 'iframe' ? 'text' : 'iframe')}
            className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>{viewMode === 'iframe' ? 'Clean Reader' : 'PDF View'}</span>
          </button>

          {/* Zoom controls */}
          <div className="hidden md:flex items-center bg-slate-800 rounded-lg border border-slate-700">
            <button
              onClick={() => handleZoom(-15)}
              className="p-1.5 text-slate-300 hover:text-white"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono px-1 text-slate-300">
              {zoomLevel}%
            </span>
            <button
              onClick={() => handleZoom(15)}
              className="p-1.5 text-slate-300 hover:text-white"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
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
            <div className="absolute bottom-16 right-4 rtl:left-4 rtl:right-auto z-20 flex items-center gap-2 bg-slate-900/90 text-white px-3 py-1.5 rounded-xl border border-slate-700 shadow-xl backdrop-blur-sm">
              <button
                onClick={() => setViewMode('text')}
                className="text-xs text-blue-400 hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.readInApp}</span>
              </button>
              <span className="text-slate-600">|</span>
              <a
                href={book.pdf_url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-slate-300 hover:text-white flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>PDF {t.downloadPdf}</span>
              </a>
            </div>
          </div>
        ) : (
          /* Clean Mobile Text E-Book Reader View */
          <div className="max-w-2xl mx-auto px-6 py-8 leading-relaxed">
            <div className="text-center mb-8 pb-6 border-b border-current/10">
              <h1 className="text-xl sm:text-2xl font-bold mb-2">{bookTitle}</h1>
              <p className="text-sm opacity-80">{t.author}: {authorName}</p>
              <div className="mt-3 inline-block text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium">
                {getLocalizedCategory(book.category, t)} · {totalPages} {t.pages}
              </div>
            </div>

            <div className="prose max-w-none text-sm sm:text-base space-y-4">
              <p className="font-semibold text-base">{t.aboutPost} (Page {currentPage})</p>
              <p>{descriptionText}</p>
              <p>{t.inspirationalQuote}</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Paging Control Bar */}
      <div className="px-4 py-2.5 bg-[#151F32] border-t border-slate-800/80 text-white flex items-center justify-between shrink-0 text-xs shadow-lg">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 disabled:opacity-40 text-slate-300 transition-all active:scale-[0.92]"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
          <span className="font-mono text-slate-300 font-medium">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 disabled:opacity-40 text-slate-300 transition-all active:scale-[0.92]"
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
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF {t.downloadPdf}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
