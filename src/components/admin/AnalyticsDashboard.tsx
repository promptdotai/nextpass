import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Bot,
  Clock,
  Smartphone,
  Globe,
  TrendingUp,
  RefreshCw,
  BarChart3,
  Eye,
  Activity,
  Laptop,
  Tablet,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Layers,
} from 'lucide-react';
import {
  fetchAnalyticsSummary,
  AnalyticsSummary,
  AnalyticsTimeRange,
  formatDuration,
  PageAnalyticsRecord,
} from '../../services/analyticsService';
import { TranslationDictionary } from '../../types';

interface AnalyticsDashboardProps {
  t: TranslationDictionary;
  onViewPost?: (postId: string) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ t, onViewPost }) => {
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>('7days');
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());
  const [hoveredDataPoint, setHoveredDataPoint] = useState<{
    label: string;
    humanViews: number;
    botCrawls: number;
    total: number;
  } | null>(null);

  const loadData = async (range: AnalyticsTimeRange, isManualRefresh = false) => {
    if (isManualRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const data = await fetchAnalyticsSummary(range);
      setSummary(data);
      setLastRefreshedAt(new Date());
    } catch (err) {
      console.warn('Failed to load analytics summary:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(timeRange);
  }, [timeRange]);

  const timeRangeOptions: { id: AnalyticsTimeRange; label: string }[] = [
    { id: 'today', label: 'Today (24h)' },
    { id: '7days', label: 'Last 7 Days' },
    { id: '30days', label: 'Last 30 Days' },
    { id: 'all', label: 'All Time' },
  ];

  // Maximum value for scaling timeline chart
  const maxTimelineValue = useMemo(() => {
    if (!summary || summary.trafficTimeline.length === 0) return 10;
    const maxVal = Math.max(...summary.trafficTimeline.map((item) => item.total));
    return maxVal > 0 ? maxVal : 10;
  }, [summary]);

  const maxPostViews = useMemo(() => {
    if (!summary || summary.topPosts.length === 0) return 1;
    return Math.max(...summary.topPosts.map((p) => p.views));
  }, [summary]);

  const formatRelativeTime = (isoString: string) => {
    try {
      const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
      if (diff < 30) return 'Just now';
      if (diff < 60) return `${diff}s ago`;
      if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
      if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
      return `${Math.floor(diff / 86400)}d ago`;
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header Row: YouTube Studio Title, Time-Range Switcher & Refresh Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E0DDD5] dark:border-[#363430]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97757] animate-pulse" />
            <h2 className="font-serif font-bold text-xl sm:text-2xl tracking-tight text-[#1A1918] dark:text-[#F0EFEA]">
              Real-Time Audience & Bot Analytics
            </h2>
          </div>
          <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-1">
            YouTube Studio-inspired telemetry backed by Supabase <code className="px-1.5 py-0.5 rounded bg-[#EAE8E1] dark:bg-[#262522] text-[#D97757] font-mono text-[11px]">page_analytics</code>
          </p>
        </div>

        {/* Time-Range Selector & Refresh Button */}
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <div className="flex items-center p-1 rounded-[10px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] shrink-0">
            {timeRangeOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setTimeRange(opt.id)}
                className={`px-3 py-1.5 rounded-[7px] text-xs font-semibold transition-all ${
                  timeRange === opt.id
                    ? 'bg-[#D97757] text-white shadow-xs'
                    : 'text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => loadData(timeRange, true)}
            disabled={isRefreshing}
            className="p-2 rounded-[10px] bg-[#EAE8E1] dark:bg-[#262522] hover:bg-[#E0DDD5] dark:hover:bg-[#363430] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] transition-colors active:scale-95 shrink-0"
            title="Refresh Live Data"
          >
            <RefreshCw className={`w-4 h-4 text-[#D97757] ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {isLoading && !summary ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#D97757] animate-spin" />
          <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B]">Aggregating live telemetry...</p>
        </div>
      ) : summary ? (
        <>
          {/* 2. Top 4 KPI Summary Cards (YouTube Studio Style) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Card 1: Human Views & Unique Visitors */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] relative overflow-hidden group hover:border-[#D97757]/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  Human Readers
                </span>
                <div className="w-7 h-7 rounded-[7px] bg-[#D97757]/15 flex items-center justify-center text-[#D97757]">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-bold text-2xl sm:text-3xl text-[#1A1918] dark:text-[#F0EFEA] tracking-tight">
                  {summary.humanViews.toLocaleString()}
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  +{Math.round((summary.humanViews / (summary.totalViews || 1)) * 100)}%
                </span>
              </div>
              <div className="mt-2 pt-2 border-t border-[#E0DDD5]/60 dark:border-[#363430]/60 flex items-center justify-between text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                <span>Unique Visitors:</span>
                <span className="font-bold text-[#1A1918] dark:text-[#F0EFEA]">
                  {summary.uniqueVisitors.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Card 2: Search Engine & Social Bot Crawls */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] relative overflow-hidden group hover:border-[#D97757]/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  Search & Social Bots
                </span>
                <div className="w-7 h-7 rounded-[7px] bg-[#5C5A55]/15 dark:bg-[#A8A49B]/15 flex items-center justify-center text-[#5C5A55] dark:text-[#A8A49B]">
                  <Bot className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-bold text-2xl sm:text-3xl text-[#1A1918] dark:text-[#F0EFEA] tracking-tight">
                  {summary.botCrawls.toLocaleString()}
                </span>
                <span className="text-[11px] font-semibold text-[#D97757]">
                  {Math.round((summary.botCrawls / (summary.totalViews || 1)) * 100)}% crawls
                </span>
              </div>
              <div className="mt-2 pt-2 border-t border-[#E0DDD5]/60 dark:border-[#363430]/60 flex items-center justify-between text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                <span>Top Bot:</span>
                <span className="font-bold text-[#1A1918] dark:text-[#F0EFEA]">
                  {summary.botBreakdown[0]?.name || 'Googlebot'}
                </span>
              </div>
            </div>

            {/* Card 3: Average Read Duration (YouTube Watch Time) */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] relative overflow-hidden group hover:border-[#D97757]/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  Avg. Read Duration
                </span>
                <div className="w-7 h-7 rounded-[7px] bg-[#D97757]/15 flex items-center justify-center text-[#D97757]">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-bold text-2xl sm:text-3xl text-[#1A1918] dark:text-[#F0EFEA] tracking-tight">
                  {formatDuration(summary.avgReadDurationSec)}
                </span>
                <span className="text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  per reader
                </span>
              </div>
              <div className="mt-2 pt-2 border-t border-[#E0DDD5]/60 dark:border-[#363430]/60 flex items-center justify-between text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                <span>Audience Retention:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {summary.avgReadDurationSec > 60 ? 'High' : 'Healthy'}
                </span>
              </div>
            </div>

            {/* Card 4: Platform Split (Web vs Android APK) */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] relative overflow-hidden group hover:border-[#D97757]/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  Platform Split
                </span>
                <div className="w-7 h-7 rounded-[7px] bg-[#D97757]/15 flex items-center justify-center text-[#D97757]">
                  <Smartphone className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-bold text-xl sm:text-2xl text-[#1A1918] dark:text-[#F0EFEA] tracking-tight">
                  {summary.platformSplit.android_app.percentage}% APK
                </span>
                <span className="text-xs text-[#5C5A55] dark:text-[#A8A49B]">
                  / {summary.platformSplit.web.percentage}% Web
                </span>
              </div>
              <div className="mt-2 pt-2 border-t border-[#E0DDD5]/60 dark:border-[#363430]/60">
                <div className="w-full h-1.5 rounded-full bg-[#E0DDD5] dark:bg-[#363430] overflow-hidden flex">
                  <div
                    className="bg-[#D97757] h-full"
                    style={{ width: `${summary.platformSplit.android_app.percentage}%` }}
                    title={`Android APK: ${summary.platformSplit.android_app.count}`}
                  />
                  <div
                    className="bg-[#5C5A55] h-full"
                    style={{ width: `${summary.platformSplit.web.percentage}%` }}
                    title={`Web: ${summary.platformSplit.web.count}`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Traffic Over Time Visual Chart (Human vs Bot Crawls) */}
          <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#D97757]" />
                  <span>Traffic Timeline: Human Visitors vs. Bot Crawls</span>
                </h3>
                <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                  Hover over bars to inspect detailed daily traffic distribution
                </p>
              </div>

              {/* Chart Legend */}
              <div className="flex items-center gap-4 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-[3px] bg-[#D97757]" />
                  <span className="text-[#1A1918] dark:text-[#F0EFEA]">Human Readers</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-[3px] bg-[#5C5A55]" />
                  <span className="text-[#5C5A55] dark:text-[#A8A49B]">Search Bots</span>
                </div>
              </div>
            </div>

            {/* Interactive SVG Bar Chart Container */}
            <div className="relative pt-6 pb-2">
              {hoveredDataPoint && (
                <div className="absolute top-0 right-4 px-3 py-1.5 rounded-[8px] bg-[#1C1B19] text-[#F0EFEA] text-xs shadow-md border border-[#363430] flex items-center gap-3 z-10 animate-in fade-in duration-100">
                  <span className="font-bold text-[#D97757]">{hoveredDataPoint.label}:</span>
                  <span>Human: {hoveredDataPoint.humanViews}</span>
                  <span>Bots: {hoveredDataPoint.botCrawls}</span>
                  <span className="font-bold">Total: {hoveredDataPoint.total}</span>
                </div>
              )}

              <div className="h-44 sm:h-52 flex items-end gap-1.5 sm:gap-3 w-full border-b border-[#E0DDD5] dark:border-[#363430] pb-1">
                {summary.trafficTimeline.map((item, idx) => {
                  const humanHeight = (item.humanViews / maxTimelineValue) * 100;
                  const botHeight = (item.botCrawls / maxTimelineValue) * 100;

                  return (
                    <div
                      key={idx}
                      onMouseEnter={() => setHoveredDataPoint(item)}
                      onMouseLeave={() => setHoveredDataPoint(null)}
                      className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer relative"
                    >
                      {/* Stacked Bar Container */}
                      <div className="w-full max-w-[28px] flex flex-col justify-end rounded-t-[4px] overflow-hidden transition-transform group-hover:scale-y-[1.03] origin-bottom">
                        {/* Bot portion */}
                        {item.botCrawls > 0 && (
                          <div
                            style={{ height: `${botHeight}%` }}
                            className="w-full bg-[#5C5A55] hover:bg-[#4a4945] transition-colors"
                          />
                        )}
                        {/* Human portion */}
                        {item.humanViews > 0 && (
                          <div
                            style={{ height: `${humanHeight}%` }}
                            className="w-full bg-[#D97757] hover:bg-[#C66647] transition-colors"
                          />
                        )}
                      </div>

                      {/* X-axis Label */}
                      <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mt-2 truncate w-full text-center">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. Two-Column Midsection: Top 10 Posts & Bot Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left 2 Columns: Top 10 Performing Posts Leaderboard */}
            <div className="lg:col-span-2 p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#D97757]" />
                  <span>Top Performing Content</span>
                </h3>
                <span className="text-xs text-[#5C5A55] dark:text-[#A8A49B]">
                  Ranked by human pageviews
                </span>
              </div>

              {summary.topPosts.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#5C5A55] dark:text-[#A8A49B]">
                  No post visits recorded in this time range.
                </div>
              ) : (
                <div className="divide-y divide-[#E0DDD5]/60 dark:divide-[#363430]/60 flex-1 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[#5C5A55] dark:text-[#A8A49B] font-semibold border-b border-[#E0DDD5] dark:border-[#363430]">
                        <th className="py-2 pr-3 w-8">#</th>
                        <th className="py-2 px-3">Article / Guide</th>
                        <th className="py-2 px-3 text-right">Views</th>
                        <th className="py-2 pl-3 text-right">Avg. Read</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E0DDD5]/40 dark:divide-[#363430]/40">
                      {summary.topPosts.map((post, idx) => {
                        const relativePercent = Math.round((post.views / maxPostViews) * 100);

                        return (
                          <tr
                            key={idx}
                            className="hover:bg-[#F5F4EF]/60 dark:hover:bg-[#1C1B19]/60 transition-colors group cursor-pointer"
                            onClick={() => onViewPost && onViewPost(post.post_id)}
                          >
                            <td className="py-2.5 pr-3 font-mono font-bold text-[#D97757]">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-3 max-w-[260px] sm:max-w-xs">
                              <span className="font-medium text-[#1A1918] dark:text-[#F0EFEA] block truncate group-hover:text-[#D97757] transition-colors">
                                {post.post_title}
                              </span>
                              <div className="w-full bg-[#E0DDD5] dark:bg-[#363430] h-1 rounded-full mt-1.5 overflow-hidden">
                                <div
                                  className="bg-[#D97757] h-full rounded-full"
                                  style={{ width: `${relativePercent}%` }}
                                />
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-[#1A1918] dark:text-[#F0EFEA]">
                              {post.views.toLocaleString()}
                            </td>
                            <td className="py-2.5 pl-3 text-right font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                              {formatDuration(post.avg_read_sec)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Right Column: Search & Social Bot Crawl Breakdown */}
            <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] flex flex-col justify-between">
              <div>
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2 mb-1">
                  <Bot className="w-4 h-4 text-[#D97757]" />
                  <span>Bot Crawl Breakdown</span>
                </h3>
                <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mb-4">
                  Search indexers and link preview spiders
                </p>

                <div className="space-y-3">
                  {summary.botBreakdown.map((bot, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#1A1918] dark:text-[#F0EFEA]">
                          {bot.name}
                        </span>
                        <span className="font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                          {bot.count} ({bot.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#E0DDD5] dark:bg-[#363430] h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#D97757] h-full rounded-full"
                          style={{ width: `${bot.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {summary.botBreakdown.length === 0 && (
                    <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] py-4 text-center">
                      No bot crawls recorded in this window.
                    </p>
                  )}
                </div>
              </div>

              {/* Bot Audit Status Footer */}
              <div className="mt-6 pt-3 border-t border-[#E0DDD5] dark:border-[#363430] flex items-center gap-2 text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Verified Cloudflare Edge Bot Pre-Rendering is active on <code className="font-mono text-[#D97757]">/post/*</code> and <code className="font-mono text-[#D97757]">/sitemap.xml</code>.</span>
              </div>
            </div>
          </div>

          {/* 5. Device & Language Breakdown Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Language Breakdown */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
              <h4 className="font-serif font-bold text-sm text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2 mb-3">
                <Globe className="w-4 h-4 text-[#D97757]" />
                <span>5-Language Readership</span>
              </h4>
              <div className="space-y-2.5">
                {summary.languageBreakdown.map((lang, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#1A1918] dark:text-[#F0EFEA] font-medium">
                        {lang.label}
                      </span>
                      <span className="font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                        {lang.count} views ({lang.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-[#E0DDD5] dark:bg-[#363430] h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#D97757] h-full rounded-full"
                        style={{ width: `${lang.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Device Breakdown */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
              <h4 className="font-serif font-bold text-sm text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2 mb-3">
                <Smartphone className="w-4 h-4 text-[#D97757]" />
                <span>Device Form Factors</span>
              </h4>
              <div className="space-y-3">
                {summary.deviceBreakdown.map((dev, idx) => {
                  const Icon =
                    dev.device === 'Mobile' ? Smartphone : dev.device === 'Tablet' ? Tablet : Laptop;

                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#1A1918] dark:text-[#F0EFEA] font-medium flex items-center gap-1.5">
                          <Icon className="w-3.5 h-3.5 text-[#5C5A55] dark:text-[#A8A49B]" />
                          <span>{dev.device}</span>
                        </span>
                        <span className="font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                          {dev.count} ({dev.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#E0DDD5] dark:bg-[#363430] h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#D97757] h-full rounded-full"
                          style={{ width: `${dev.percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 6. Live Realtime Activity Stream (Latest 15 Visits) */}
          <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA]">
                  Live Stream: Recent 15 Visits
                </h3>
              </div>
              <span className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                Updated {formatRelativeTime(lastRefreshedAt.toISOString())}
              </span>
            </div>

            <div className="divide-y divide-[#E0DDD5]/60 dark:divide-[#363430]/60 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#5C5A55] dark:text-[#A8A49B] font-semibold border-b border-[#E0DDD5] dark:border-[#363430]">
                    <th className="py-2 pr-3">Visitor</th>
                    <th className="py-2 px-3">Platform</th>
                    <th className="py-2 px-3">Destination / Path</th>
                    <th className="py-2 px-3 text-right">Read Duration</th>
                    <th className="py-2 pl-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0DDD5]/40 dark:divide-[#363430]/40">
                  {summary.recentActivity.map((act) => {
                    const isBot = act.visitor_type === 'bot';
                    const isAndroid = act.platform === 'android_app';

                    return (
                      <tr key={act.id} className="hover:bg-[#F5F4EF]/50 dark:hover:bg-[#1C1B19]/50 transition-colors">
                        <td className="py-2.5 pr-3">
                          {isBot ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#5C5A55]/15 text-[#5C5A55] dark:text-[#A8A49B] text-[11px] font-semibold">
                              <Bot className="w-3 h-3 text-[#D97757]" />
                              {act.bot_name || 'Bot Crawler'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#D97757]/15 text-[#D97757] text-[11px] font-semibold">
                              <Users className="w-3 h-3" />
                              Human Reader
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="inline-flex items-center gap-1 text-[#5C5A55] dark:text-[#A8A49B]">
                            {isAndroid ? (
                              <>
                                <Smartphone className="w-3.5 h-3.5 text-[#D97757]" />
                                <span>Android APK</span>
                              </>
                            ) : (
                              <>
                                <Globe className="w-3.5 h-3.5 text-[#5C5A55]" />
                                <span>Web Browser</span>
                              </>
                            )}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 max-w-xs truncate text-[#1A1918] dark:text-[#F0EFEA] font-medium">
                          {act.post_title || act.path}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                          {isBot ? '1s (Edge SSR)' : formatDuration(act.read_duration_sec)}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                          {formatRelativeTime(act.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};
