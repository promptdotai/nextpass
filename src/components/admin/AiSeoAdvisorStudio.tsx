import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Copy,
  Check,
  ArrowRight,
  TrendingUp,
  Hash,
  Send,
  Image as ImageIcon,
  BookOpen,
  Globe,
  Zap,
  CheckCircle2,
  FileText,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import {
  generateAiSeoPlan,
  AiSeoAdvisorResult,
  ViralTitleOption,
} from '../../services/geminiAdvisorService';
import { CATEGORIES_LIST } from '../../data/initialData';
import { TranslationDictionary } from '../../types';

interface AiSeoAdvisorStudioProps {
  t: TranslationDictionary;
  onSendToEditor: (data: {
    title: string;
    category: string;
    excerpt: string;
    content: string;
  }) => void;
}

export const AiSeoAdvisorStudio: React.FC<AiSeoAdvisorStudioProps> = ({ t, onSendToEditor }) => {
  const [seedTopic, setSeedTopic] = useState('');
  const [targetLang, setTargetLang] = useState<'en' | 'am'>('en');
  const [niche, setNiche] = useState('business_finance');
  const [tone, setTone] = useState('High-CTR Viral Editorial');

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AiSeoAdvisorResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedTitle, setSelectedTitle] = useState<string>('');

  const quickSeeds = [
    { title: 'Telebirr SuperApp 2027 Micro-Loans & Digital Finance', lang: 'en', cat: 'business_finance' },
    { title: 'የቴሌብር አዲሱ የብድርና ቁጠባ አጠቃቀም መመሪያ 2027', lang: 'am', cat: 'business_finance' },
    { title: 'Claude 3.7 Sonnet vs DeepSeek V3: Ultimate Benchmark', lang: 'en', cat: 'ai_tools' },
    { title: 'በAI ተጠቅመው በየቀኑ በኢትዮጵያ ገንዘብ የሚያገኙባቸው 5 መንገዶች', lang: 'am', cat: 'productivity' },
    { title: 'Ethiopian Fintech Regulatory Sandbox & Startup Playbook', lang: 'en', cat: 'startup_guides' },
  ];

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!seedTopic.trim()) return;

    setIsLoading(true);
    try {
      const plan = await generateAiSeoPlan({
        seedTopic,
        language: targetLang,
        niche,
        tone,
      });
      setResult(plan);
      if (plan.titles.length > 0) {
        setSelectedTitle(plan.titles[0].title);
      }
    } catch (err) {
      console.warn('AI Advisor generation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSendToEditorClick = () => {
    if (!result) return;
    const finalTitle = selectedTitle || result.titles[0]?.title || result.seedTopic;
    const finalContent = result.structuredOutline.markdownOutline;
    const finalExcerpt = result.structuredOutline.suggestedExcerpt;

    onSendToEditor({
      title: finalTitle,
      category: niche,
      excerpt: finalExcerpt,
      content: finalContent,
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-[#E0DDD5] dark:border-[#363430]">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-[6px] bg-[#D97757] text-white flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <h2 className="font-serif font-bold text-xl sm:text-2xl tracking-tight text-[#1A1918] dark:text-[#F0EFEA]">
              AI Viral SEO &amp; Content Advisor Studio
            </h2>
          </div>
          <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-1">
            Plan top-ranking, high-CPM articles in English and Amharic with curiosity-scored titles, search queries, Telegram broadcasts, and ready-to-publish outlines.
          </p>
        </div>

        <div className="px-3 py-1 rounded-[8px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1.5 shrink-0">
          <Zap className="w-3.5 h-3.5" />
          <span>Gemini &amp; Algorithmic Engine Ready</span>
        </div>
      </div>

      {/* 2. Topic Input & Generation Controls */}
      <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] space-y-4">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
              Seed Topic, Keyword, or App Name *
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-[#5C5A55]" />
                <input
                  type="text"
                  value={seedTopic}
                  onChange={(e) => setSeedTopic(e.target.value)}
                  placeholder="e.g. Telebirr SuperApp 2027 or በAI ገንዘብ ማግኘት..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-xs text-[#1A1918] dark:text-[#F0EFEA] placeholder-[#5C5A55] focus:outline-none focus:border-[#D97757]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || !seedTopic.trim()}
                className="px-5 py-2.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] active:scale-95 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 shrink-0"
              >
                {isLoading ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Analyzing Keywords...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Viral SEO Plan</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Preset Seeds */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
              Quick Inspiration Seeds:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickSeeds.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSeedTopic(s.title);
                    setTargetLang(s.lang as 'en' | 'am');
                    setNiche(s.cat);
                  }}
                  className="px-2.5 py-1 rounded-[6px] text-[11px] font-medium bg-[#F5F4EF] dark:bg-[#1C1B19] hover:border-[#D97757] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] transition-colors truncate max-w-xs"
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>

          {/* Target Parameters: Language & Niche */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E0DDD5]/60 dark:border-[#363430]/60 text-xs">
            {/* Language Selector */}
            <div>
              <label className="block font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                Target Language
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setTargetLang('en')}
                  className={`py-1.5 px-2.5 rounded-[6px] border font-semibold transition-all ${
                    targetLang === 'en'
                      ? 'bg-[#D97757] text-white border-[#D97757]'
                      : 'bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#5C5A55] dark:text-[#A8A49B] border-[#E0DDD5] dark:border-[#363430]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setTargetLang('am')}
                  className={`py-1.5 px-2.5 rounded-[6px] border font-semibold transition-all ${
                    targetLang === 'am'
                      ? 'bg-[#D97757] text-white border-[#D97757]'
                      : 'bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#5C5A55] dark:text-[#A8A49B] border-[#E0DDD5] dark:border-[#363430]'
                  }`}
                >
                  አማርኛ (Amharic)
                </button>
              </div>
            </div>

            {/* Content Niche */}
            <div>
              <label className="block font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                Content Niche
              </label>
              <select
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="w-full px-3 py-1.5 rounded-[6px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
              >
                {CATEGORIES_LIST.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.amName} ({c.nameKey.replace('cat', '')})
                  </option>
                ))}
              </select>
            </div>

            {/* Tone of Voice */}
            <div>
              <label className="block font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                Tone &amp; Audience
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3 py-1.5 rounded-[6px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
              >
                <option value="High-CTR Viral Editorial">High-CTR Viral Editorial</option>
                <option value="Executive Financial Deep-Dive">Executive Financial Deep-Dive</option>
                <option value="Beginner Friendly Tutorial">Beginner Friendly Tutorial</option>
                <option value="Telegram Community Blast">Telegram Community Blast</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      {/* 3. Output Panels */}
      {result && (
        <div className="space-y-5 animate-in slide-in-from-bottom-2 duration-200">
          {/* Section A: 5 High-CTR Viral Titles */}
          <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#D97757]" />
                  <span>A. 5 High-CTR Viral SEO Titles (&lt; 62 Characters)</span>
                </h3>
                <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                  Optimized for Google Discover, mobile SERP cutoffs, and Telegram broadcast clicks
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {result.titles.map((tItem, idx) => {
                const isSelected = selectedTitle === tItem.title;
                const isCopied = copiedKey === `title-${idx}`;

                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-[8px] border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      isSelected
                        ? 'bg-[#F5F4EF] dark:bg-[#1C1B19] border-[#D97757] shadow-xs'
                        : 'bg-[#F5F4EF]/60 dark:bg-[#1C1B19]/60 border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757]/40'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="font-mono font-bold text-xs text-[#D97757] mt-0.5">
                        #{idx + 1}
                      </span>
                      <div>
                        <span className="font-serif font-bold text-xs sm:text-sm text-[#1A1918] dark:text-[#F0EFEA] block">
                          {tItem.title}
                        </span>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                          <span className="font-mono">
                            {tItem.charCount} / 62 chars
                          </span>
                          <span>·</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            Score: {tItem.curiosityScore}/100
                          </span>
                          <span>·</span>
                          <span className="text-[#D97757] font-medium">
                            {tItem.intent}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                      <button
                        onClick={() => setSelectedTitle(tItem.title)}
                        className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold transition-all ${
                          isSelected
                            ? 'bg-[#D97757] text-white'
                            : 'bg-[#EAE8E1] dark:bg-[#262522] text-[#1A1918] dark:text-[#F0EFEA] hover:bg-[#D97757]/15 hover:text-[#D97757]'
                        }`}
                      >
                        {isSelected ? 'Selected' : 'Use Title'}
                      </button>

                      <button
                        onClick={() => handleCopyText(`title-${idx}`, tItem.title)}
                        className="p-1 rounded-[6px] text-[#5C5A55] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] transition-colors"
                        title="Copy Title"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section B: High-Volume Search Keywords & Long-Tail Questions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Keywords */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
              <h4 className="font-serif font-bold text-sm text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-1.5 mb-2">
                <Search className="w-4 h-4 text-[#D97757]" />
                <span>B1. High-Volume Search Keywords</span>
              </h4>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {result.keywords.map((kw, i) => (
                  <button
                    key={i}
                    onClick={() => handleCopyText(`kw-${i}`, kw)}
                    className="px-2 py-1 rounded-[6px] text-[11px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] text-[#1A1918] dark:text-[#F0EFEA] font-medium transition-colors flex items-center gap-1"
                    title="Click to copy keyword"
                  >
                    <span>{kw}</span>
                    {copiedKey === `kw-${i}` ? (
                      <Check className="w-2.5 h-2.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-2.5 h-2.5 text-[#5C5A55]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Long-Tail Questions */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
              <h4 className="font-serif font-bold text-sm text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-1.5 mb-2">
                <HelpCircle className="w-4 h-4 text-[#D97757]" />
                <span>B2. Long-Tail Search Questions (Google FAQ)</span>
              </h4>
              <div className="space-y-1.5 mt-2 text-xs">
                {result.longTailQuestions.map((q, i) => (
                  <div
                    key={i}
                    className="p-2 rounded-[6px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] flex items-start justify-between gap-2"
                  >
                    <span className="leading-snug">{q}</span>
                    <button
                      onClick={() => handleCopyText(`q-${i}`, q)}
                      className="text-[#5C5A55] hover:text-[#D97757] shrink-0"
                      title="Copy Question"
                    >
                      {copiedKey === `q-${i}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section C: Social & Telegram Hashtags + Ready-to-Share Broadcast */}
          <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                <Send className="w-4 h-4 text-[#D97757]" />
                <span>C. Ready-to-Share Telegram Broadcast &amp; Viral Hashtags</span>
              </h3>
              <button
                onClick={() => handleCopyText('telegram-post', result.telegramPost)}
                className="px-2.5 py-1 rounded-[6px] bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all"
              >
                {copiedKey === 'telegram-post' ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy Telegram Post</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-3.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] font-sans text-xs whitespace-pre-wrap leading-relaxed text-[#1A1918] dark:text-[#F0EFEA]">
              {result.telegramPost}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                Hashtags:
              </span>
              {result.socialHashtags.map((tag, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-[6px] bg-[#D97757]/15 text-[#D97757] font-semibold text-[11px]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Section D: 16:9 Discover Thumbnail Image Prompt */}
          <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#D97757]" />
                <span>D. 16:9 Discover Thumbnail Image Prompt &amp; Filename</span>
              </h3>
              <button
                onClick={() => handleCopyText('thumb-prompt', result.thumbnailPrompt)}
                className="px-2.5 py-1 rounded-[6px] border border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757] text-[#1A1918] dark:text-[#F0EFEA] text-xs font-semibold flex items-center gap-1 transition-all"
              >
                {copiedKey === 'thumb-prompt' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3 text-[#D97757]" />}
                <span>Copy Prompt</span>
              </button>
            </div>

            <div className="p-3 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] text-xs text-[#1A1918] dark:text-[#F0EFEA] leading-relaxed">
              <span className="font-bold text-[#D97757]">Midjourney / Flux / Imagen Prompt: </span>
              {result.thumbnailPrompt}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
              <span className="font-semibold">Recommended SEO Image Filename:</span>
              <code className="text-[#D97757] font-mono">{result.seoImageFilename}</code>
            </div>
          </div>

          {/* Section E: Structured Blog Outline with "Send to Post Editor ↗" button */}
          <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#D97757]/40 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#D97757]" />
                  <span>E. Structured Blog Outline &amp; Excerpt</span>
                </h3>
                <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                  Pre-fills Title, Category, Excerpt, and formatted Outline directly into Content Studio
                </p>
              </div>

              <button
                onClick={handleSendToEditorClick}
                className="px-4 py-2.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm shrink-0"
              >
                <span>Send to Post Editor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] space-y-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#D97757] tracking-wider block">
                  Suggested Excerpt (160 Characters)
                </span>
                <p className="text-xs text-[#1A1918] dark:text-[#F0EFEA] mt-1 leading-relaxed">
                  {result.structuredOutline.suggestedExcerpt}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E0DDD5] dark:border-[#363430]">
                <span className="text-[10px] uppercase font-bold text-[#5C5A55] dark:text-[#A8A49B] tracking-wider block mb-1">
                  Markdown Outline Preview
                </span>
                <pre className="p-3 rounded-[6px] bg-[#EAE8E1] dark:bg-[#262522] text-[#1A1918] dark:text-[#F0EFEA] font-mono text-[11px] whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-56">
                  {result.structuredOutline.markdownOutline}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
