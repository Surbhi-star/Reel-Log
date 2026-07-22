'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useReels } from '@/lib/reels-context';
import { useToast } from '@/lib/toast-context';
import { thumbnailPath, resizeImageFile } from '@/lib/thumbnails';
import { THUMBNAIL_BUCKET } from '@/lib/constants';
import { isStandout } from '@/lib/standout';
import { ThumbImage } from './ThumbImage';
import type { Reel } from '@/lib/types';

const NUMERIC_FIELDS = [
  ['views_12h', 'Views 12h'],
  ['views_24h', 'Views 24h'],
  ['views_48h', 'Views 48h'],
  ['views_72h', 'Views 72h'],
  ['reach', 'Reach'],
  ['avg_watch_time_sec', 'Avg. watch time (sec)'],
  ['likes', 'Likes'],
  ['comments', 'Comments'],
  ['shares', 'Shares'],
  ['saves', 'Saves'],
  ['external_hook_score', 'External hook score'],
] as const;

type NumericField = (typeof NUMERIC_FIELDS)[number][0];

export function EditReelModal({ reel, allReels, onClose }: { reel: Reel; allReels: Reel[]; onClose: () => void }) {
  const { updateReel } = useReels();
  const { showToast } = useToast();
  const [values, setValues] = useState<Record<NumericField, string>>(() => {
    const init = {} as Record<NumericField, string>;
    NUMERIC_FIELDS.forEach(([key]) => {
      const v = reel[key];
      init[key] = v === null || v === undefined ? '' : String(v);
    });
    return init;
  });
  const [notes, setNotes] = useState(reel.notes || '');
  const [pendingThumb, setPendingThumb] = useState<Blob | null | undefined>(undefined); // undefined = no change, null = remove
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const blob = await resizeImageFile(file);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPendingThumb(blob);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch {
      showToast("Couldn't read that image");
    }
  }

  function removeThumb() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPendingThumb(null);
  }

  async function save() {
    setSaving(true);
    const patch: Partial<Reel> = { notes: notes || null };
    NUMERIC_FIELDS.forEach(([key]) => {
      const raw = values[key];
      (patch as Record<string, number | null>)[key] = raw === '' ? null : Number(raw);
    });

    let thumbnailUrl = reel.thumbnail_url;
    const supabase = createClient();

    if (pendingThumb === null) {
      thumbnailUrl = null;
      if (reel.thumbnail_url) {
        await supabase.storage.from(THUMBNAIL_BUCKET).remove([reel.thumbnail_url]);
      }
    } else if (pendingThumb) {
      const path = thumbnailPath(reel.user_id, reel.id);
      const { error: uploadError } = await supabase.storage
        .from(THUMBNAIL_BUCKET)
        .upload(path, pendingThumb, { contentType: 'image/jpeg', upsert: true });
      if (uploadError) {
        showToast("Image didn't save — rest of the update was saved");
      } else {
        thumbnailUrl = path;
      }
    }
    patch.thumbnail_url = thumbnailUrl;

    const { error } = await updateReel(reel.id, patch);
    setSaving(false);
    if (error) {
      showToast("Couldn't save — try again");
      return;
    }

    const updated = { ...reel, ...patch } as Reel;
    const standout = isStandout(updated, allReels.map((r) => (r.id === reel.id ? updated : r)));
    showToast(standout ? "Updated — this one's beating your average." : 'Updated');
    onClose();
  }

  return (
    <div className="modal-bg show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3>Update reel</h3>

        <div className="thumb-drop" style={{ marginBottom: 16 }}>
          {previewUrl ? (
            <div className="preview">
              <img src={previewUrl} alt="Cover preview" />
            </div>
          ) : pendingThumb === null ? (
            <div className="preview">📷</div>
          ) : (
            <ThumbImage path={reel.thumbnail_url} className="preview" alt="Cover" />
          )}
          <div className="drop-text">Cover image</div>
        </div>
        <div className="thumb-actions" style={{ marginBottom: 18 }}>
          <label className="btn btn-ghost" htmlFor="edit-thumb-input">
            {reel.thumbnail_url || previewUrl ? 'Replace' : 'Add image'}
          </label>
          <input id="edit-thumb-input" type="file" accept="image/*" onChange={onFile} />
          {(reel.thumbnail_url || previewUrl) && pendingThumb !== null && (
            <button type="button" className="btn btn-ghost" onClick={removeThumb}>
              Remove
            </button>
          )}
        </div>

        <div className="metrics-grid">
          {NUMERIC_FIELDS.map(([key, label]) => (
            <div className="field" key={key}>
              <label>{label}</label>
              <input
                type="number"
                min={0}
                value={values[key]}
                onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
              />
            </div>
          ))}
        </div>

        <div className="field" style={{ marginTop: 4 }}>
          <label>Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="wizard-nav">
          <button className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
