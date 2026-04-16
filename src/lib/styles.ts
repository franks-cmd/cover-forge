import type { Style } from '@/types';

export interface StylePreset {
  label: string;
  keywords: string;
}

export const STYLE_PRESETS: Record<Style, StylePreset> = {
  crypto: {
    label: '加密/科技',
    keywords: 'cryptocurrency, blockchain, digital, neon glow, futuristic technology, circuit board patterns',
  },
  news: {
    label: '新闻/财经',
    keywords: 'professional, financial news broadcast, clean layout, authoritative, data visualization',
  },
  trendy: {
    label: '潮流/年轻化',
    keywords: 'vibrant colors, dynamic composition, trendy, bold, energetic, youth culture, gradient',
  },
  minimal: {
    label: '极简/商务',
    keywords: 'minimalist, clean, corporate, elegant, sophisticated, subtle tones, whitespace',
  },
  cyberpunk: {
    label: '赛博朋克',
    keywords: 'cyberpunk aesthetic, neon lights, dark atmosphere, sci-fi dystopian, holographic, rain-soaked streets',
  },
};

export function enhancePrompt(
  userPrompt: string,
  style: Style,
  title?: { main: string; sub?: string; mode: 'ai' | 'overlay' }
): string {
  const styleKeywords = STYLE_PRESETS[style].keywords;
  let enhanced = `${userPrompt}, ${styleKeywords}`;

  if (title?.mode === 'ai' && title.main) {
    enhanced += `, with text "${title.main}" prominently displayed`;
    if (title.sub) {
      enhanced += ` and subtitle "${title.sub}"`;
    }
  }

  enhanced += ', high quality, detailed, YouTube thumbnail style';

  return enhanced;
}
