'use client';

import { useEffect, useState } from 'react';
import { useReels } from '@/lib/reels-context';

export function ThumbImage({ path, className, alt }: { path: string | null; className: string; alt: string }) {
  const { getThumbUrl } = useReels();
  const [resolved, setResolved] = useState<{ path: string | null; url: string | null }>({ path: null, url: null });

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    getThumbUrl(path).then((u) => {
      if (!cancelled) setResolved({ path, url: u });
    });
    return () => {
      cancelled = true;
    };
  }, [path, getThumbUrl]);

  const url = resolved.path === path ? resolved.url : null;

  return <div className={className}>{url ? <img src={url} alt={alt} /> : '📷'}</div>;
}
