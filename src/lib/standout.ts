import { engagementRate, latestViews } from './format';
import type { Reel } from './types';

/**
 * A post is a "standout" when it beats the user's personal average on views
 * or engagement rate. Used to trigger the celebratory glow/badge described
 * in spec section 10 ("Recognize standout moments"). The post itself is
 * excluded from the average it's being compared against.
 */
export function isStandout(reel: Reel, allReels: Reel[]): boolean {
  const others = allReels.filter((r) => r.id !== reel.id);
  const views = latestViews(reel);
  const eng = engagementRate(reel);
  if (views === null && eng === null) return false;

  const otherViews = others.map(latestViews).filter((v): v is number => v !== null);
  const otherEng = others.map(engagementRate).filter((v): v is number => v !== null);

  if (otherViews.length >= 2 && views !== null) {
    const avgViews = otherViews.reduce((a, b) => a + b, 0) / otherViews.length;
    if (avgViews > 0 && views > avgViews) return true;
  }
  if (otherEng.length >= 2 && eng !== null) {
    const avgEng = otherEng.reduce((a, b) => a + b, 0) / otherEng.length;
    if (avgEng > 0 && eng > avgEng) return true;
  }
  return false;
}
