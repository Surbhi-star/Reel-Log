'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useReels } from '@/lib/reels-context';
import { useToast } from '@/lib/toast-context';
import { WizardScrubber } from '@/components/WizardScrubber';
import { thumbnailPath } from '@/lib/thumbnails';
import { THUMBNAIL_BUCKET, WIZARD_STEP_TITLES } from '@/lib/constants';
import { isStandout } from '@/lib/standout';
import type { Reel } from '@/lib/types';
import type { WizardData } from './wizard-types';
import {
  StepPostedAt,
  StepContentType,
  StepThumbnail,
  StepNiche,
  StepFormat,
  StepHook,
  StepLengthAudio,
  StepMetricsNow,
  StepNotes,
} from './steps';

const STEPS = [
  StepPostedAt,
  StepContentType,
  StepThumbnail,
  StepNiche,
  StepFormat,
  StepHook,
  StepLengthAudio,
  StepMetricsNow,
  StepNotes,
];

export function Wizard({ userId }: { userId: string }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>(() => ({ postedAt: new Date().toISOString() }));
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { reels, addReel } = useReels();
  const { showToast } = useToast();

  function patch(p: Partial<WizardData>) {
    setData((d) => ({ ...d, ...p }));
  }

  function back() {
    setStep((s) => Math.max(0, s - 1));
  }

  function next() {
    if (step === STEPS.length - 1) {
      void finish();
      return;
    }
    setStep((s) => s + 1);
  }

  async function finish() {
    setSubmitting(true);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const hasMetrics = !!data.hasMetrics;

    const reel: Reel = {
      id,
      user_id: userId,
      posted_at: data.postedAt || now,
      content_type: data.contentType || 'Reel',
      niche: data.niche || null,
      format: data.format || 'Other',
      hook: data.hook || 'None / other',
      length_sec: data.lengthSec ? Number(data.lengthSec) : null,
      trending_audio: !!data.trendingAudio,
      views_12h: hasMetrics && data.views12 ? Number(data.views12) : null,
      views_24h: null,
      views_48h: null,
      views_72h: null,
      reach: hasMetrics && data.reach ? Number(data.reach) : null,
      avg_watch_time_sec: null,
      likes: hasMetrics && data.likes ? Number(data.likes) : null,
      comments: hasMetrics && data.comments ? Number(data.comments) : null,
      shares: hasMetrics && data.shares ? Number(data.shares) : null,
      saves: hasMetrics && data.saves ? Number(data.saves) : null,
      external_hook_score: null,
      thumbnail_url: data.thumbnailBlob ? thumbnailPath(userId, id) : null,
      notes: data.notes || null,
      created_at: now,
      updated_at: now,
    };

    const { error } = await addReel(reel);
    if (error) {
      showToast("Couldn't save — try again");
      setSubmitting(false);
      return;
    }

    if (data.thumbnailBlob) {
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from(THUMBNAIL_BUCKET)
        .upload(reel.thumbnail_url!, data.thumbnailBlob, { contentType: 'image/jpeg', upsert: true });
      if (uploadError) showToast("Image didn't save — entry saved without it");
    }

    const standout = hasMetrics && isStandout(reel, [...reels, reel]);
    showToast(standout ? "Logged — that one's already beating your average." : 'Reel logged. Come back to add later view counts.');
    router.push('/dashboard');
  }

  const Step = STEPS[step];

  return (
    <div className="wizard-wrap">
      <WizardScrubber total={STEPS.length} current={step} />
      <div className="card">
        <div className="q-label">
          Step {step + 1} of {STEPS.length}
        </div>
        <h2 className="q-title">{WIZARD_STEP_TITLES[step]}</h2>
        <Step data={data} patch={patch} />
        <div className="wizard-nav">
          <button className="btn btn-ghost" onClick={back} disabled={step === 0}>
            Back
          </button>
          <button className="btn btn-primary" onClick={next} disabled={submitting}>
            {step === STEPS.length - 1 ? (submitting ? 'Saving…' : 'Save reel') : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
