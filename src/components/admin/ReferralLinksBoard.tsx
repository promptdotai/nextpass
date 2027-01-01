import React, { useState, useEffect, useMemo } from 'react';
import {
  Link2,
  Plus,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  Sparkles,
  Bot,
  AlertCircle,
  X,
  Search,
} from 'lucide-react';
import {
  TrackingLink,
  fetchTrackingLinks,
  createTrackingLink,
  deleteTrackingLink,
  buildTrackingUrl,
} from '../../services/referralService';
import {
  fetchAnalyticsSummary,
  AnalyticsSummary,
  formatDuration,
} from '../../services/analyticsService';
import { PostItem, TranslationDictionary } from '../../types';

interface ReferralLinksBoardProps {
  posts: PostItem[];
  t: TranslationDictionary;
}

export const ReferralLinksBoard: React.FC<ReferralLinksBoardProps> = ({ posts, t }) => {
  const [links, setLinks] = useState<TrackingLink[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [partnerName, setPartnerName] = useState('');
  const [refCode, setRefCode] = useState('');
  const [targetType, setTargetType] = useState<'home' | 'post'>('home');
  const [selectedPostId, setSelectedPostId] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search / filter state
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [fetchedLinks, fetchedAnalytics] = await Promise.all([
        fetchTrackingLinks(),
        fetchAnalyticsSummary('all'),
      ]);
      setLinks(fetchedLinks);
      setAnalytics(fetchedAnalytics);
    } catch (err) {
      console.warn('Failed to load referral data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Map analytics per referral code
  const statsByCode = useMemo(() => {
    const map: Record<
      string,
      {
        visits: number;
        human: number;
        bot: number;
        readSec: number;
        clicks: number;
        impressions: number;
        revenue: number;
      }
    > = {};

    if (analytics?.referralBreakdown) {
      for (const item of analytics.referralBreakdown) {
        map[item.ref_code.toLowerCase()] = {
          visits: item.total_visits,
          human: item.human_readers,
          bot: item.bot_crawls,
          readSec: item.avg_read_sec,
          clicks: item.ad_clicks,
          impressions: item.ad_impressions,
          revenue: item.estimated_revenue,
        };
      }
    }
    return map;
  }, [analytics]);

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!partnerName.trim()) {
      setFormError('Partner or Channel name is required.');
      return;
    }

    const cleanRef = refCode.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!cleanRef || cleanRef.length < 2) {
      setFormError('Referral code must be at least 2 alphanumeric characters.');
      return;
    }

    // Check duplicate
    if (links.some((l) => l.ref_code.toLowerCase() === cleanRef)) {
      setFormError(`Referral code "${cleanRef}" is already in use.`);
      return;
    }

    let targetPath = '/';
    if (targetType === 'post' && selectedPostId) {
      targetPath = `/post/${selectedPostId}`;
    }

    setIsSubmitting(true);
    try {
      const created = await createTrackingLink({
        partner_name: partnerName,
        ref_code: cleanRef,
        target_path: targetPath,
        notes,
        created_by: 'Admin Studio',
      });

      setLinks((prev) => [created, ...prev]);
      setIsModalOpen(false);
      setPartnerName('');
      setRefCode('');
      setNotes('');
      setSelectedPostId('');
      setTargetType('home');
    } catch (err) {
      setFormError('Failed to save tracking link.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove tracking link for "${name}"?`)) {
      return;
    }
    await deleteTrackingLink(id);
    setLinks((prev) => prev.filter((l) => l.id !== id));
  };

  const filteredLinks = useMemo(() => {
    if (!searchQuery.trim()) return links;
    const q = searchQuery.toLowerCase();
    return links.filter(
      (l) =>
        l.partner_name.toLowerCase().includes(q) ||
        l.ref_code.toLowerCase().includes(q) ||
        (l.notes && l.notes.toLowerCase().includes(q))
    );
  }, [links, searchQuery]);

  // Aggregate Top Summary
  const totalPartnerVisits = useMemo(() => {
    let sum = 0;
    for (const l of links) {
      const s = statsByCode[l.ref_code.toLowerCase()];
      if (s) sum += s.visits;
    }
    return sum;
  }, [links, statsByCode]);

  const totalPartnerRevenue = useMemo(() => {
    let sum = 0;
    for (const l of links) {
      const s = statsByCode[l.ref_code.toLowerCase()];
      if (s) sum += s.revenue;
    }
    return sum;
  }, [links, statsByCode]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E0DDD5] dark:border-[#363430]">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-[6px] bg-[#D97757]/15 text-[#D97757] flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5" />
            </div>
            <h2 className="font-serif font-bold text-xl sm:text-2xl tracking-tight text-[#1A1918] dark:text-[#F0EFEA]">
              Partner &amp; Multi-Admin Referral Links
            </h2>
          </div>
          <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mt-1">
            Generate custom tracked referral URLs for Telegram channels, sub-admins, and creators. Attributions persist in session storage for accurate monetization credit.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3.5 py-2 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] active:scale-95 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Tracked Link</span>
        </button>
      </div>

      {/* 2. Quick Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
          <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
            Active Tracking Links
          </span>
          <div className="text-2xl font-serif font-bold text-[#1A1918] dark:text-[#F0EFEA] mt-1">
            {links.length} Partners
          </div>
          <div className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] mt-1">
            Telegram, YouTube &amp; Affiliates
          </div>
        </div>

        <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
          <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
            Total Attributed Visits
          </span>
          <div className="text-2xl font-serif font-bold text-[#1A1918] dark:text-[#F0EFEA] mt-1 flex items-baseline gap-2">
            <span>{totalPartnerVisits.toLocaleString()}</span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Verified
            </span>
          </div>
          <div className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] mt-1">
            Credited via ?ref= sessions
          </div>
        </div>

        <div className="p-4 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
          <span className="text-xs font-semibold text-[#5C5A55] dark:text-[#A8A49B]">
            Estimated Partner Ad Revenue
          </span>
          <div className="text-2xl font-serif font-bold text-[#D97757] mt-1 font-mono">
            ${totalPartnerRevenue.toFixed(2)}
          </div>
          <div className="text-[11px] text-[#5C5A55] dark:text-[#A8A49B] mt-1">
            Based on views &amp; ad engagement
          </div>
        </div>
      </div>

      {/* 3. Search Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5C5A55]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search partners, ref codes, or notes..."
            className="w-full pl-9 pr-3 py-2 rounded-[8px] bg-[#EAE8E1]/60 dark:bg-[#262522]/60 border border-[#E0DDD5] dark:border-[#363430] text-xs text-[#1A1918] dark:text-[#F0EFEA] placeholder-[#5C5A55] focus:outline-none focus:border-[#D97757]"
          />
        </div>
      </div>

      {/* 4. Tracking Links Table */}
      <div className="p-4 sm:p-5 rounded-[12px] bg-[#EAE8E1]/80 dark:bg-[#262522]/80 border border-[#E0DDD5] dark:border-[#363430]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[#5C5A55] dark:text-[#A8A49B] font-semibold border-b border-[#E0DDD5] dark:border-[#363430]">
                <th className="py-2.5 pr-3">Partner &amp; Code</th>
                <th className="py-2.5 px-3">Target Destination</th>
                <th className="py-2.5 px-3 text-right">Human Visits</th>
                <th className="py-2.5 px-3 text-right">Bots</th>
                <th className="py-2.5 px-3 text-right">Avg Read</th>
                <th className="py-2.5 px-3 text-right">Est. Revenue</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0DDD5]/40 dark:divide-[#363430]/40">
              {filteredLinks.map((link) => {
                const stats = statsByCode[link.ref_code.toLowerCase()] || {
                  visits: 0,
                  human: 0,
                  bot: 0,
                  readSec: 0,
                  clicks: 0,
                  impressions: 0,
                  revenue: 0,
                };
                const fullUrl = buildTrackingUrl(link.target_path, link.ref_code);
                const isCopied = copiedId === link.id;

                return (
                  <tr key={link.id} className="hover:bg-[#F5F4EF]/50 dark:hover:bg-[#1C1B19]/50 transition-colors">
                    <td className="py-3 pr-3">
                      <div className="font-medium text-[#1A1918] dark:text-[#F0EFEA]">
                        {link.partner_name}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <code className="px-1.5 py-0.5 rounded bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#D97757] font-mono text-[10px] border border-[#E0DDD5] dark:border-[#363430]">
                          ?ref={link.ref_code}
                        </code>
                        {link.notes && (
                          <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] truncate max-w-[140px]">
                            · {link.notes}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className="text-[#5C5A55] dark:text-[#A8A49B] font-mono text-[11px] truncate block max-w-[160px]">
                        {link.target_path}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold text-[#1A1918] dark:text-[#F0EFEA]">
                      {stats.human.toLocaleString()}
                    </td>

                    <td className="py-3 px-3 text-right font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                      {stats.bot}
                    </td>

                    <td className="py-3 px-3 text-right font-mono text-[#5C5A55] dark:text-[#A8A49B]">
                      {formatDuration(stats.readSec)}
                    </td>

                    <td className="py-3 px-3 text-right font-mono font-bold text-[#D97757]">
                      ${stats.revenue.toFixed(2)}
                    </td>

                    <td className="py-3 pl-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleCopy(link.id, fullUrl)}
                          className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold flex items-center gap-1 transition-all active:scale-95 border ${
                            isCopied
                              ? 'bg-emerald-500 text-white border-emerald-500'
                              : 'bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#1A1918] dark:text-[#F0EFEA] border-[#E0DDD5] dark:border-[#363430] hover:border-[#D97757]'
                          }`}
                          title="Copy Full Tracking URL"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-[#D97757]" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleDelete(link.id, link.partner_name)}
                          className="p-1 rounded-[6px] text-[#5C5A55] hover:text-rose-600 transition-colors"
                          title="Delete link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredLinks.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[#5C5A55] dark:text-[#A8A49B]">
                    No tracking links found. Click "New Tracked Link" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Create Link Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-md rounded-[12px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#E0DDD5] dark:border-[#363430] pb-3">
              <h3 className="font-serif font-bold text-base text-[#1A1918] dark:text-[#F0EFEA] flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[#D97757]" />
                <span>Create Partner Referral Link</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#5C5A55] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              {formError && (
                <div className="p-2.5 rounded-[8px] bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block font-semibold text-[#1A1918] dark:text-[#F0EFEA] mb-1">
                  Partner / Creator / Channel Name *
                </label>
                <input
                  type="text"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="e.g. Abebe Tech Telegram"
                  className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1A1918] dark:text-[#F0EFEA] mb-1">
                  Unique Referral Code (?ref=...) *
                </label>
                <div className="flex items-center">
                  <span className="px-3 py-2 rounded-l-[8px] bg-[#E0DDD5] dark:bg-[#363430] text-[#5C5A55] dark:text-[#A8A49B] border border-r-0 border-[#E0DDD5] dark:border-[#363430] font-mono">
                    ?ref=
                  </span>
                  <input
                    type="text"
                    value={refCode}
                    onChange={(e) => setRefCode(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    placeholder="abebe"
                    className="flex-1 px-3 py-2 rounded-r-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] font-mono focus:outline-none focus:border-[#D97757]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1A1918] dark:text-[#F0EFEA] mb-1">
                  Target Destination Page
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setTargetType('home')}
                    className={`py-1.5 px-3 rounded-[8px] border font-semibold transition-all ${
                      targetType === 'home'
                        ? 'bg-[#D97757] text-white border-[#D97757]'
                        : 'bg-[#EAE8E1] dark:bg-[#262522] text-[#5C5A55] dark:text-[#A8A49B] border-[#E0DDD5] dark:border-[#363430]'
                    }`}
                  >
                    Homepage (/)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetType('post')}
                    className={`py-1.5 px-3 rounded-[8px] border font-semibold transition-all ${
                      targetType === 'post'
                        ? 'bg-[#D97757] text-white border-[#D97757]'
                        : 'bg-[#EAE8E1] dark:bg-[#262522] text-[#5C5A55] dark:text-[#A8A49B] border-[#E0DDD5] dark:border-[#363430]'
                    }`}
                  >
                    Specific Article
                  </button>
                </div>

                {targetType === 'post' && (
                  <select
                    value={selectedPostId}
                    onChange={(e) => setSelectedPostId(e.target.value)}
                    className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
                  >
                    <option value="">-- Select Target Article --</option>
                    {posts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block font-semibold text-[#1A1918] dark:text-[#F0EFEA] mb-1">
                  Notes / Campaign Details (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. 20% commission on ad clicks, runs in March"
                  className="w-full px-3 py-2 rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
                />
              </div>

              {/* URL Preview */}
              {refCode && (
                <div className="p-2.5 rounded-[8px] bg-[#EAE8E1]/60 dark:bg-[#262522]/60 border border-[#E0DDD5] dark:border-[#363430]">
                  <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B] block font-semibold">
                    Live Generated URL:
                  </span>
                  <code className="text-[#D97757] font-mono text-[11px] break-all block mt-0.5">
                    {buildTrackingUrl(
                      targetType === 'post' && selectedPostId ? `/post/${selectedPostId}` : '/',
                      refCode
                    )}
                  </code>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-[8px] border border-[#E0DDD5] dark:border-[#363430] text-[#5C5A55] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-[8px] bg-[#D97757] hover:bg-[#C66647] text-white font-semibold flex items-center gap-1.5 active:scale-95 transition-all"
                >
                  <span>Save &amp; Generate Link</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
