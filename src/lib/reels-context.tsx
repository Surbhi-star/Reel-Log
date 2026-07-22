'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { createClient } from '@/lib/supabase/client';
import { THUMBNAIL_BUCKET } from '@/lib/constants';
import type { Reel } from '@/lib/types';

interface MutationResult {
  error: string | null;
}

interface ReelsContextValue {
  reels: Reel[];
  addReel: (reel: Reel) => Promise<MutationResult>;
  updateReel: (id: string, patch: Partial<Reel>) => Promise<MutationResult>;
  deleteReel: (id: string) => Promise<MutationResult>;
  getThumbUrl: (path: string) => Promise<string | null>;
}

const ReelsContext = createContext<ReelsContextValue | null>(null);

export function ReelsProvider({ initialReels, children }: { initialReels: Reel[]; children: ReactNode }) {
  const [reels, setReels] = useState<Reel[]>(initialReels);
  const [thumbUrls, setThumbUrls] = useState<Record<string, string>>({});
  const supabase = useMemo(() => createClient(), []);

  const addReel = useCallback(
    async (reel: Reel): Promise<MutationResult> => {
      // Optimistic UI: the reel appears instantly, before the server confirms the write.
      setReels((prev) => [reel, ...prev]);
      const { error } = await supabase.from('reels').insert(reel);
      if (error) {
        setReels((prev) => prev.filter((r) => r.id !== reel.id));
        return { error: error.message };
      }
      return { error: null };
    },
    [supabase]
  );

  const updateReel = useCallback(
    async (id: string, patch: Partial<Reel>): Promise<MutationResult> => {
      let previous: Reel | undefined;
      setReels((prev) =>
        prev.map((r) => {
          if (r.id === id) {
            previous = r;
            return { ...r, ...patch };
          }
          return r;
        })
      );
      const { error } = await supabase.from('reels').update(patch).eq('id', id);
      if (error && previous) {
        const restored = previous;
        setReels((prev) => prev.map((r) => (r.id === id ? restored : r)));
        return { error: error.message };
      }
      return { error: null };
    },
    [supabase]
  );

  const deleteReel = useCallback(
    async (id: string): Promise<MutationResult> => {
      let removed: Reel | undefined;
      let removedIndex = -1;
      setReels((prev) => {
        removedIndex = prev.findIndex((r) => r.id === id);
        removed = prev[removedIndex];
        return prev.filter((r) => r.id !== id);
      });
      const { error } = await supabase.from('reels').delete().eq('id', id);
      if (error && removed) {
        const restoredReel = removed;
        const restoredIndex = removedIndex;
        setReels((prev) => {
          const copy = [...prev];
          copy.splice(restoredIndex, 0, restoredReel);
          return copy;
        });
        return { error: error.message };
      }
      return { error: null };
    },
    [supabase]
  );

  const getThumbUrl = useCallback(
    async (path: string): Promise<string | null> => {
      const cached = thumbUrls[path];
      if (cached) return cached;
      const { data, error } = await supabase.storage.from(THUMBNAIL_BUCKET).createSignedUrl(path, 3600);
      if (error || !data) return null;
      setThumbUrls((prev) => ({ ...prev, [path]: data.signedUrl }));
      return data.signedUrl;
    },
    [supabase, thumbUrls]
  );

  const value = useMemo(
    () => ({ reels, addReel, updateReel, deleteReel, getThumbUrl }),
    [reels, addReel, updateReel, deleteReel, getThumbUrl]
  );

  return <ReelsContext.Provider value={value}>{children}</ReelsContext.Provider>;
}

export function useReels() {
  const ctx = useContext(ReelsContext);
  if (!ctx) throw new Error('useReels must be used within a ReelsProvider');
  return ctx;
}
