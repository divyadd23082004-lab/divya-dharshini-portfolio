import { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  Trash2,
  Users,
} from 'lucide-react';
import { clearPortfolioVisits } from '../../services/analyticsService';
import type { PortfolioVisit } from '../../types/portfolio';
import { StatusBanner } from './AdminCommon';

interface VisitorAnalyticsManagerProps {
  visits: PortfolioVisit[];
  onChange: (next: PortfolioVisit[]) => void;
}

type DateRange = '7d' | '30d' | 'all';

export function VisitorAnalyticsManager({
  visits,
  onChange,
}: VisitorAnalyticsManagerProps) {
  const [range, setRange] = useState<DateRange>('7d');
  const [clearing, setClearing] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const filteredVisits = useMemo(() => {
    if (range === 'all') return visits;
    const days = range === '7d' ? 7 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return visits.filter((v) => new Date(v.created_at).getTime() >= cutoff);
  }, [visits, range]);

  const metrics = useMemo(() => {
    const uniqueVisitors = new Set(filteredVisits.map((v) => v.visitor_id)).size;
    const uniqueSessions = new Set(filteredVisits.map((v) => v.session_id)).size;

    const todayKey = new Date().toISOString().slice(0, 10);
    const todayCount = visits.filter((v) => v.created_at.slice(0, 10) === todayKey).length;

    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const last7DaysCount = visits.filter(
      (v) => new Date(v.created_at).getTime() >= sevenDaysAgo
    ).length;

    return {
      totalViews: filteredVisits.length,
      uniqueVisitors,
      uniqueSessions,
      todayCount,
      last7DaysCount,
    };
  }, [filteredVisits, visits]);

  // Daily trend chart (last 7 or 14 days depending on range)
  const dailySeries = useMemo(() => {
    const daysCount = range === '7d' ? 7 : 14;
    const buckets: { dateKey: string; label: string; count: number }[] = [];
    const now = new Date();

    for (let i = daysCount - 1; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      buckets.push({ dateKey, label, count: 0 });
    }

    const indexMap = new Map(buckets.map((b, idx) => [b.dateKey, idx]));
    filteredVisits.forEach((v) => {
      const idx = indexMap.get(v.created_at.slice(0, 10));
      if (idx !== undefined && buckets[idx]) {
        buckets[idx].count += 1;
      }
    });

    const maxCount = Math.max(1, ...buckets.map((b) => b.count));
    return { buckets, maxCount };
  }, [filteredVisits, range]);

  // Device breakdown
  const devices = useMemo(() => {
    const counts = { Desktop: 0, Tablet: 0, Mobile: 0 };
    filteredVisits.forEach((v) => {
      if (v.device_type in counts) {
        counts[v.device_type] += 1;
      }
    });
    const total = Math.max(1, filteredVisits.length);
    return [
      { label: 'Desktop', count: counts.Desktop, pct: Math.round((counts.Desktop / total) * 100), icon: Monitor },
      { label: 'Mobile', count: counts.Mobile, pct: Math.round((counts.Mobile / total) * 100), icon: Smartphone },
      { label: 'Tablet', count: counts.Tablet, pct: Math.round((counts.Tablet / total) * 100), icon: Tablet },
    ];
  }, [filteredVisits]);

  // Top referrers
  const referrers = useMemo(() => {
    const map = new Map<string, number>();
    filteredVisits.forEach((v) => {
      const key = v.referrer?.trim() || 'Direct / Bookmark';
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [filteredVisits]);

  const handleClearAnalytics = async () => {
    if (!window.confirm('Clear all recorded visitor analytics rows? This cannot be undone.')) {
      return;
    }
    setClearing(true);
    setStatus(null);
    try {
      await clearPortfolioVisits();
      onChange([]);
      setStatus({ type: 'success', message: 'Visitor analytics records cleared.' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to clear analytics.',
      });
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      {/* Header + Date Filter */}
      <div className="flex flex-wrap items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-sm uppercase text-light-primary dark:text-dark-primary">
            Traffic Insights
          </span>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Visitor Analytics
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Privacy-friendly page views, unique visitors, device split, and referral sources recorded in Supabase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-xs">
          {([
            { id: '7d', label: 'Last 7 Days' },
            { id: '30d', label: 'Last 30 Days' },
            { id: 'all', label: 'All Time' },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`px-md py-xs rounded-full border font-label text-label-sm transition-colors ${
                range === opt.id
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-transparent font-semibold'
                  : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-electric-teal'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <StatusBanner status={status} />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md">
          <div className="flex items-center justify-between gap-sm mb-xs">
            <span className="font-label text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Page Views
            </span>
            <BarChart3 className="w-4 h-4 text-electric-teal" aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums block">
            {metrics.totalViews}
          </span>
        </div>

        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md">
          <div className="flex items-center justify-between gap-sm mb-xs">
            <span className="font-label text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Unique Visitors
            </span>
            <Users className="w-4 h-4 text-soft-violet" aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-md text-soft-violet tabular-nums block">
            {metrics.uniqueVisitors}
          </span>
        </div>

        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md">
          <div className="flex items-center justify-between gap-sm mb-xs">
            <span className="font-label text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Today
            </span>
            <Activity className="w-4 h-4 text-warm-amber" aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-md text-warm-amber tabular-nums block">
            {metrics.todayCount}
          </span>
        </div>

        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md">
          <div className="flex items-center justify-between gap-sm mb-xs">
            <span className="font-label text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Last 7 Days
            </span>
            <Globe className="w-4 h-4 text-electric-teal" aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-md text-electric-teal tabular-nums block">
            {metrics.last7DaysCount}
          </span>
        </div>
      </div>

      {/* Daily Visits Bar Chart */}
      <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md md:p-lg flex flex-col gap-md">
        <div className="flex items-center justify-between gap-sm">
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Daily Visits Trend
          </h3>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {dailySeries.buckets.length} days
          </span>
        </div>

        <div className="h-44 flex items-end gap-xs sm:gap-sm pt-md">
          {dailySeries.buckets.map((bucket) => {
            const heightPct = Math.max(4, Math.round((bucket.count / dailySeries.maxCount) * 100));
            return (
              <div
                key={bucket.dateKey}
                className="flex-1 flex flex-col items-center justify-end gap-xs h-full"
                title={`${bucket.label}: ${bucket.count} visits`}
              >
                <span className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {bucket.count > 0 ? bucket.count : ''}
                </span>
                <div className="w-full flex-1 flex items-end">
                  <div
                    style={{ height: `${bucket.count === 0 ? 4 : heightPct}%` }}
                    className={`w-full rounded-t-sm transition-all ${
                      bucket.count > 0
                        ? 'bg-gradient-to-t from-soft-violet to-electric-teal'
                        : 'bg-light-outline-variant/40 dark:bg-dark-outline-variant/60'
                    }`}
                  />
                </div>
                <span className="font-label text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate max-w-full">
                  {bucket.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Device Breakdown & Top Referrers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-md">
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Device Breakdown
          </h3>
          <div className="flex flex-col gap-md">
            {devices.map((dev) => {
              const Icon = dev.icon;
              return (
                <div key={dev.label} className="flex flex-col gap-xs">
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="inline-flex items-center gap-xs font-body text-light-on-surface dark:text-dark-on-surface">
                      <Icon className="w-4 h-4 text-electric-teal" aria-hidden="true" />
                      <span>{dev.label}</span>
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {dev.count} ({dev.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-light-outline-variant/40 dark:bg-dark-outline-variant overflow-hidden">
                    <div
                      style={{ width: `${dev.pct}%` }}
                      className="h-full rounded-full bg-electric-teal"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-md">
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Top Traffic Sources
          </h3>
          {referrers.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No visits recorded in this date range yet.
            </p>
          ) : (
            <div className="flex flex-col gap-sm">
              {referrers.map(([source, count]) => (
                <div
                  key={source}
                  className="flex items-center justify-between gap-sm py-xs border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50 last:border-b-0"
                >
                  <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                    {source}
                  </span>
                  <span className="font-label text-label-sm text-warm-amber tabular-nums shrink-0">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Visits Log */}
      <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-md">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Recent Visits
          </h3>
          {visits.length > 0 && (
            <button
              type="button"
              disabled={clearing}
              onClick={handleClearAnalytics}
              className="inline-flex items-center gap-xs px-sm py-xs rounded-md border border-red-500/40 text-red-400 hover:bg-red-500/10 font-label text-xs disabled:opacity-60"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{clearing ? 'Clearing...' : 'Reset Analytics'}</span>
            </button>
          )}
        </div>

        {filteredVisits.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No visitor logs yet. Visit the public portfolio page to record live analytics.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-sm pr-md">Time</th>
                  <th className="py-sm pr-md">Path</th>
                  <th className="py-sm pr-md">Device</th>
                  <th className="py-sm pr-md">Browser</th>
                  <th className="py-sm">Referrer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 font-body text-body-sm">
                {filteredVisits.slice(0, 20).map((visit) => (
                  <tr key={visit.id}>
                    <td className="py-sm pr-md font-label text-xs tabular-nums whitespace-nowrap">
                      {new Date(visit.created_at).toLocaleString()}
                    </td>
                    <td className="py-sm pr-md font-label text-xs text-light-primary dark:text-dark-primary">
                      {visit.page_path}
                    </td>
                    <td className="py-sm pr-md">{visit.device_type}</td>
                    <td className="py-sm pr-md">{visit.browser || 'Unknown'}</td>
                    <td className="py-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {visit.referrer || 'Direct'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
