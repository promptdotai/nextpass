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
  DollarSign,
  Percent,
  Sliders,
  Check,
  Edit2,
  Share2,
  ExternalLink,
  ShieldCheck,
  MousePointerClick,
  Eye,
} from 'lucide-react';
import {
  fetchAnalyticsSummary,
  AnalyticsSummary,
  AnalyticsTimeRange,
  formatDuration,
  getBenchmarkCPM,
  saveBenchmarkCPM,
  DEFAULT_BENCHMARK_CPM,
} from '../../services/analyticsService';
import { TranslationDictionary } from '../../types';

interface AnalyticsDashboardProps {
  t: TranslationDictionary;
  onViewPost?: (postId: string) => void;
  onNavigateToReferrals?: () => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  t,
  onViewPost,
  onNavigateToReferrals,
}) => {
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>('7days');
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());

  // Editable Benchmark CPM state
  const [benchmarkCpm, setBenchmarkCpm] = useState<number>(() => getBenchmarkCPM());
  const [isEditingCpm, setIsEditingCpm] = useState<boolean>(false);
  const [cpmInput, setCpmInput] = useState<string>(() => getBenchmarkCPM().toFixed(2));

  const [hoveredDataPoint, setHoveredDataPoint] = useState<{
    label: string;
    humanViews: number;
    botCrawls: number;
    total: number;
    revenue: number;
  } | null>(null);

  const loadData = async (
    range: AnalyticsTimeRange,
    isManualRefresh = false,
    customCpm?: number
  ) => {
    if (isManualRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const activeCpm = typeof customCpm === 'number' ? customCpm : benchmarkCpm;
      const data = await fetchAnalyticsSummary(range, activeCpm);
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
    loadData(timeRange, false, benchmarkCpm);
  }, [timeRange, benchmarkCpm]);

  const handleSaveCpm = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const parsed = parseFloat(cpmInput);
    if (!isNaN(parsed) && parsed >= 0) {
      setBenchmarkCpm(parsed);
      saveBenchmarkCPM(parsed);
      setIsEditingCpm(false);
      loadData(timeRange, false, parsed);
    }
  };

  const timeRangeOptions: { id: AnalyticsTimeRange; label: string }[] = [
    { id: 'today', label: 'Today (24h)' },
    { id: '7days', label: 'Last 7 Days' },
    { id: '30days', label: 'Last 30 Days' },
    { id: 'all', label: 'All Time' },
  ];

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
      {/* 1. Header Row: Title, Benchmark CPM Control, Time-Range Switcher & Refresh */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E0DDD5] dark:border-[#363430]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97757] animate-pulse" />
            <h2 className="font-serif font-bold text-xl sm:text-2xl tracking-tight text-[#1A1918] dark:text-[#F0EFEA]">
              Real-Time Analytics &amp; Ad Monetization Board
            </h2>
          </div>
          <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-1">
            YouTube Studio-grade CTR, CPM, and RPM metrics backed by Supabase <code className="px-1.5 py-0.5 rounded bg-[#EAE8E1] dark:bg-[#262522] text-[#D97757] font-mono text-[11px]">page_analytics</code>
          </p>
        </div>

        {/* Controls: Benchmark CPM & Time Range */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Benchmark CPM Controller */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-xs">
            <DollarSign className="w-3.5 h-3.5 text-[#D97757]" />
            <span className="font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
              Benchmark CPM:
            </span>
            {isEditingCpm ? (
              <form onSubmit={handleSaveCpm} className="flex items-center gap-1">
                <span className="font-mono text-[#D97757]">$</span>
                <input
                  type="number"
                  step="0.10"
                  min="0"
                  value={cpmInput}
                  onChange={(e) => setCpmInput(e.target.value)}
                  className="w-16 px-1.5 py-0.5 rounded bg-[#F5F4EF] dark:bg-[#1C1B19] text-xs font-mono font-bold text-[#1A1918] dark:text-[#F0EFEA] border border-[#D97757] focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="p-1 rounded bg-[#D97757] text-white hover:bg-[#C66647]"
                  title="Apply CPM"
                >
                  <Check className="w-3 h-3" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-[#D97757]">
                  ${benchmarkCpm.toFixed(2)}
                </span>
                <button
                  onClick={() => setIsEditingCpm(true)}
                  className="text-[#5C5A55] hover:text-[#D97757] transition-colors"
                  title="Edit Benchmark CPM"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Time-Range Selector */}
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

          {/* Refresh Button */}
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
          {/* 2. Top Monetization & Audience KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Card 1: Human Readers & Unique Visitors */}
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
                <span>Unique Readers:</span>
                <span className="font-bold text-[#1A1918] dark:text-[#F0EFEA]">
                  {summary.uniqueVisitors.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Card 2: Ad Engagement & CTR % */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] relative overflow-hidden group hover:border-[#D97757]/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  Ad Click-Through Rate (CTR)
                </span>
                <div className="w-7 h-7 rounded-[7px] bg-[#D97757]/15 flex items-center justify-center text-[#D97757]">
                  <Percent className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-bold text-2xl sm:text-3xl text-[#1A1918] dark:text-[#F0EFEA] tracking-tight">
                  {summary.ctrPercentage}%
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  {summary.totalClicks} clicks
                </span>
              </div>
              <div className="mt-2 pt-2 border-t border-[#E0DDD5]/60 dark:border-[#363430]/60 flex items-center justify-between text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                <span>Ad Impressions:</span>
                <span className="font-bold text-[#1A1918] dark:text-[#F0EFEA]">
                  {summary.totalImpressions.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Card 3: Est. Revenue & RPM */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] relative overflow-hidden group hover:border-[#D97757]/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  Estimated Revenue &amp; RPM
                </span>
                <div className="w-7 h-7 rounded-[7px] bg-[#D97757]/15 flex items-center justify-center text-[#D97757]">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-bold text-2xl sm:text-3xl text-[#D97757] tracking-tight font-mono">
                  ${summary.estimatedRevenue.toFixed(2)}
                </span>
                <span className="text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  total est.
                </span>
              </div>
              <div className="mt-2 pt-2 border-t border-[#E0DDD5]/60 dark:border-[#363430]/60 flex items-center justify-between text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                <span>Effective RPM:</span>
                <span className="font-bold font-mono text-[#1A1918] dark:text-[#F0EFEA]">
                  ${summary.effectiveRpm.toFixed(2)} / 1K views
                </span>
              </div>
            </div>

            {/* Card 4: Reading Watch Time & Platform Split */}
            <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] relative overflow-hidden group hover:border-[#D97757]/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  Avg. Read Time &amp; Split
                </span>
                <div className="w-7 h-7 rounded-[7px] bg-[#D97757]/15 flex items-center justify-center text-[#D97757]">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif font-bold text-2xl sm:text-3xl text-[#1A1918] dark:text-[#F0EFEA] tracking-tight">
                  {formatDuration(summary.avgReadDurationSec)}
                </span>
                <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
                  {summary.platformSplit.android_app.percentage}% APK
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

          {/* 3. Traffic & Revenue Over Time Visual Chart */}
          <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#D97757]" />
                  <span>Traffic &amp; Monetization Timeline (Human vs. Bot Crawls)</span>
                </h3>
                <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                  Hover over bars to inspect daily human pageviews, crawler sessions, and calculated revenue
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
                  <span className="text-[#5C5A55] dark:text-[#A8A49B]">Search &amp; Social Bots</span>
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
                  <span className="font-mono font-bold text-emerald-400">
                    Est. ${hoveredDataPoint.revenue.toFixed(2)}
                  </span>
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
                      <div className="w-full max-w-[28px] flex flex-col justify-end rounded-t-[4px] overflow-hidden transition-transform group-hover:scale-y-[1.03] origin-bottom">
                        {item.botCrawls > 0 && (
                          <div
                            style={{ height: `${botHeight}%` }}
                            className="w-full bg-[#5C5A55] hover:bg-[#4a4945] transition-colors"
                          />
                        )}
                        {item.humanViews > 0 && (
                          <div
                            style={{ height: `${humanHeight}%` }}
                            className="w-full bg-[#D97757] hover:bg-[#C66647] transition-colors"
                          />
                        )}
                      </div>

                      <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] mt-2 truncate w-full text-center">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. Top 10 Posts with Views, CTR %, and Est. RPM */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left 2 Cols: Top 10 Performing Posts Leaderboard */}
            <div className="lg:col-span-2 p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#D97757]" />
                  <span>Top Performing Content &amp; Post RPM</span>
                </h3>
                <span className="text-xs text-[#5C5A55] dark:text-[#A8A49B]">
                  Ranked by views &amp; CTR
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
                        <th className="py-2 px-3 text-right">CTR %</th>
                        <th className="py-2 px-3 text-right">Est. RPM</th>
                        <th className="py-2 pl-3 text-right">Revenue</th>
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
                            <td className="py-2.5 px-3 max-w-[200px] sm:max-w-xs">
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
                            <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                              {post.ctr_percentage}%
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                              ${post.estimated_rpm.toFixed(2)}
                            </td>
                            <td className="py-2.5 pl-3 text-right font-mono font-bold text-[#D97757]">
                              ${post.estimated_revenue.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Right Col: Bot Breakdown Card */}
            <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430] flex flex-col justify-between">
              <div>
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2 mb-1">
                  <Bot className="w-4 h-4 text-[#D97757]" />
                  <span>Search &amp; Social Bot Breakdown</span>
                </h3>
                <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mb-4">
                  Crawlers accessing server-rendered edge HTML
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
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-[#E0DDD5] dark:border-[#363430] flex items-center gap-2 text-[11px] text-[#5C5A55] dark:text-[#A8A49B]">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Edge Bot pre-rendering active on <code className="font-mono text-[#D97757]">/post/*</code> and <code className="font-mono text-[#D97757]">/sitemap.xml</code>.</span>
              </div>
            </div>
          </div>

          {/* 5. Partner Referral Attribution Snapshot */}
          <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-[#D97757]" />
                  <span>Referral Partners Attribution Breakdown</span>
                </h3>
                <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">
                  Visits and ad revenue credited via persistent <code className="font-mono text-[#D97757]">?ref=&lt;code&gt;</code> sessions
                </p>
              </div>

              {onNavigateToReferrals && (
                <button
                  onClick={onNavigateToReferrals}
                  className="px-3 py-1.5 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all"
                >
                  <span>Manage All Links</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#5C5A55] dark:text-[#A8A49B] font-semibold border-b border-[#E0DDD5] dark:border-[#363430]">
                    <th className="py-2 pr-3">Partner / Campaign</th>
                    <th className="py-2 px-3">Ref Code</th>
                    <th className="py-2 px-3 text-right">Human Visits</th>
                    <th className="py-2 px-3 text-right">Avg Read</th>
                    <th className="py-2 px-3 text-right">CTR %</th>
                    <th className="py-2 pl-3 text-right">Est. Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0DDD5]/40 dark:divide-[#363430]/40">
                  {summary.referralBreakdown.map((r, i) => (
                    <tr key={i} className="hover:bg-[#F5F4EF]/50 dark:hover:bg-[#1C1B19]/50 transition-colors">
                      <td className="py-2.5 pr-3 font-medium text-[#1A1918] dark:text-[#F0EFEA]">
                        {r.partner_name}
                      </td>
                      <td className="py-2.5 px-3">
                        <code className="px-1.5 py-0.5 rounded bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#D97757] font-mono text-[10px] border border-[#E0DDD5] dark:border-[#363430]">
                          ?ref={r.ref_code}
                        </code>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[#1A1918] dark:text-[#F0EFEA]">
                        {r.human_readers.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                        {formatDuration(r.avg_read_sec)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-emerald-600 dark:text-emerald-400">
                        {r.ctr_percentage}%
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono font-bold text-[#D97757]">
                        ${r.estimated_revenue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 6. Live Activity Stream (Latest 15 Visits) */}
          <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA]">
                  Live Stream: Recent 15 Visits &amp; Ad Activity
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
                    <th className="py-2 pr-3">Visitor Type</th>
                    <th className="py-2 px-3">Platform</th>
                    <th className="py-2 px-3">Destination / Title</th>
                    <th className="py-2 px-3">Referral Partner</th>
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

                        <td className="py-2.5 px-3">
                          {act.referral_code ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-bold">
                              ref: {act.referral_code}
                            </span>
                          ) : (
                            <span className="text-[#5C5A55] dark:text-[#A8A49B] text-[11px]">Direct</span>
                          )}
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
