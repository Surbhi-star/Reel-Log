'use client';

import Link from 'next/link';
import { useReels } from '@/lib/reels-context';
import { engagementRate, fmtNum, latestViews } from '@/lib/format';
import { computeTierA } from '@/lib/tierAInsights';
import { StatCard } from '@/components/StatCard';
import { BestTimePanel } from '@/components/BestTimePanel';
import { TierAInsights } from '@/components/TierAInsights';
import { InsightsPanel } from '@/components/InsightsPanel';
import { ReelsPanel } from '@/components/ReelsPanel';

export default function DashboardPage() {
  const { reels } = useReels();

  if (reels.length === 0) {
    return (
      <div>
        <div className="page-head">
          <h1>Dashboard</h1>
          <p>Patterns across everything you&apos;ve logged.</p>
        </div>
        <div className="empty-state card">
          <div className="display">No reels logged yet</div>
          <p>Log your first reel and this page fills in with your stats, best posting times, and what&apos;s working.</p>
          <Link href="/log" className="btn btn-primary">
            Log your first reel
          </Link>
        </div>
      </div>
    );
  }

  const withViews = reels.filter((r) => latestViews(r) !== null);
  const avgViews = withViews.length ? withViews.reduce((sum, r) => sum + latestViews(r)!, 0) / withViews.length : 0;

  const engRates = reels.map(engagementRate).filter((v): v is number => v !== null);
  const avgEng = engRates.length ? engRates.reduce((a, b) => a + b, 0) / engRates.length : 0;

  const tierA = computeTierA(reels);
  const topFormat = tierA.byFormat[0] ?? null;

  return (
    <div>
      <div className="page-head">
        <h1>Dashboard</h1>
        <p>Patterns across everything you&apos;ve logged.</p>
      </div>

      <div className="stat-row">
        <StatCard value={reels.length} label="Reels logged" />
        <StatCard value={avgViews} label="Avg. views" format={(n) => fmtNum(Math.round(n))} />
        <StatCard value={avgEng} label="Avg. engagement rate" format={(n) => n.toFixed(1) + '%'} />
        {topFormat ? (
          <StatCard
            value={topFormat.key}
            label="Top format"
            sub={`n=${topFormat.n} · ${topFormat.avgEngagement.toFixed(1)}% avg engagement`}
            hero
          />
        ) : (
          <StatCard value="—" label="Top format" sub="Add view counts to see this" />
        )}
      </div>

      <BestTimePanel reels={reels} />
      <TierAInsights reels={reels} />
      <InsightsPanel />
      <ReelsPanel reels={reels} />
    </div>
  );
}
