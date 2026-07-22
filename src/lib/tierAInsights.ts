import { engagementRate, retentionShape } from './format';
import type { Reel } from './types';

export interface GroupStat {
  key: string;
  avgEngagement: number;
  n: number;
  /** % of retention-flagged posts in this group that "grew late", when any are flagged */
  growLatePct: number | null;
}

/**
 * Groups reels (that have at least a views checkpoint, so engagement rate is computable)
 * by an arbitrary key, sorted by avg engagement rate descending. Always carries `n` so a
 * 2-post group never gets mistaken for a confident pattern.
 */
export function groupByEngagement(reels: Reel[], keyFn: (r: Reel) => string): GroupStat[] {
  const map = new Map<string, Reel[]>();
  reels.forEach((r) => {
    const rate = engagementRate(r);
    if (rate === null) return;
    const k = keyFn(r) || 'Unlabeled';
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(r);
  });

  return Array.from(map.entries())
    .map(([key, list]) => {
      const rates = list.map(engagementRate).filter((v): v is number => v !== null);
      const avgEngagement = rates.reduce((a, b) => a + b, 0) / rates.length;
      const flagged = list.map(retentionShape).filter((v): v is NonNullable<ReturnType<typeof retentionShape>> => v !== null);
      const growLatePct = flagged.length ? (flagged.filter((f) => f === 'grew-late').length / flagged.length) * 100 : null;
      return { key, avgEngagement, n: list.length, growLatePct };
    })
    .sort((a, b) => b.avgEngagement - a.avgEngagement);
}

export interface TierASummary {
  byFormat: GroupStat[];
  byHook: GroupStat[];
  byNiche: GroupStat[];
  byTrendingAudio: GroupStat[];
}

export function computeTierA(reels: Reel[]): TierASummary {
  return {
    byFormat: groupByEngagement(reels, (r) => r.format),
    byHook: groupByEngagement(reels, (r) => r.hook),
    byNiche: groupByEngagement(reels, (r) => r.niche || 'No niche'),
    byTrendingAudio: groupByEngagement(reels, (r) => (r.trending_audio ? 'Trending audio' : 'Original / other audio')),
  };
}
