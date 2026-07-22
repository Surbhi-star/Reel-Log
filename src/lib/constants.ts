import type { ContentType, Format, Hook } from './types';

export const CONTENT_TYPE_OPTIONS: ContentType[] = [
  'Reel',
  'Photo post',
  'Carousel',
  'Story',
  'Other',
];

export const FORMAT_OPTIONS: Format[] = [
  'Talking-head',
  'Tutorial / how-to',
  'Storytime',
  'Meme / relatable',
  'Trend or audio-led',
  'Transition',
  'Voiceover / narration',
  'POV',
  'Other',
];

export const HOOK_OPTIONS: Hook[] = [
  'Question',
  'Bold claim',
  'Pattern interrupt',
  'Text-on-screen',
  'POV opener',
  'None / other',
];

export const NICHE_SUGGESTIONS = [
  'Beauty',
  'Fitness',
  'Comedy',
  'Education',
  'Finance',
  'Food',
  'Fashion',
  'Tech',
  'Lifestyle',
];

export const WIZARD_STEP_TITLES = [
  'When did you post it?',
  'What type of content is this?',
  'Add a cover image?',
  'What niche is this in?',
  'What format is it?',
  'What hook did you open with?',
  'Length, and did it use trending audio?',
  'Add performance numbers now?',
  'Anything worth remembering about this one?',
] as const;

export const THUMBNAIL_BUCKET = 'thumbnails';
