export type SlideLayout = 'default' | 'split-left' | 'split-right' | 'centered' | 'overlay';

export interface Slide {
  id: string;
  bg: string;
  bgImage?: string; // base64 or URL
  splitImage?: string; // image for split layouts
  textColor: 'light' | 'dark';
  eyebrow: string;
  heading: string;
  subtext: string;
  fontFamily: string;
  watermark?: string;
  layout: SlideLayout;
}

export interface BrandPreset {
  id: string;
  name: string;
  colors: string[];
  fonts: { heading: string; body: string };
  watermark?: string;
}

export interface CarouselProject {
  id: string;
  name: string;
  slides: Slide[];
  brandPresetId?: string;
  createdAt: number;
  updatedAt: number;
}

export type TemplateType = 'tips' | 'quote' | 'before-after' | 'statistic' | 'blank';

export interface Template {
  id: TemplateType;
  name: string;
  description: string;
  slides: Omit<Slide, 'id'>[];
}

export const FONT_PAIRS = [
  { id: 'editorial', heading: 'Fraunces', body: 'Inter', label: 'Editorial' },
  { id: 'modern', heading: 'Space Grotesk', body: 'Inter', label: 'Modern' },
  { id: 'bold', heading: 'Bebas Neue', body: 'Inter', label: 'Bold Impact' },
] as const;

export const PRESET_COLORS = [
  '#241E33', '#3457D5', '#F5B700', '#FF3D77', '#14171A', '#FAFAF8',
  '#0D0D0D', '#1A1A2E', '#16213E', '#E94560', '#533483', '#0F3460',
];

export const LAYOUT_OPTIONS: { id: SlideLayout; label: string; icon: string }[] = [
  { id: 'default', label: 'Default', icon: '⬇' },
  { id: 'split-left', label: 'Split: Teks Kiri', icon: '◧' },
  { id: 'split-right', label: 'Split: Teks Kanan', icon: '◨' },
  { id: 'centered', label: 'Centered', icon: '⊡' },
  { id: 'overlay', label: 'Overlay', icon: '⊞' },
];
