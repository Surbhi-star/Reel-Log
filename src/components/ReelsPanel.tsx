'use client';

import { useMemo, useState } from 'react';
import { CONTENT_TYPE_OPTIONS } from '@/lib/constants';
import { engagementRate, fmtDate, fmtNum, latestViews, saveRate } from '@/lib/format';
import { isStandout } from '@/lib/standout';
import { useReels } from '@/lib/reels-context';
import { useToast } from '@/lib/toast-context';
import { ThumbImage } from './ThumbImage';
import { RetentionBars } from './RetentionBars';
import { EditReelModal } from './EditReelModal';
import type { Reel } from '@/lib/types';

interface Filters {
  contentType: string;
  niche: string;
  format: string;
}

export function ReelsPanel({ reels }: { reels: Reel[] }) {
  const { deleteReel } = useReels();
  const { showToast } = useToast();
  const [filters, setFilters] = useState<Filters>({ contentType: 'all', niche: 'all', format: 'all' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const niches = useMemo(() => Array.from(new Set(reels.map((r) => r.niche).filter(Boolean))) as string[], [reels]);
  const formats = useMemo(() => Array.from(new Set(reels.map((r) => r.format))), [reels]);

  const filtered = reels.filter((r) => {
    if (filters.contentType !== 'all' && r.content_type !== filters.contentType) return false;
    if (filters.niche !== 'all' && (r.niche || '') !== filters.niche) return false;
    if (filters.format !== 'all' && r.format !== filters.format) return false;
    return true;
  });

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this reel? This can’t be undone.')) return;
    const { error } = await deleteReel(id);
    showToast(error ? "Couldn't delete — try again" : 'Reel removed');
  }

  const editingReel = editingId ? reels.find((r) => r.id === editingId) || null : null;

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>All reels</h3>
        <div className="filters">
          <select value={filters.contentType} onChange={(e) => setFilters((f) => ({ ...f, contentType: e.target.value }))}>
            <option value="all">All types</option>
            {CONTENT_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select value={filters.niche} onChange={(e) => setFilters((f) => ({ ...f, niche: e.target.value }))}>
            <option value="all">All niches</option>
            {niches.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <select value={filters.format} onChange={(e) => setFilters((f) => ({ ...f, format: e.target.value }))}>
            <option value="all">All formats</option>
            {formats.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Posted</th>
              <th>Type</th>
              <th>Niche</th>
              <th>Format</th>
              <th>12→72h</th>
              <th>Views</th>
              <th>Eng. rate</th>
              <th>Save rate</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={10} style={{ color: 'var(--ink-muted)', padding: '20px 10px' }}>
                  No reels match these filters.
                </td>
              </tr>
            )}
            {filtered.map((r) => {
              const eng = engagementRate(r);
              const sav = saveRate(r);
              const standout = isStandout(r, reels);
              return (
                <tr key={r.id} className={standout ? 'standout-row' : ''}>
                  <td>
                    <ThumbImage path={r.thumbnail_url} className="table-thumb" alt={`${r.format} cover`} />
                  </td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {fmtDate(r.posted_at)}
                  </td>
                  <td>
                    <span className="type-pill">{r.content_type}</span>
                  </td>
                  <td>{r.niche ? <span className="niche-pill">{r.niche}</span> : '—'}</td>
                  <td style={{ fontSize: 12 }}>{r.format}</td>
                  <td>
                    <RetentionBars values={[r.views_12h, r.views_24h, r.views_48h, r.views_72h]} />
                  </td>
                  <td className="mono">
                    {fmtNum(latestViews(r))}
                    {standout && <span className="standout-badge" style={{ marginLeft: 6 }}>🔥</span>}
                  </td>
                  <td className="mono">{eng !== null ? eng.toFixed(1) + '%' : '—'}</td>
                  <td className="mono">{sav !== null ? sav.toFixed(1) + '%' : '—'}</td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-btn" title="Update metrics" onClick={() => setEditingId(r.id)}>
                        ✎
                      </button>
                      <button className="icon-btn" title="Delete" onClick={() => handleDelete(r.id)}>
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editingReel && <EditReelModal reel={editingReel} allReels={reels} onClose={() => setEditingId(null)} />}
    </div>
  );
}
