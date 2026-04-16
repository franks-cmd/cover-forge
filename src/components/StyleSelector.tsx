'use client';

import type { Style } from '@/types';
import { STYLE_PRESETS } from '@/lib/styles';

const STYLE_KEYS = Object.keys(STYLE_PRESETS) as Style[];

interface StyleSelectorProps {
  value: Style;
  onChange: (style: Style) => void;
}

export default function StyleSelector({ value, onChange }: StyleSelectorProps) {
  return (
    <div>
      <label
        className="block text-[10px] uppercase tracking-widest font-mono font-medium mb-1.5"
        style={{ color: 'var(--text-dim)' }}
      >
        风格
      </label>
      <div className="flex flex-wrap gap-1.5">
        {STYLE_KEYS.map((key) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer"
            style={{
              background: value === key ? 'var(--accent)' : 'var(--bg-input)',
              color: value === key ? '#fff' : 'var(--text-secondary)',
              border: `1px solid ${value === key ? 'var(--accent)' : 'var(--border-dim)'}`,
              boxShadow: value === key ? '0 0 12px var(--accent-glow)' : 'none',
            }}
          >
            {STYLE_PRESETS[key].label}
          </button>
        ))}
      </div>
    </div>
  );
}
