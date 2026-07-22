import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { computeTierA } from '@/lib/tierAInsights';
import { engagementRate, latestViews } from '@/lib/format';
import { generateInsight, type InsightSummary } from '@/lib/insights-server';
import type { Reel } from '@/lib/types';

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });
  }

  const { data, error: dbError } = await supabase.from('reels').select('*').eq('user_id', user.id);
  if (dbError) {
    return NextResponse.json({ error: "Couldn't load your reels." }, { status: 500 });
  }

  const reels = (data ?? []) as Reel[];
  const withData = reels.filter((r) => latestViews(r) !== null);

  if (withData.length < 3) {
    return NextResponse.json(
      { error: 'Log at least 3 reels with view counts before generating an insight.' },
      { status: 400 }
    );
  }

  const tierA = computeTierA(withData);
  const round2 = (n: number) => Number(n.toFixed(2));

  const ranked = withData
    .map((r) => ({ r, rate: engagementRate(r) }))
    .filter((x): x is { r: Reel; rate: number } => x.rate !== null)
    .sort((a, b) => b.rate - a.rate);

  const top = ranked[0];
  const bottom = ranked[ranked.length - 1];

  const toPostSummary = (entry: { r: Reel; rate: number }) => ({
    format: entry.r.format,
    hook: entry.r.hook,
    niche: entry.r.niche,
    engagementRate: round2(entry.rate),
    views: latestViews(entry.r) ?? 0,
  });

  const summary: InsightSummary = {
    totalPosts: reels.length,
    byFormat: tierA.byFormat.slice(0, 5).map((g) => ({ ...g, avgEngagement: round2(g.avgEngagement) })),
    byHook: tierA.byHook.slice(0, 5).map((g) => ({ ...g, avgEngagement: round2(g.avgEngagement) })),
    byNiche: tierA.byNiche.slice(0, 5).map((g) => ({ ...g, avgEngagement: round2(g.avgEngagement) })),
    byTrendingAudio: tierA.byTrendingAudio.map((g) => ({ ...g, avgEngagement: round2(g.avgEngagement) })),
    topPerformer: top ? toPostSummary(top) : null,
    bottomPerformer: bottom && bottom.r.id !== top?.r.id ? toPostSummary(bottom) : null,
  };

  try {
    const insight = await generateInsight(summary);
    return NextResponse.json({ insight });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Could not generate an insight right now.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
