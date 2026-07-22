import { computeTierA, type GroupStat } from '@/lib/tierAInsights';
import type { Reel } from '@/lib/types';

function GroupList({ title, stats }: { title: string; stats: GroupStat[] }) {
  const top = stats.slice(0, 5);
  if (top.length === 0) {
    return (
      <div>
        <div className="insight-group-title">{title}</div>
        <p className="n-note">Not enough data yet.</p>
      </div>
    );
  }
  return (
    <div>
      <div className="insight-group-title">{title}</div>
      {top.map((s) => (
        <div className="insight-row" key={s.key}>
          <span className="key">{s.key}</span>
          {s.growLatePct !== null && s.growLatePct >= 50 && <span className="grow-late-chip">grew late</span>}
          <span className="n-badge">n={s.n}</span>
          <span className="val mono">{s.avgEngagement.toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}

/** Tier A — always-on comparative stats, computed client-side, no API cost. */
export function TierAInsights({ reels }: { reels: Reel[] }) {
  const withData = reels.filter((r) => r.views_12h !== null || r.views_24h !== null || r.views_48h !== null || r.views_72h !== null);

  if (withData.length === 0) {
    return (
      <div className="panel">
        <div className="panel-head">
          <h3>What&apos;s working</h3>
        </div>
        <p className="n-note">Add view counts to a few reels to see comparisons by format, hook, and niche.</p>
      </div>
    );
  }

  const tierA = computeTierA(withData);

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>What&apos;s working</h3>
        <span className="n-note">Avg. engagement rate by group — always show n= before you trust a pattern.</span>
      </div>
      <div className="insight-groups">
        <GroupList title="By format" stats={tierA.byFormat} />
        <GroupList title="By hook" stats={tierA.byHook} />
        <GroupList title="By niche" stats={tierA.byNiche} />
        <GroupList title="By audio" stats={tierA.byTrendingAudio} />
      </div>
    </div>
  );
}
