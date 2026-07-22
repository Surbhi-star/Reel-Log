export type ContentType = 'Reel' | 'Photo post' | 'Carousel' | 'Story' | 'Other';

export type Format =
  | 'Talking-head'
  | 'Tutorial / how-to'
  | 'Storytime'
  | 'Meme / relatable'
  | 'Trend or audio-led'
  | 'Transition'
  | 'Voiceover / narration'
  | 'POV'
  | 'Other';

export type Hook =
  | 'Question'
  | 'Bold claim'
  | 'Pattern interrupt'
  | 'Text-on-screen'
  | 'POV opener'
  | 'None / other';

export interface Reel {
  id: string;
  user_id: string;
  posted_at: string;
  content_type: ContentType;
  niche: string | null;
  format: Format;
  hook: Hook;
  length_sec: number | null;
  trending_audio: boolean;
  views_12h: number | null;
  views_24h: number | null;
  views_48h: number | null;
  views_72h: number | null;
  reach: number | null;
  avg_watch_time_sec: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  external_hook_score: number | null;
  thumbnail_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type RetentionShape = 'grew-late' | 'plateaued-early';
