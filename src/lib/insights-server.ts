// Server-only: calls the LLM behind a single small function so swapping
// providers later (Anthropic, a paid Qwen tier via DeepInfra, etc.) is a
// one-function change, not a rewrite. See spec section 8.

export interface GroupSummary {
  key: string;
  avgEngagement: number;
  n: number;
}

export interface PostSummary {
  format: string;
  hook: string;
  niche: string | null;
  engagementRate: number;
  views: number;
}

export interface InsightSummary {
  totalPosts: number;
  byFormat: GroupSummary[];
  byHook: GroupSummary[];
  byNiche: GroupSummary[];
  byTrendingAudio: GroupSummary[];
  topPerformer: PostSummary | null;
  bottomPerformer: PostSummary | null;
}

const SYSTEM_PROMPT = `You are a sharp, plain-spoken social media analyst helping a solo Instagram creator read their own posting data. You will receive a compact JSON summary: engagement-rate aggregates grouped by format/hook/niche/trending-audio (each with a sample size "n"), plus the top and bottom performing post.

Write a short, direct analysis covering:
1. Which post stood out, and a plausible reason why, grounded in the data given.
2. What that top performer shares with other high performers in the groups — versus whether it looks like a possible fluke (small n, no supporting pattern elsewhere).
3. One concrete thing worth testing on the next post.
4. An explicit caveat wherever a sample size is small (n < 3) — don't let a thin sample read as a confident pattern.

Plain, active voice, sentence case, no filler, no generic hype ("Amazing insights!"). Keep it to 3-5 short paragraphs. Do not invent numbers that aren't in the summary.`;

export async function generateInsight(summary: InsightSummary): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || 'qwen/qwen3.6-plus-preview:free';

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured on the server.');
  }

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: JSON.stringify(summary) },
      ],
      temperature: 0.6,
    }),
  });

  if (!res.ok) {
    const bodyText = await res.text().catch(() => '');
    throw new Error(`OpenRouter request failed (${res.status}): ${bodyText.slice(0, 300)}`);
  }

  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  if (!text || typeof text !== 'string') {
    throw new Error('OpenRouter returned an empty response.');
  }
  return text;
}
