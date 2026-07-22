'use client';

import { useState } from 'react';
import { CONTENT_TYPE_OPTIONS, FORMAT_OPTIONS, HOOK_OPTIONS, NICHE_SUGGESTIONS } from '@/lib/constants';
import { fromLocalInputValue, toLocalInputValue } from '@/lib/format';
import { resizeImageFile } from '@/lib/thumbnails';
import { useToast } from '@/lib/toast-context';
import type { StepProps } from './wizard-types';

export function StepPostedAt({ data, patch }: StepProps) {
  return (
    <div className="field">
      <label>Date and time</label>
      <input
        type="datetime-local"
        value={toLocalInputValue(data.postedAt)}
        onChange={(e) => patch({ postedAt: fromLocalInputValue(e.target.value) })}
      />
    </div>
  );
}

export function StepContentType({ data, patch }: StepProps) {
  return (
    <div className="ctype-grid">
      {CONTENT_TYPE_OPTIONS.map((t) => (
        <div
          key={t}
          className={`toggle-opt${data.contentType === t ? ' selected' : ''}`}
          onClick={() => patch({ contentType: t })}
        >
          {t}
        </div>
      ))}
    </div>
  );
}

export function StepThumbnail({ data, patch }: StepProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLoading(true);
    try {
      const blob = await resizeImageFile(file);
      if (data.thumbnailPreviewUrl) URL.revokeObjectURL(data.thumbnailPreviewUrl);
      patch({ thumbnailBlob: blob, thumbnailPreviewUrl: URL.createObjectURL(blob) });
    } catch {
      showToast("Couldn't read that image");
    } finally {
      setLoading(false);
    }
  }

  function remove() {
    if (data.thumbnailPreviewUrl) URL.revokeObjectURL(data.thumbnailPreviewUrl);
    patch({ thumbnailBlob: null, thumbnailPreviewUrl: null });
  }

  return (
    <div>
      <div className="thumb-drop">
        <div className="preview">
          {data.thumbnailPreviewUrl ? <img src={data.thumbnailPreviewUrl} alt="Cover preview" /> : '📷'}
        </div>
        <div className="drop-text">
          {loading ? 'Processing image…' : "Optional — helps you recognize the post later at a glance."}
        </div>
      </div>
      <div className="thumb-actions">
        <label className="btn btn-ghost" htmlFor="thumb-input">
          {data.thumbnailPreviewUrl ? 'Replace' : 'Choose image'}
        </label>
        <input id="thumb-input" type="file" accept="image/*" onChange={onFile} />
        {data.thumbnailPreviewUrl && (
          <button type="button" className="btn btn-ghost" onClick={remove}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

export function StepNiche({ data, patch }: StepProps) {
  return (
    <div>
      <div className="field">
        <label>Niche (leave blank for none)</label>
        <input
          type="text"
          list="niche-list"
          value={data.niche || ''}
          placeholder="e.g. Fitness"
          onChange={(e) => patch({ niche: e.target.value })}
        />
        <datalist id="niche-list">
          {NICHE_SUGGESTIONS.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
      </div>
      <div className="suggest-chips">
        {NICHE_SUGGESTIONS.map((n) => (
          <span key={n} className="chip" onClick={() => patch({ niche: n })}>
            {n}
          </span>
        ))}
        <span className="chip" onClick={() => patch({ niche: '' })}>
          No niche
        </span>
      </div>
    </div>
  );
}

export function StepFormat({ data, patch }: StepProps) {
  return (
    <div className="field">
      <select value={data.format || ''} onChange={(e) => patch({ format: e.target.value as StepProps['data']['format'] })}>
        <option value="">Choose one</option>
        {FORMAT_OPTIONS.map((f) => (
          <option key={f} value={f}>
            {f}
          </option>
        ))}
      </select>
    </div>
  );
}

export function StepHook({ data, patch }: StepProps) {
  return (
    <div className="field">
      <select value={data.hook || ''} onChange={(e) => patch({ hook: e.target.value as StepProps['data']['hook'] })}>
        <option value="">Choose one</option>
        {HOOK_OPTIONS.map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
      </select>
    </div>
  );
}

export function StepLengthAudio({ data, patch }: StepProps) {
  return (
    <div>
      <div className="field">
        <label>Length (seconds)</label>
        <input
          type="number"
          min={0}
          value={data.lengthSec || ''}
          onChange={(e) => patch({ lengthSec: e.target.value })}
        />
      </div>
      <div className="field">
        <label>Trending audio</label>
        <div className="toggle-row">
          <div
            className={`toggle-opt${data.trendingAudio === true ? ' selected' : ''}`}
            onClick={() => patch({ trendingAudio: true })}
          >
            Yes
          </div>
          <div
            className={`toggle-opt${data.trendingAudio === false ? ' selected' : ''}`}
            onClick={() => patch({ trendingAudio: false })}
          >
            No
          </div>
        </div>
      </div>
    </div>
  );
}

function metricField(label: string, value: string | undefined, onChange: (v: string) => void) {
  return (
    <div className="field">
      <label>{label}</label>
      <input type="number" min={0} value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function StepMetricsNow({ data, patch }: StepProps) {
  const has = data.hasMetrics;
  return (
    <div>
      <div className="toggle-row">
        <div className={`toggle-opt${has === true ? ' selected' : ''}`} onClick={() => patch({ hasMetrics: true })}>
          Yes, add now
        </div>
        <div className={`toggle-opt${has === false ? ' selected' : ''}`} onClick={() => patch({ hasMetrics: false })}>
          Not yet
        </div>
      </div>
      {has && (
        <div className="metrics-grid">
          {metricField('Views (12h)', data.views12, (v) => patch({ views12: v }))}
          {metricField('Reach', data.reach, (v) => patch({ reach: v }))}
          {metricField('Likes', data.likes, (v) => patch({ likes: v }))}
          {metricField('Comments', data.comments, (v) => patch({ comments: v }))}
          {metricField('Shares', data.shares, (v) => patch({ shares: v }))}
          {metricField('Saves', data.saves, (v) => patch({ saves: v }))}
        </div>
      )}
    </div>
  );
}

export function StepNotes({ data, patch }: StepProps) {
  return (
    <div className="field">
      <textarea
        placeholder="Optional"
        value={data.notes || ''}
        onChange={(e) => patch({ notes: e.target.value })}
      />
    </div>
  );
}
