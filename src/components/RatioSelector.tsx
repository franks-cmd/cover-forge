'use client';

import type { AspectRatio } from '@/types';

const RATIOS: { key: AspectRatio; label: string; icon: string }[] = [
  { key: '16:9', label: '16:9', icon: '▬' },
  { key: '4:3', label: '4:3', icon: '▭' },
  { key: '1:1', label: '1:1', icon: '□' },
  { key: '9:16', label: '9:16', icon: '▯' },
];

interface RatioSelectorProps {
  value: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
}

export default function RatioSelector({ value, onChange }: RatioSelectorProps) {
  return (
    <div>
      <label
        className="block text-[10px] uppercase tracking-widest font-mono font-medium mb-1.5"
        style={{ color: 'var(--text-dim)' }}
      >
        画面比例
      </label>
      <div className="flex gap-1.5">
        {RATIOS.map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            className="flex-1 flex flex-col items-center gap-0.5 py-2 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer"
            style={{
              background: value === key ? 'var(--accent)' : 'var(--bg-input)',
              color: value === key ? '#fff' : 'var(--text-secondary)',
              border: `1px solid ${value === key ? 'var(--accent)' : 'var(--border-dim)'}`,
              boxShadow: value === key ? '0 0 12px var(--accent-glow)' : 'none',
            }}
          >
            <span className="text-[10px] opacity-60">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
