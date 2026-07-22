import type { Reel, RetentionShape } from './types';

export function fmtNum(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  const v = Number(n);
  if (Number.isNaN(v)) return '—';
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + 'M';
  if (v >= 1_000) return (v / 1_000).toFixed(1) + 'k';
  return String(Math.round(v));
}

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return (
    d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  );
}

export function toLocalInputValue(iso: string): string {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}

export function fromLocalInputValue(value: string): string {
  return new Date(value).toISOString();
}

export function latestViews(r: Pick<Reel, 'views_72h' | 'views_48h' | 'views_24h' | 'views_12h'>): number | null {
  return r.views_72h ?? r.views_48h ?? r.views_24h ?? r.views_12h ?? null;
}

export function engagementRate(r: Reel): number | null {
  const denom = latestViews(r);
  if (!denom) return null;
  const num = (r.likes ?? 0) + (r.comments ?? 0) + (r.shares ?? 0) + (r.saves ?? 0);
  return (num / denom) * 100;
}

export function saveRate(r: Reel): number | null {
  const denom = latestViews(r);
  if (!denom || !r.saves) return null;
  return (r.saves / denom) * 100;
}

export function completionEstimate(r: Reel): number | null {
  if (!r.avg_watch_time_sec || !r.length_sec) return null;
  return (r.avg_watch_time_sec / r.length_sec) * 100;
}

/**
 * "grew late" — 72h meaningfully higher than 48h (>=15% growth)
 * "plateaued early" — most growth happened by 24h, 48h and 72h nearly flat (<=5% growth)
 * null — not enough data, or growth is in the ambiguous middle band
 */
export function retentionShape(r: Reel): RetentionShape | null {
  const v48 = r.views_48h;
  const v72 = r.views_72h;
  if (v48 == null || v72 == null || v48 <= 0) return null;
  const growth = (v72 - v48) / v48;
  if (growth >= 0.15) return 'grew-late';
  if (growth <= 0.05) return 'plateaued-early';
  return null;
}

export type TimeBucket = 'Morning' | 'Afternoon' | 'Evening' | 'Night';

export function timeBucket(postedAt: string): TimeBucket {
  const h = new Date(postedAt).getHours();
  if (h >= 6 && h < 12) return 'Morning';
  if (h >= 12 && h < 17) return 'Afternoon';
  if (h >= 17 && h < 22) return 'Evening';
  return 'Night';
}

export interface GroupAvg {
  key: string;
  avg: number;
  n: number;
}

export function groupAvgViews(list: Reel[], keyFn: (r: Reel) => string): GroupAvg[] {
  const map = new Map<string, number[]>();
  list.forEach((r) => {
    const k = keyFn(r) || 'Unlabeled';
    const v = latestViews(r);
    if (v === null) return;
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(v);
  });
  return Array.from(map.entries())
    .map(([key, vals]) => ({ key, avg: vals.reduce((a, b) => a + b, 0) / vals.length, n: vals.length }))
    .sort((a, b) => b.avg - a.avg);
}
