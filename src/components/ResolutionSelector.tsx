'use client';

import type { Resolution } from '@/types';

const RESOLUTIONS: { key: Resolution; label: string; desc: string }[] = [
  { key: '1K', label: '1K', desc: '标准' },
  { key: '2K', label: '2K', desc: '高清' },
  { key: '4K', label: '4K', desc: '超清' },
];

interface ResolutionSelectorProps {
  value: Resolution;
  onChange: (resolution: Resolution) => void;
}

export default function ResolutionSelector({ value, onChange }: ResolutionSelectorProps) {
  return (
    <div>
      <label
        className="block text-[10px] uppercase tracking-widest font-mono font-medium mb-1.5"
        style={{ color: 'var(--text-dim)' }}
      >
        分辨率
      </label>
      <div className="flex gap-1.5">
        {RESOLUTIONS.map(({ key, label, desc }) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            className="flex-1 py-2 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer"
            style={{
              background: value === key ? 'var(--accent)' : 'var(--bg-input)',
              color: value === key ? '#fff' : 'var(--text-secondary)',
              border: `1px solid ${value === key ? 'var(--accent)' : 'var(--border-dim)'}`,
              boxShadow: value === key ? '0 0 12px var(--accent-glow)' : 'none',
            }}
          >
            <div>{label}</div>
            <div className="text-[10px] opacity-60">{desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
