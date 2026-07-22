'use client';

import { useEffect, useState } from 'react';
import { fmtNum, latestViews, timeBucket, type TimeBucket } from '@/lib/format';
import type { Reel } from '@/lib/types';

const ORDER: TimeBucket[] = ['Morning', 'Afternoon', 'Evening', 'Night'];

export function BestTimePanel({ reels }: { reels: Reel[] }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const withData = reels.filter((r) => latestViews(r) !== null);

  if (withData.length < 2) {
    return (
      <div className="panel">
        <div className="panel-head">
          <h3>Best time to post</h3>
        </div>
        <p className="n-note">Log a few more reels with view counts to see this.</p>
      </div>
    );
  }

  const buckets: Record<TimeBucket, number[]> = { Morning: [], Afternoon: [], Evening: [], Night: [] };
  withData.forEach((r) => {
    buckets[timeBucket(r.posted_at)].push(latestViews(r)!);
  });

  const rows = ORDER.filter((b) => buckets[b].length > 0)
    .map((b) => ({
      bucket: b,
      avg: buckets[b].reduce((a, c) => a + c, 0) / buckets[b].length,
      n: buckets[b].length,
    }))
    .sort((a, b) => b.avg - a.avg);

  const max = Math.max(...rows.map((r) => r.avg));

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>Best time to post</h3>
      </div>
      <div className="bucket-list">
        {rows.map((r) => (
          <div className="bucket-row" key={r.bucket}>
            <div className="bucket-label">
              {r.bucket} <span className="n-badge">n={r.n}</span>
            </div>
            <div className="bucket-track">
              <div className="bucket-fill" style={{ width: mounted ? `${(r.avg / max) * 100}%` : '0%' }} />
            </div>
            <div className="bucket-val mono">{fmtNum(Math.round(r.avg))}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
