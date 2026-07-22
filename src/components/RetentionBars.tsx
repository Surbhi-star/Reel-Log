'use client';

import { useEffect, useState } from 'react';
import { fmtNum } from '@/lib/format';

const CHECKPOINT_LABELS = ['12h', '24h', '48h', '72h'];

/**
 * The signature retention scrubber, reused as the dashboard's 12h→72h mini
 * chart (spec section 10: "reuse the same bar motif as the wizard's step
 * progress indicator"). Bars animate in with a slight stagger, filled with
 * the magenta→teal gradient, exact number on hover.
 */
export function RetentionBars({ values }: { values: (number | null | undefined)[] }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const nums = values.filter((v): v is number => v !== null && v !== undefined);
  const max = nums.length ? Math.max(...nums, 1) : 1;

  return (
    <div className="scrub-mini">
      {values.map((v, i) => {
        const has = v !== null && v !== undefined;
        const frac = has ? Math.max(0.06, v! / max) : 0.06;
        return (
          <div
            key={i}
            className={`scrub-bar${has ? '' : ' empty'}`}
            style={{
              height: mounted ? `${frac * 100}%` : '4px',
              transitionDelay: `${i * 70}ms`,
            }}
            title={has ? `${CHECKPOINT_LABELS[i]}: ${fmtNum(v)} views` : `${CHECKPOINT_LABELS[i]}: no data yet`}
          />
        );
      })}
    </div>
  );
}
