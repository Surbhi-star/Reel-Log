import type { ContentType, Format, Hook } from '@/lib/types';

export interface WizardData {
  postedAt: string; // ISO
  contentType?: ContentType;
  thumbnailBlob?: Blob | null;
  thumbnailPreviewUrl?: string | null;
  niche?: string;
  format?: Format;
  hook?: Hook;
  lengthSec?: string;
  trendingAudio?: boolean;
  hasMetrics?: boolean;
  views12?: string;
  reach?: string;
  likes?: string;
  comments?: string;
  shares?: string;
  saves?: string;
  notes?: string;
}

export interface StepProps {
  data: WizardData;
  patch: (p: Partial<WizardData>) => void;
}
